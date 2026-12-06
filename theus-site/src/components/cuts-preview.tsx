"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { supabase, type Haircut } from "@/lib/supabase";
import { instagramUrl } from "@/lib/config";
import { useConfig } from "./config-provider";
import { Reveal, SectionTitle } from "./ui";

/** Últimos cortes cadastrados pelo Theus no admin. */
export function CutsPreview() {
  const cfg = useConfig();
  const [cuts, setCuts] = useState<Haircut[] | null>(null);

  useEffect(() => {
    supabase.from("haircuts").select("*").order("display_order").limit(6)
      .then(({ data }) => setCuts((data as Haircut[]) ?? []));
  }, []);

  const ig = cfg.contato.instagram.replace(/^@/, "");

  return (
    <section className="py-24 sm:py-32 bg-graphite/60 border-y border-line">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionTitle eyebrow="Feitos na cadeira" title={cfg.textos.cortesTitulo} />

        {cuts !== null && cuts.length === 0 ? (
          <p className="mt-12 text-center text-silver-dark">
            Veja os cortes mais recentes no Instagram{" "}
            <a href={instagramUrl(cfg)} target="_blank" rel="noopener noreferrer" className="text-white underline">@{ig}</a>.
          </p>
        ) : (
          <div className="mt-14 grid grid-cols-2 md:grid-cols-3 gap-2 sm:gap-3">
            {cuts === null &&
              Array.from({ length: 6 }).map((_, i) => <div key={i} className="aspect-square bg-steel animate-pulse" />)}
            {cuts?.map((c, i) => (
              <Reveal key={c.id} delay={i * 60}>
                <Link href={`/cortes?c=${c.id}`} className="group relative block aspect-square overflow-hidden bg-steel">
                  <Image
                    src={c.image_url}
                    alt={c.name}
                    fill
                    sizes="(max-width: 768px) 50vw, 33vw"
                    className="object-cover grayscale-[35%] group-hover:grayscale-0 group-hover:scale-105 transition-all duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-transparent" />
                  <div className="absolute bottom-0 inset-x-0 p-3 sm:p-4">
                    <p className="text-[10px] sm:text-xs uppercase tracking-[0.2em] text-silver-dark">{c.category}</p>
                    <p className="font-cond italic font-bold uppercase text-base sm:text-xl text-white leading-tight">{c.name}</p>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        )}

        <div className="mt-12 flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/cortes" className="btn-chrome">Ver catálogo completo</Link>
          <a href={instagramUrl(cfg)} target="_blank" rel="noopener noreferrer" className="btn-ghost">@{ig}</a>
        </div>
      </div>
    </section>
  );
}
