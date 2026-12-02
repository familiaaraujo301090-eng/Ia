import { LoopVideo, Reveal, Eyebrow } from "./ui";

/** Sobre a barbearia, com os vídeos da máquina e da navalha. */
export function About() {
  return (
    <section id="sobre" className="py-24 sm:py-32 overflow-hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 grid lg:grid-cols-2 gap-14 items-center">
        <div className="grid grid-cols-2 gap-3 order-2 lg:order-1">
          <Reveal className="relative aspect-[9/16] overflow-hidden border border-line">
            <LoopVideo src="/video/maquina.mp4" poster="/video/maquina-poster.jpg" className="absolute inset-0 w-full h-full object-cover" />
          </Reveal>
          <Reveal delay={150} className="relative aspect-[9/16] overflow-hidden border border-line mt-16">
            <LoopVideo src="/video/navalha.mp4" poster="/video/navalha-poster.jpg" className="absolute inset-0 w-full h-full object-cover" />
          </Reveal>
        </div>

        <div className="order-1 lg:order-2 flex flex-col gap-6">
          <Reveal><Eyebrow>A Barbearia</Eyebrow></Reveal>
          <Reveal delay={80}>
            <h2 className="font-display font-extrabold uppercase chrome text-4xl sm:text-5xl leading-[1.05]">
              Precisão de navalha.<br />Acabamento de ouro.
            </h2>
          </Reveal>
          <div className="silver-rule w-40" />
          <Reveal delay={160}>
            <p className="text-silver leading-relaxed text-lg">
              A Theus Barbearia nasceu em 2020 no centro de Buri com uma ideia simples: tratar cada corte como uma assinatura.
              Degradê limpo, risco no traço certo e barba alinhada na navalha.
            </p>
          </Reveal>
          <Reveal delay={220}>
            <p className="text-silver-dark leading-relaxed">
              Ambiente climatizado, produtos de qualidade e atendimento com hora marcada, pra você chegar, sentar e sair
              do jeito que quer ser visto.
            </p>
          </Reveal>

          <Reveal delay={280}>
            <dl className="grid grid-cols-3 gap-4 mt-4 border-t border-line pt-6">
              {[
                ["+20 mil", "Cortes feitos"],
                ["5,0 ★", "Nota no Google"],
                ["2020", "Desde"],
              ].map(([n, l]) => (
                <div key={l}>
                  <dt className="sr-only">{l}</dt>
                  <dd className="font-cond italic font-extrabold text-3xl sm:text-4xl chrome leading-none">{n}</dd>
                  <dd className="text-[11px] uppercase tracking-[0.2em] text-silver-dark mt-2">{l}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
