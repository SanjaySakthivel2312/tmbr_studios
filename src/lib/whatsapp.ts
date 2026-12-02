/**
 * WhatsApp click-to-chat: one number and one link builder for every place on
 * the page that offers a chat (the floating button, the gallery viewer, the
 * contact section and the footer).
 *
 * wa.me links open the WhatsApp app on phones and WhatsApp Web or the desktop
 * app elsewhere, with the message typed in and ready to send.
 */

/**
 * The studio's WhatsApp number: country code and number, digits only.
 * TODO before launch: confirm this is the number the studio uses on WhatsApp
 * (it is the mobile the contact section dials).
 */
export const WHATSAPP_NUMBER = "919500714721";

export const DEFAULT_WHATSAPP_MESSAGE = "Hello Timberfry Studios, I'd like to talk about my home.";

/** A wa.me link that opens a chat with the studio, the message filled in. */
export function whatsappLink(message: string = DEFAULT_WHATSAPP_MESSAGE) {
  const text = message.trim();
  return `https://wa.me/${WHATSAPP_NUMBER}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

/** Starting points offered in the chat card; each fills in its own opening line. */
export const WHATSAPP_TOPICS = [
  { id: "visit", label: "Plan a consultation", message: "Hello Timberfry Studios, I'd like to plan a consultation for my home." },
  { id: "interiors", label: "Full home interiors", message: "Hello Timberfry Studios, I'm planning the interiors for my home and would like your help." },
  { id: "furniture", label: "Custom teak furniture", message: "Hello Timberfry Studios, I'm looking for a custom teak furniture piece." },
  { id: "pooja", label: "Pooja room", message: "Hello Timberfry Studios, I'd like to talk about a pooja room for my home." },
  { id: "renovation", label: "Renovation", message: "Hello Timberfry Studios, I have a renovation I'd like to discuss." },
] as const;

/** The opening line for asking about one piece from the gallery. */
export function pieceMessage(title: string, collection?: string) {
  return `Hello Timberfry Studios, I'm interested in the "${title}"${collection ? ` (${collection})` : ""} from your gallery. Could you tell me more about it?`;
}
