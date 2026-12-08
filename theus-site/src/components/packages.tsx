"use client";

import Image from "next/image";
import { bookLink, usesBookingApp, type Pacote } from "@/lib/config";
import { useConfig } from "./config-provider";
import { BookIcon, Reveal, SectionTitle } from "./ui";

const money = (v: string) => (v.trim() ? `R$ ${v.trim()}` : "");
const isFree = (v: string) => /^0+([.,]0+)?$/.test(v.trim());

/** Pacotes: fazendo um serviço, os outros saem mais baratos. Tudo editável no admin. */
export function Packages() {
  const cfg = useConfig();
  const { titulo, subtitulo, itens } = cfg.pacotes;
  const list = itens.filter((p) => p.nome.trim() || p.base.trim());
  if (list.length === 0) return null;

  const cols = list.length === 1 ? "max-w-md mx-auto" : list.length === 2 ? "md:grid-cols-2 max-w-4xl mx-auto" : "md:grid-cols-2 lg:grid-cols-3";

  return (
    <section id="pacotes" className="py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionTitle eyebrow={subtitulo || "Pacotes"} title={titulo || "Pacotes"} />
        <div className={`mt-14 grid gap-5 ${cols}`}>
          {list.map((p, i) => (
            <Reveal key={`${p.nome}-${i}`} delay={i * 90} className="h-full">
              <PackageCard p={p} wa={bookLink(cfg, `Olá Theus! Quero o pacote "${p.nome || p.base}".`)} app={usesBookingApp(cfg)} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function PackageCard({ p, wa, app }: { p: Pacote; wa: string; app: boolean }) {
  const extras = p.itens.filter((it) => it.nome.trim());
  return (
    <article
      className={`relative h-full flex flex-col bg-graphite border overflow-hidden ${
        p.destaque ? "border-silver shadow-[0_0_40px_rgba(255,255,255,.12)]" : "border-line"
      }`}
    >
      {p.foto && (
        <div className="relative aspect-[16/10] bg-steel">
          <Image src={p.foto} alt={p.nome || p.base} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-graphite via-transparent to-transparent" />
        </div>
      )}
      <div className="p-7 flex flex-col gap-4 flex-1">
        {p.destaque && <span className="btn-chrome self-start !py-1 !px-3 text-[11px]">★ Mais pedido</span>}
        {p.nome && <h3 className="font-display font-extrabold uppercase text-2xl sm:text-3xl chrome leading-tight">{p.nome}</h3>}
        {p.base && (
          <p className="font-cond italic uppercase tracking-[0.15em] text-sm text-silver-dark">
            Fazendo <span className="text-white font-semibold">{p.base}</span>
          </p>
        )}
        {p.descricao && <p className="text-silver-dark leading-relaxed">{p.descricao}</p>}

        {extras.length > 0 && (
          <ul className="flex flex-col divide-y divide-line border-y border-line">
            {extras.map((it, k) => (
              <li key={k} className="flex items-center justify-between gap-3 py-3">
                <span className="font-cond italic text-lg text-silver flex items-center gap-2">
                  <span className="text-silver-dark">+</span>
                  {it.nome}
                </span>
                <span className="text-right shrink-0">
                  {it.precoDe && it.precoDe !== it.preco && (
                    <span className="block text-xs text-silver-dark line-through">{money(it.precoDe)}</span>
                  )}
                  {it.preco && <span className="font-cond italic font-bold text-xl chrome">{isFree(it.preco) ? "Grátis" : money(it.preco)}</span>}
                </span>
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto pt-4 flex items-end justify-between gap-4">
          <div>
            {p.preco && (
              <>
                {p.precoDe && <p className="text-sm text-silver-dark line-through">{money(p.precoDe)}</p>}
                <p className="font-cond italic font-extrabold text-4xl chrome leading-none">
                  <span className="text-lg align-top mr-1">R$</span>{p.preco}
                </p>
                <p className="text-[11px] uppercase tracking-[0.2em] text-silver-dark mt-1">Combo completo</p>
              </>
            )}
          </div>
          <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-chrome !py-3 !px-4 text-sm shrink-0">
            <BookIcon app={app} size={16} /> Quero esse
          </a>
        </div>
      </div>
    </article>
  );
}
