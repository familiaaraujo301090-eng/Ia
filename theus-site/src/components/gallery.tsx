"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { supabase, type Haircut } from "@/lib/supabase";
import { instagramUrl, waLink } from "@/lib/config";
import { useConfig } from "./config-provider";
import { WhatsIcon } from "./ui";

/** Catálogo de cortes cadastrados no admin, com filtro por categoria. */
export function Gallery() {
  const cfg = useConfig();
  const INSTAGRAM = cfg.contato.instagram.replace(/^@/, "");
  const INSTAGRAM_URL = instagramUrl(cfg);
  const wa = (m?: string) => waLink(cfg, m);
  const params = useSearchParams();
  const [cuts, setCuts] = useState<Haircut[] | null>(null);
  const [cat, setCat] = useState<string>("Todos");
  const [open, setOpen] = useState<Haircut | null>(null);

  useEffect(() => {
    supabase.from("haircuts").select("*").order("display_order")
      .then(({ data }) => setCuts((data as Haircut[]) ?? []));
  }, []);

  // Abre direto um corte vindo da página inicial (/cortes?c=id)
  useEffect(() => {
    const id = params.get("c");
    if (id && cuts) setOpen(cuts.find((c) => c.id === id) ?? null);
  }, [params, cuts]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const categories = useMemo(() => {
    const set = new Set((cuts ?? []).map((c) => c.category).filter(Boolean));
    return ["Todos", ...Array.from(set)];
  }, [cuts]);

  const shown = cat === "Todos" ? cuts : cuts?.filter((c) => c.category === cat);
  const similar = open ? (cuts ?? []).filter((c) => c.category === open.category && c.id !== open.id).slice(0, 6) : [];

  return (
    <section className="pt-32 pb-24 min-h-screen">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="text-center flex flex-col items-center gap-4">
          <p className="font-cond italic font-semibold uppercase tracking-[0.35em] text-xs text-silver-dark">★ Catálogo ★</p>
          <h1 className="font-display font-extrabold uppercase chrome text-5xl sm:text-6xl md:text-7xl leading-none">Nossos Cortes</h1>
          <div className="silver-rule w-48" />
          <p className="text-silver-dark max-w-md">Escolha o estilo, toque na foto e agende esse corte direto no WhatsApp.</p>
        </div>

        {categories.length > 2 && (
          <div className="mt-10 -mx-4 px-4 overflow-x-auto">
            <div className="flex gap-2 w-max mx-auto">
              {categories.map((c) => (
                <button
                  key={c}
                  onClick={() => setCat(c)}
                  className={`px-4 py-2 font-cond italic font-semibold uppercase tracking-wider text-sm whitespace-nowrap transition-colors ${
                    cat === c ? "btn-chrome !py-2 !px-4" : "border border-line text-silver-dark hover:text-white hover:border-silver-dark"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-3">
          {shown === null &&
            Array.from({ length: 8 }).map((_, i) => <div key={i} className="aspect-square bg-steel animate-pulse" />)}

          {shown?.map((c, i) => (
            <button
              key={c.id}
              onClick={() => setOpen(c)}
              className="group relative aspect-square overflow-hidden bg-steel text-left animate-slide-up"
              style={{ animationDelay: `${Math.min(i, 12) * 40}ms` }}
            >
              <Image src={c.image_url} alt={c.name} fill sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw" className="object-cover group-hover:scale-105 transition-transform duration-500" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent" />
              <div className="absolute bottom-0 inset-x-0 p-3">
                <p className="text-[10px] uppercase tracking-[0.2em] text-silver-dark">{c.category}</p>
                <p className="font-cond italic font-bold uppercase text-base sm:text-lg text-white leading-tight">{c.name}</p>
              </div>
            </button>
          ))}

          {shown && shown.length > 0 && (
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="relative aspect-square border border-line flex flex-col items-center justify-center gap-2 text-center p-4 hover:border-silver transition-colors bg-gradient-to-br from-steel to-ink"
            >
              <span className="text-3xl chrome">◎</span>
              <span className="font-cond italic font-bold uppercase text-xl text-white">Ver mais</span>
              <span className="text-xs text-silver-dark">@{INSTAGRAM}</span>
            </a>
          )}
        </div>

        {cuts?.length === 0 && (
          <p className="mt-10 text-center text-silver-dark">Nenhum corte cadastrado ainda. Veja o portfólio no Instagram.</p>
        )}
      </div>

      {open && (
        <div className="fixed inset-0 z-[55] bg-black/85 flex items-end sm:items-center justify-center sm:p-6" onClick={() => setOpen(null)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-label={open.name}
            onClick={(e) => e.stopPropagation()}
            className="animate-slide-up w-full sm:max-w-lg max-h-[92vh] overflow-y-auto bg-graphite border border-line"
          >
            <div className="relative aspect-[4/3] bg-steel">
              <Image src={open.image_url} alt={open.name} fill sizes="512px" className="object-cover" priority />
              <button onClick={() => setOpen(null)} aria-label="Fechar" className="absolute top-3 right-3 w-10 h-10 bg-black/70 text-white">✕</button>
            </div>
            <div className="p-6 flex flex-col gap-3">
              <p className="text-xs uppercase tracking-[0.25em] text-silver-dark">{open.category}</p>
              <h2 className="font-display font-extrabold uppercase text-3xl chrome leading-tight">{open.name}</h2>
              {open.description && <p className="text-silver leading-relaxed">{open.description}</p>}
              <a href={wa(`Olá Theus! Vi no site e quero agendar este corte: ${open.name}.`)} target="_blank" rel="noopener noreferrer" className="btn-chrome mt-2">
                <WhatsIcon size={18} /> Agendar esse corte
              </a>

              {similar.length > 0 && (
                <div className="mt-4">
                  <p className="text-xs uppercase tracking-[0.25em] text-silver-dark mb-3">Semelhantes</p>
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {similar.map((s) => (
                      <button key={s.id} onClick={() => setOpen(s)} className="relative w-20 h-20 shrink-0 overflow-hidden border border-line hover:border-silver" aria-label={s.name}>
                        <Image src={s.image_url} alt="" fill sizes="80px" className="object-cover" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
