"use client";

import Image from "next/image";
import { mapEmbedUrl, phoneLabel } from "@/lib/config";
import { useConfig } from "./config-provider";
import { Reveal, SectionTitle } from "./ui";

export function Location() {
  const cfg = useConfig();
  const c = cfg.contato;
  return (
    <section id="local" className="py-24 sm:py-32 bg-graphite/60 border-y border-line">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionTitle eyebrow="Onde estamos" title={cfg.textos.localTitulo} />

        <div className="mt-14 grid lg:grid-cols-[340px_1fr] gap-4">
          <Reveal className="relative aspect-[9/14] lg:aspect-auto lg:min-h-[560px] overflow-hidden border border-line">
            <Image src={cfg.fotos.loja} alt="Interior da Theus Barbearia" fill sizes="(max-width: 1024px) 100vw, 340px" className="object-cover brightness-[.8] contrast-[1.1]" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/80 to-transparent" />
            <p className="absolute bottom-4 left-4 font-cond italic uppercase tracking-[0.25em] text-xs text-silver">Nossa casa</p>
          </Reveal>

          <div className="grid gap-4 content-start">
            <Reveal className="grid sm:grid-cols-2 gap-4">
              <div className="bg-ink border border-line p-7 flex flex-col gap-4">
                <p className="font-cond italic uppercase tracking-[0.3em] text-xs text-silver-dark">Endereço</p>
                <address className="not-italic">
                  <p className="font-display font-extrabold uppercase text-2xl chrome leading-tight">{c.rua}</p>
                  <p className="text-silver mt-2">{c.bairro} · {c.cidade} – {c.uf}</p>
                  <p className="text-silver-dark text-sm">CEP {c.cep}</p>
                </address>
                <div className="flex flex-wrap gap-2 mt-2">
                  <a href={c.mapsUrl} target="_blank" rel="noopener noreferrer" className="btn-chrome !py-3 !px-5 text-sm">Como chegar</a>
                  <a href={`tel:+${c.whatsapp.replace(/\D/g, "")}`} className="btn-ghost !py-3 !px-5 text-sm">{phoneLabel(cfg)}</a>
                </div>
                <p className="text-xs text-silver-dark">{c.pagamento}</p>
              </div>

              <div className="bg-ink border border-line p-7">
                <p className="font-cond italic uppercase tracking-[0.3em] text-xs text-silver-dark mb-3">Horários</p>
                <ul>
                  {cfg.horarios.map((h, i) => (
                    <li key={i} className="flex justify-between gap-4 py-2.5 border-b border-line/70 last:border-0 font-cond text-lg">
                      <span className={h.fechado ? "text-silver-dark" : "text-silver"}>{h.dia}</span>
                      <span className={h.fechado ? "text-silver-dark italic" : "text-white italic font-semibold"}>
                        {h.fechado ? "Fechado" : h.horario}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>

            {cfg.secoes.mapa && (
              <Reveal className="relative min-h-[260px] border border-line overflow-hidden bg-steel">
                <iframe
                  title="Mapa da Theus Barbearia"
                  src={mapEmbedUrl(cfg)}
                  className="absolute inset-0 w-full h-full grayscale invert-[.9] contrast-[1.1]"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </Reveal>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
