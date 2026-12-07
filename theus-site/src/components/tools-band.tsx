"use client";

import { videoPoster } from "@/lib/config";
import { useConfig } from "./config-provider";
import { LoopVideo } from "./ui";

/** Faixa larga com o vídeo das ferramentas e os serviços passando. */
export function ToolsBand() {
  const cfg = useConfig();
  const words = cfg.textos.faixaPalavras.split(",").map((w) => w.trim()).filter(Boolean);
  return (
    <section aria-label="Nossas ferramentas" className="relative h-[46vh] min-h-[300px] overflow-hidden border-y border-line">
      <LoopVideo src={cfg.videos.ferramentas} poster={videoPoster(cfg.videos.ferramentas)} className="absolute inset-0 w-full h-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-b from-ink/70 via-transparent to-ink/80" />
      {words.length > 0 && (
        <div className="absolute bottom-0 inset-x-0 py-4 bg-ink/70 backdrop-blur-sm border-t border-line overflow-hidden">
          <div className="marquee flex w-max gap-10 whitespace-nowrap">
            {[...words, ...words, ...words, ...words].map((w, i) => (
              <span key={i} className="font-cond italic font-bold uppercase text-xl sm:text-2xl tracking-wide chrome-soft flex items-center gap-10">
                {w}<span className="text-silver-dark text-sm">★</span>
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
