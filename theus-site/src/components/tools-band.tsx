import { LoopVideo } from "./ui";

const WORDS = ["Fade", "Navalhado", "Freestyle", "Barba", "Barboterapia", "Luzes", "Pigmentação", "Sobrancelha", "Hidratação"];

/** Faixa larga com o vídeo das ferramentas e os serviços passando. */
export function ToolsBand() {
  return (
    <section aria-label="Nossas ferramentas" className="relative h-[46vh] min-h-[300px] overflow-hidden border-y border-line">
      <LoopVideo src="/video/ferramentas.mp4" poster="/video/ferramentas-poster.jpg" className="absolute inset-0 w-full h-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-b from-ink/70 via-transparent to-ink/80" />
      <div className="absolute bottom-0 inset-x-0 py-4 bg-ink/70 backdrop-blur-sm border-t border-line overflow-hidden">
        <div className="marquee flex w-max gap-10 whitespace-nowrap">
          {[...WORDS, ...WORDS].map((w, i) => (
            <span key={i} className="font-cond italic font-bold uppercase text-xl sm:text-2xl tracking-wide chrome-soft flex items-center gap-10">
              {w}<span className="text-silver-dark text-sm">★</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
