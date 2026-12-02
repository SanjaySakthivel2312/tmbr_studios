import React from "react";
import { PageShell } from "@/components/page-shell";

/** The frame for the legal pages: see page-shell.tsx. */
export default function LegalLayout({ children }: { children: React.ReactNode }) {
  return <PageShell>{children}</PageShell>;
}
