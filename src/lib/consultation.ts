/**
 * The "Book a consultation" popup: how any part of the page opens it, and how
 * the visit prompt remembers that a visitor has already seen or used it.
 */

const OPEN_EVENT = "timberfry:consultation";
const STORAGE_KEY = "tf-consultation-prompt";

/** Opens the consultation popup (rendered once by <ContactPopup />). */
export function openConsultation() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

export function onOpenConsultation(handler: () => void) {
  window.addEventListener(OPEN_EVENT, handler);
  return () => window.removeEventListener(OPEN_EVENT, handler);
}

type PromptMemory = { state: "dismissed" | "sent"; at: number };

// Fallback for when the browser blocks storage (some private modes): the
// prompt then shows at most once per page load.
let memoryFallback: PromptMemory | null = null;

/** Records that the visitor closed the popup or sent an inquiry. */
export function rememberPrompt(state: PromptMemory["state"]) {
  const entry: PromptMemory = { state, at: Date.now() };
  memoryFallback = entry;
  try {
    // Never downgrade "sent" to "dismissed".
    if (state === "dismissed" && readMemory()?.state === "sent") return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entry));
  } catch {
    // Storage unavailable: the in-memory fallback covers this visit.
  }
}

function readMemory(): PromptMemory | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as PromptMemory) : memoryFallback;
  } catch {
    return memoryFallback;
  }
}

/** True when the visit prompt should stay quiet for this visitor (e.g. already sent). */
export function promptIsSnoozed() {
  const memory = readMemory();
  if (!memory) return false;
  return memory.state === "sent";
}
