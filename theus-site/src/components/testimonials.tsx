"use client";

import { useConfig } from "./config-provider";
import { Eyebrow, Reveal } from "./ui";

/** Avaliações: nota em destaque à esquerda e depoimentos à direita. */
export function Testimonials() {
  const cfg = useConfig();
  const nota = cfg.textos.heroStats.find((s) => /google/i.test(s.rotulo))?.valor.replace(/\s*★/, "") || "5,0";
  if (cfg.avaliacoes.length === 0) return null;

  return (
    <section className="py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 grid lg:grid-cols-[360px_1fr] gap-12 lg:gap-16 items-start">
        <Reveal className="flex flex-col items-center lg:items-start text-center lg:text-left gap-4 lg:sticky lg:top-28">
          <Eyebrow>{cfg.textos.avaliacoesTitulo}</Eyebrow>
          <p className="font-display font-extrabold chrome text-8xl leading-none">{nota}</p>
          <p className="text-silver text-2xl tracking-[0.3em]" aria-label="5 estrelas">★★★★★</p>
          <p className="text-silver-dark">Nota dos clientes no Google</p>
          <div className="silver-rule w-40 my-2" />
          <a href={cfg.contato.mapsUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost">Ver no Google</a>
        </Reveal>

        <div className="flex flex-col gap-4">
          {cfg.avaliacoes.map((a, i) => (
            <Reveal key={i} delay={i * 100}>
              <figure className="slant px-8 sm:px-10 py-7 flex flex-col gap-4">
                <blockquote className="font-cond italic text-xl sm:text-2xl text-white leading-snug">“{a.texto}”</blockquote>
                <figcaption className="flex items-center gap-3 text-xs uppercase tracking-[0.2em] text-silver-dark">
                  <span className="text-silver tracking-[0.15em]">★★★★★</span>
                  <span className="w-6 h-px bg-line" />
                  {a.nome}
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
