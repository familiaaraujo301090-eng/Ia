"use client";

import Image from "next/image";
import { waLink } from "@/lib/config";
import { useConfig } from "./config-provider";
import { Reveal, SectionTitle, WhatsIcon } from "./ui";

/** Pacotes (combos) cadastrados pelo Theus no admin. */
export function Packages() {
  const cfg = useConfig();
  const { titulo, subtitulo, itens } = cfg.pacotes;
  const list = itens.filter((p) => p.nome.trim());
  if (list.length === 0) return null;

  const cols = list.length === 1 ? "max-w-md mx-auto" : list.length === 2 ? "md:grid-cols-2 max-w-4xl mx-auto" : "md:grid-cols-2 lg:grid-cols-3";

  return (
    <section id="pacotes" className="py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionTitle eyebrow={subtitulo || "Pacotes"} title={titulo || "Pacotes"} />

        <div className={`mt-14 grid gap-5 ${cols}`}>
          {list.map((p, i) => {
            const inclui = p.inclui.split("\n").map((l) => l.trim()).filter(Boolean);
            return (
              <Reveal key={`${p.nome}-${i}`} delay={i * 90} className="h-full">
                <article
                  className={`relative h-full flex flex-col bg-graphite border overflow-hidden ${
                    p.destaque ? "border-silver shadow-[0_0_40px_rgba(255,255,255,.12)]" : "border-line"
                  }`}
                >
                  {p.foto && (
                    <div className="relative aspect-[16/10] bg-steel">
                      <Image src={p.foto} alt={p.nome} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover" />
                      <div className="absolute inset-0 bg-gradient-to-t from-graphite via-transparent to-transparent" />
                    </div>
                  )}
                  <div className="p-7 flex flex-col gap-4 flex-1">
                    {p.destaque && <span className="btn-chrome self-start !py-1 !px-3 text-[11px]">★ Mais pedido</span>}
                    <h3 className="font-display font-extrabold uppercase text-2xl sm:text-3xl chrome leading-tight">{p.nome}</h3>
                    {p.descricao && <p className="text-silver-dark leading-relaxed">{p.descricao}</p>}

                    {inclui.length > 0 && (
                      <ul className="flex flex-col gap-2">
                        {inclui.map((item, k) => (
                          <li key={k} className="flex items-start gap-3 font-cond italic text-lg text-silver">
                            <span className="text-silver mt-0.5">✦</span>
                            {item}
                          </li>
                        ))}
                      </ul>
                    )}

                    <div className="mt-auto pt-5 border-t border-line flex items-end justify-between gap-4">
                      <div>
                        {p.precoDe && (
                          <p className="text-sm text-silver-dark line-through">
                            R$ {p.precoDe}
                          </p>
                        )}
                        {p.preco && (
                          <p className="font-cond italic font-extrabold text-4xl chrome leading-none">
                            <span className="text-lg align-top mr-1">R$</span>{p.preco}
                          </p>
                        )}
                      </div>
                      <a
                        href={waLink(cfg, `Olá Theus! Quero o pacote "${p.nome}".`)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-chrome !py-3 !px-4 text-sm shrink-0"
                      >
                        <WhatsIcon size={16} /> Quero esse
                      </a>
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
