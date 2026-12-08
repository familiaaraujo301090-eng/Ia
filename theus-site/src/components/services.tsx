"use client";

import Image from "next/image";
import { bookLink } from "@/lib/config";
import { useConfig } from "./config-provider";
import { Reveal, SectionTitle } from "./ui";

/** Tabela de preços no estilo da arte: faixas inclinadas com borda prateada. */
export function Services() {
  const cfg = useConfig();
  const t = cfg.textos;
  return (
    <section id="servicos" className="relative py-24 sm:py-32 overflow-hidden">
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <SectionTitle eyebrow="Tabela de preços" title={t.servicosTitulo} />

        <div className="mt-16 grid lg:grid-cols-[1fr_420px] gap-12 items-start">
          <ul className="flex flex-col gap-3">
            {cfg.servicos.map((s, i) => (
              <Reveal as="li" key={`${s.nome}-${i}`} delay={Math.min(i, 10) * 50}>
                <a
                  href={bookLink(cfg, `Olá Theus! Quero agendar: ${s.nome}.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`slant group flex items-center justify-between gap-4 px-7 sm:px-9 py-4 sm:py-5 transition-transform hover:translate-x-1 ${
                    s.destaque ? "shadow-[0_0_30px_rgba(255,255,255,.12)]" : ""
                  }`}
                >
                  <span className="font-cond italic font-bold uppercase text-lg sm:text-2xl tracking-wide text-[#e9e9e9] group-hover:text-white">
                    {s.nome}
                  </span>
                  <span className="flex items-center gap-4 shrink-0">
                    <span className="w-px h-8 bg-gradient-to-b from-transparent via-silver to-transparent" />
                    <span className="font-cond italic font-extrabold text-2xl sm:text-3xl chrome min-w-[84px] text-right">
                      <span className="text-base align-top mr-0.5">R$</span>{s.preco}
                    </span>
                  </span>
                </a>
              </Reveal>
            ))}
            <p className="mt-4 text-center lg:text-left text-xs uppercase tracking-[0.2em] text-silver-dark">
              {t.servicosRodape} · {cfg.contato.pagamento}
            </p>
          </ul>

          <Reveal className="hidden lg:block">
            <div className="relative aspect-[4/5] overflow-hidden border border-line">
              <Image src={cfg.fotos.servicos} alt={t.servicosFotoTitulo} fill sizes="420px" className="object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-transparent" />
              <div className="absolute bottom-0 inset-x-0 p-6">
                <p className="font-cond italic uppercase tracking-[0.3em] text-xs text-silver-dark">{t.servicosFotoLegenda}</p>
                <p className="font-display font-extrabold uppercase text-2xl chrome mt-1">{t.servicosFotoTitulo}</p>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
