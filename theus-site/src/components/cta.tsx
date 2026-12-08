"use client";

import { bookLink, usesBookingApp, videoPoster } from "@/lib/config";
import { useConfig } from "./config-provider";
import { BookIcon, LoopVideo } from "./ui";

/** Chamada final com o vídeo da cadeira girando. */
export function Cta() {
  const cfg = useConfig();
  return (
    <section className="relative overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-24 sm:py-32 grid md:grid-cols-2 gap-10 items-center">
        <div className="relative z-10 flex flex-col items-center md:items-start text-center md:text-left gap-6">
          <p className="font-cond italic uppercase tracking-[0.3em] text-xs text-silver-dark">Agenda aberta</p>
          <h2 className="font-script chrome text-5xl sm:text-6xl lg:text-7xl leading-[1.05] -rotate-2 max-w-[12ch]">
            {cfg.textos.ctaTitulo}
          </h2>
          <p className="text-silver max-w-md">{cfg.textos.ctaTexto}</p>
          <a href={bookLink(cfg)} target="_blank" rel="noopener noreferrer" className="btn-chrome sheen text-base">
            <BookIcon app={usesBookingApp(cfg)} size={20} /> {usesBookingApp(cfg) ? "Agendar horário" : "Chamar no WhatsApp"}
          </a>
        </div>
        <div className="relative aspect-[9/14] max-h-[640px] w-full max-w-[420px] mx-auto overflow-hidden border border-line">
          <LoopVideo src={cfg.videos.cadeira} poster={videoPoster(cfg.videos.cadeira)} className="absolute inset-0 w-full h-full object-cover" />
        </div>
      </div>
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-48 smoke-bottom pointer-events-none" />
    </section>
  );
}
