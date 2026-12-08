"use client";

import { useState } from "react";
import { bookLink, usesBookingApp, type CustomSection as Section } from "@/lib/config";
import { useConfig } from "./config-provider";
import { PhotoGrid, PhotoLightbox } from "./photo-lightbox";
import { BookIcon, Reveal, SectionTitle } from "./ui";

/** Seção criada pelo Theus no admin: título, texto e fotos. */
export function CustomSection({ section }: { section: Section }) {
  const cfg = useConfig();
  const [open, setOpen] = useState<number | null>(null);
  const hasText = section.texto.trim().length > 0;
  const hasPhotos = section.fotos.length > 0;
  if (!section.titulo && !hasText && !hasPhotos) return null;

  const paragraphs = section.texto.split(/\n+/).map((p) => p.trim()).filter(Boolean);

  return (
    <section id={section.id} className="py-24 sm:py-32 border-t border-line">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {section.titulo && <SectionTitle eyebrow={section.subtitulo || "Theus Barbearia"} title={section.titulo} />}
        <div className={`mt-14 grid gap-10 items-start ${hasText && hasPhotos ? "lg:grid-cols-[1fr_1.4fr]" : ""}`}>
          {hasText && (
            <Reveal className={`flex flex-col gap-5 ${hasPhotos ? "" : "max-w-2xl mx-auto text-center items-center"}`}>
              {paragraphs.map((p, i) => (
                <p key={i} className={i === 0 ? "text-silver text-lg leading-relaxed" : "text-silver-dark leading-relaxed"}>{p}</p>
              ))}
              {section.botao && (
                <a href={bookLink(cfg)} target="_blank" rel="noopener noreferrer" className="btn-chrome self-start mt-2" style={hasPhotos ? undefined : { alignSelf: "center" }}>
                  <BookIcon app={usesBookingApp(cfg)} size={18} /> {usesBookingApp(cfg) ? "Agendar horário" : "Agendar no WhatsApp"}
                </a>
              )}
            </Reveal>
          )}
          {hasPhotos && (
            <Reveal delay={120}>
              <PhotoGrid photos={section.fotos} onOpen={setOpen} />
            </Reveal>
          )}
          {!hasText && section.botao && (
            <div className="text-center">
              <a href={bookLink(cfg)} target="_blank" rel="noopener noreferrer" className="btn-chrome"><BookIcon app={usesBookingApp(cfg)} size={18} /> {usesBookingApp(cfg) ? "Agendar horário" : "Agendar no WhatsApp"}</a>
            </div>
          )}
        </div>
      </div>
      {open !== null && <PhotoLightbox photos={section.fotos} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />}
    </section>
  );
}
