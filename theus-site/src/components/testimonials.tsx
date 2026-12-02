import { AVALIACOES, MAPS_URL } from "@/data/site";
import { Reveal, SectionTitle } from "./ui";

export function Testimonials() {
  return (
    <section className="py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionTitle eyebrow="5,0 no Google" title="Quem Sentou, Aprovou" />
        <div className="mt-14 grid md:grid-cols-3 gap-4">
          {AVALIACOES.map((a, i) => (
            <Reveal key={a.nome} delay={i * 100} as="article">
              <figure className="h-full bg-graphite border border-line p-7 flex flex-col gap-5 relative">
                <span aria-hidden className="absolute -top-4 left-6 font-display text-6xl chrome leading-none">“</span>
                <p className="text-silver tracking-[0.25em] text-sm" aria-label="5 estrelas">★★★★★</p>
                <blockquote className="font-cond italic text-2xl text-white leading-snug flex-1">{a.texto}</blockquote>
                <figcaption className="text-xs uppercase tracking-[0.2em] text-silver-dark">{a.nome}</figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
        <div className="mt-10 text-center">
          <a href={MAPS_URL} target="_blank" rel="noopener noreferrer" className="btn-ghost">Ver todas no Google</a>
        </div>
      </div>
    </section>
  );
}
