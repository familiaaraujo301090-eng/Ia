import Image from "next/image";
import { ADDRESS, HOURS, MAPS_URL, PHONE, PHONE_LABEL } from "@/data/site";
import { Reveal, SectionTitle } from "./ui";

export function Location() {
  return (
    <section id="local" className="py-24 sm:py-32 bg-graphite/60 border-y border-line">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionTitle eyebrow="Onde estamos" title="Cole no Theus" />

        <div className="mt-14 grid lg:grid-cols-[340px_1fr] gap-4">
          <Reveal className="relative aspect-[9/14] lg:aspect-auto lg:min-h-[560px] overflow-hidden border border-line">
            <Image src="/img/loja-real.webp" alt="Interior da Theus Barbearia" fill sizes="(max-width: 1024px) 100vw, 340px" className="object-cover brightness-[.8] contrast-[1.1]" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/80 to-transparent" />
            <p className="absolute bottom-4 left-4 font-cond italic uppercase tracking-[0.25em] text-xs text-silver">Nossa casa</p>
          </Reveal>

          <div className="grid gap-4">
            <Reveal className="grid sm:grid-cols-2 gap-4">
              <div className="bg-ink border border-line p-7 flex flex-col gap-4">
                <p className="font-cond italic uppercase tracking-[0.3em] text-xs text-silver-dark">Endereço</p>
                <address className="not-italic">
                  <p className="font-display font-extrabold uppercase text-2xl chrome leading-tight">{ADDRESS.street}</p>
                  <p className="text-silver mt-2">{ADDRESS.district} · {ADDRESS.city} – {ADDRESS.state}</p>
                  <p className="text-silver-dark text-sm">CEP {ADDRESS.cep}</p>
                </address>
                <div className="flex flex-wrap gap-2 mt-2">
                  <a href={MAPS_URL} target="_blank" rel="noopener noreferrer" className="btn-chrome !py-3 !px-5 text-sm">Como chegar</a>
                  <a href={`tel:+${PHONE}`} className="btn-ghost !py-3 !px-5 text-sm">{PHONE_LABEL}</a>
                </div>
                <p className="text-xs text-silver-dark">Pix · Crédito · Débito · Dinheiro</p>
              </div>

              <div className="bg-ink border border-line p-7">
                <p className="font-cond italic uppercase tracking-[0.3em] text-xs text-silver-dark mb-3">Horários</p>
                <ul>
                  {HOURS.map((h) => (
                    <li key={h.day} className="flex justify-between py-2.5 border-b border-line/70 last:border-0 font-cond text-lg">
                      <span className={h.closed ? "text-silver-dark" : "text-silver"}>{h.day}</span>
                      <span className={h.closed ? "text-silver-dark italic" : "text-white italic font-semibold"}>{h.time}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>

            <Reveal className="relative min-h-[260px] border border-line overflow-hidden bg-steel">
              <iframe
                title="Mapa da Theus Barbearia"
                src="https://www.google.com/maps?q=-23.8003457,-48.5993703&z=16&output=embed"
                className="absolute inset-0 w-full h-full grayscale invert-[.9] contrast-[1.1]"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
