"use client";

import { videoPoster } from "@/lib/config";
import { useConfig } from "./config-provider";
import { LoopVideo, Reveal, Eyebrow } from "./ui";

/** Sobre a barbearia, com os vídeos da máquina e da navalha. */
export function About() {
  const cfg = useConfig();
  const t = cfg.textos;
  return (
    <section id="sobre" className="py-24 sm:py-32 overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 grid lg:grid-cols-2 gap-14 items-center">
        <div className="grid grid-cols-2 gap-3 order-2 lg:order-1">
          <Reveal className="relative aspect-[9/16] overflow-hidden border border-line">
            <LoopVideo src={cfg.videos.maquina} poster={videoPoster(cfg.videos.maquina)} className="absolute inset-0 w-full h-full object-cover" />
          </Reveal>
          <Reveal delay={150} className="relative aspect-[9/16] overflow-hidden border border-line mt-16">
            <LoopVideo src={cfg.videos.navalha} poster={videoPoster(cfg.videos.navalha)} className="absolute inset-0 w-full h-full object-cover" />
          </Reveal>
        </div>

        <div className="order-1 lg:order-2 flex flex-col gap-6">
          <Reveal><Eyebrow>A Barbearia</Eyebrow></Reveal>
          <Reveal delay={80}>
            <h2 className="font-display font-extrabold uppercase chrome text-4xl sm:text-5xl leading-[1.05]">{t.sobreTitulo}</h2>
          </Reveal>
          <div className="silver-rule w-40" />
          {t.sobreTexto1 && (
            <Reveal delay={160}><p className="text-silver leading-relaxed text-lg">{t.sobreTexto1}</p></Reveal>
          )}
          {t.sobreTexto2 && (
            <Reveal delay={220}><p className="text-silver-dark leading-relaxed">{t.sobreTexto2}</p></Reveal>
          )}

          {t.sobreStats.length > 0 && (
            <Reveal delay={280}>
              <dl className="grid grid-cols-3 gap-4 mt-4 border-t border-line pt-6">
                {t.sobreStats.slice(0, 3).map((st, i) => (
                  <div key={i}>
                    <dt className="sr-only">{st.rotulo}</dt>
                    <dd className="font-cond italic font-extrabold text-3xl sm:text-4xl chrome leading-none">{st.valor}</dd>
                    <dd className="text-[11px] uppercase tracking-[0.2em] text-silver-dark mt-2">{st.rotulo}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          )}
        </div>
      </div>
    </section>
  );
}
