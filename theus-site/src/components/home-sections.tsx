"use client";

import { useConfig } from "./config-provider";
import { CutsPreview } from "./cuts-preview";
import { About } from "./about";
import { ToolsBand } from "./tools-band";
import { Testimonials } from "./testimonials";

/** Seções que o Theus pode esconder pelo admin. */
export function OptionalSections({ part }: { part: "a" | "b" }) {
  const s = useConfig().secoes;
  if (part === "a") return <>{s.ultimosCortes && <CutsPreview />}{s.sobre && <About />}</>;
  return <>{s.faixa && <ToolsBand />}{s.avaliacoes && <Testimonials />}</>;
}
