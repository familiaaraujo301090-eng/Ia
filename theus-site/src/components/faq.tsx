"use client";

import { fillTokens, waLink } from "@/lib/config";
import { useConfig } from "./config-provider";
import { Reveal, SectionTitle, WhatsIcon } from "./ui";

/** Perguntas frequentes: ajudam o cliente e o Google (inclusive as respostas de IA). */
export function Faq() {
  const cfg = useConfig();
  const itens = cfg.faq.itens
    .filter((f) => f.pergunta.trim() && f.resposta.trim())
    .map((f) => ({ pergunta: f.pergunta.trim(), resposta: fillTokens(cfg, f.resposta.trim()) }));
  if (itens.length === 0) return null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: itens.map((f) => ({
      "@type": "Question",
      name: f.pergunta,
      acceptedAnswer: { "@type": "Answer", text: f.resposta },
    })),
  };

  return (
    <section id="duvidas" className="py-24 sm:py-32 border-t border-line">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <SectionTitle eyebrow="Tire suas dúvidas" title={cfg.faq.titulo || "Perguntas frequentes"} />
        <div className="mt-14 flex flex-col gap-3">
          {itens.map((f, i) => (
            <Reveal key={i} delay={Math.min(i, 6) * 60}>
              <details className="group bg-graphite border border-line open:border-silver-dark">
                <summary className="cursor-pointer list-none px-6 py-5 flex items-center justify-between gap-4">
                  <h3 className="font-cond italic font-bold uppercase text-lg sm:text-xl text-white">{f.pergunta}</h3>
                  <span className="text-silver text-2xl leading-none transition-transform group-open:rotate-45 shrink-0">+</span>
                </summary>
                <p className="px-6 pb-6 -mt-1 text-silver leading-relaxed">{f.resposta}</p>
              </details>
            </Reveal>
          ))}
        </div>
        <div className="mt-10 text-center">
          <a href={waLink(cfg)} target="_blank" rel="noopener noreferrer" className="btn-chrome">
            <WhatsIcon size={18} /> Ainda com dúvida? Chama no WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}
