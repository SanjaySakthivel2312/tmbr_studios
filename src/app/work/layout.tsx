import React from "react";
import { PageShell } from "@/components/page-shell";

/** The frame for the project pages: see page-shell.tsx. */
export default function WorkLayout({ children }: { children: React.ReactNode }) {
  return <PageShell>{children}</PageShell>;
}
