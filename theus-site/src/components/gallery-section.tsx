"use client";

import { useState } from "react";
import { useConfig } from "./config-provider";
import { PhotoGrid, PhotoLightbox } from "./photo-lightbox";
import { Reveal, SectionTitle } from "./ui";

/** Galeria de fotos da barbearia, montada pelo admin. */
export function GallerySection() {
  const g = useConfig().galeria;
  const [open, setOpen] = useState<number | null>(null);
  if (g.fotos.length === 0) return null;
  return (
    <section id="galeria" className="py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionTitle eyebrow={g.subtitulo || "Galeria"} title={g.titulo} />
        <Reveal className="mt-14">
          <PhotoGrid photos={g.fotos} onOpen={setOpen} />
        </Reveal>
      </div>
      {open !== null && <PhotoLightbox photos={g.fotos} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />}
    </section>
  );
}
