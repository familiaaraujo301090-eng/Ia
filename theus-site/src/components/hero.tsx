"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { bookLink, usesBookingApp, videoPoster } from "@/lib/config";
import { useConfig } from "./config-provider";
import { BookIcon } from "./ui";

/** Capa: foto da barbearia ou vídeo (escolhido no admin). */
export function Hero() {
  const cfg = useConfig();
  const t = cfg.textos;
  const ref = useRef<HTMLVideoElement>(null);
  const [mobile, setMobile] = useState<boolean | null>(null);
  const photoMode = cfg.capa.tipo === "foto" && !!cfg.capa.foto;
  const [scrollY, setScrollY] = useState(0);

  // Parallax: a foto anda mais devagar que a página ao rolar.
  useEffect(() => {
    if (!photoMode || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const on = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setScrollY(Math.min(window.scrollY, window.innerHeight)));
    };
    window.addEventListener("scroll", on, { passive: true });
    return () => { window.removeEventListener("scroll", on); cancelAnimationFrame(raf); };
  }, [photoMode]);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const set = () => setMobile(mq.matches);
    set();
    mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, []);

  useEffect(() => {
    const v = ref.current;
    if (!v || mobile === null || photoMode) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    v.load();
    v.play().catch(() => {});
  }, [mobile, photoMode]);

  const videoSrc = mobile ? cfg.videos.heroMobile : cfg.videos.hero;

  return (
    <section className="relative min-h-[100svh] flex items-end md:items-center overflow-hidden">
      {photoMode ? (
        <>
          {/* Celular: foto ocupando a tela */}
          <div className="absolute inset-0 overflow-hidden lg:hidden" style={{ transform: `translate3d(0, ${scrollY * 0.25}px, 0)` }}>
            <div className="absolute inset-0 kenburns">
              <Image src={cfg.capa.foto} alt="Theus Barbearia por dentro" fill priority sizes="100vw" className="object-cover object-[50%_60%]" />
            </div>
          </div>
          <div className="absolute inset-0 bg-gradient-to-b from-ink/45 via-transparent to-transparent lg:hidden" />
          <div className="hero-fog lg:hidden" />
          {/* Computador: a própria foto desfocada no fundo + a foto nítida em destaque */}
          <div className="hidden lg:block absolute inset-0 kenburns">
            <Image src={cfg.capa.foto} alt="" fill sizes="100vw" className="object-cover blur-2xl scale-110 opacity-35" />
          </div>
          <div
            className="hidden lg:block absolute z-[1] right-[5%] lg:right-[8%] top-1/2 h-[78vh] max-h-[820px] aspect-[9/16] border border-line shadow-[0_30px_80px_rgba(0,0,0,.8)] overflow-hidden panel-glint"
            style={{ transform: `translate3d(0, calc(-50% + ${scrollY * -0.12}px), 0)` }}
          >
            <div className="absolute inset-0 kenburns">
              <Image src={cfg.capa.foto} alt="Theus Barbearia por dentro" fill priority sizes="(min-width: 1024px) 460px, 0px" className="object-cover" />
            </div>
            <div className="hero-fog" />
            <div className="absolute inset-0 ring-1 ring-inset ring-white/10" />
          </div>
        </>
      ) : (
        <>
      {/* Imagem fixa enquanto o vídeo carrega */}
      <picture>
        <source media="(max-width: 767px)" srcSet="/img/hero-mobile.webp" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/img/hero.webp" alt="" className="absolute inset-0 w-full h-full object-cover" />
      </picture>
      {mobile !== null && (
        <video
          ref={ref}
          key={videoSrc}
          className="absolute inset-0 w-full h-full object-cover"
          muted
          loop
          playsInline
          autoPlay
          preload="auto"
          poster={videoPoster(videoSrc)}
          aria-hidden
        >
          <source src={videoSrc} type="video/mp4" />
        </video>
      )}

        </>
      )}

      {/* Escurece para o texto ficar legível */}
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-ink/10 md:bg-gradient-to-r md:from-ink/95 md:via-ink/55 md:to-transparent" />
      <div className={`absolute inset-0 md:hidden ${photoMode ? "bg-ink/20" : "bg-ink/45"}`} />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink to-transparent" />

      <div className="relative z-10 w-full mx-auto max-w-7xl px-4 sm:px-6 pb-24 md:pb-0 pt-28">
        <div className="max-w-xl flex flex-col items-center md:items-start text-center md:text-left">
          <h1 className="sr-only">Theus Barbearia — Barbearia em Buri SP</h1>
          <div className="relative w-[300px] sm:w-[420px] md:w-[480px] aspect-[1709/655] sheen logo-sheen">
            <Image src="/img/logo.png" alt="Theus Barbearia" fill priority sizes="480px" className="object-contain drop-shadow-[0_6px_30px_rgba(0,0,0,.9)]" />
          </div>

          <p className="mt-6 font-cond italic font-semibold uppercase tracking-[0.3em] text-silver text-sm sm:text-base">
            {t.heroTags}
          </p>
          <p className="mt-2 text-silver-dark text-sm sm:text-base">{t.heroSub}</p>

          <p className="mt-8 font-script text-3xl sm:text-4xl chrome -rotate-2 leading-tight">
            {t.heroFrase}
          </p>

          <div className="mt-8 flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <a href={bookLink(cfg)} target="_blank" rel="noopener noreferrer" className="btn-chrome sheen">
              <BookIcon app={usesBookingApp(cfg)} size={18} /> {usesBookingApp(cfg) ? "Agendar horário" : "Agendar no WhatsApp"}
            </a>
            <a href="#servicos" className="btn-ghost">Ver serviços</a>
          </div>

          <div className="mt-10 flex items-center gap-6 text-left">
            {t.heroStats.map((st, i) => (
              <div key={i} className="flex items-center gap-6">
                {i > 0 && <div className="w-px h-10 bg-line" />}
                <div>
                  <p className="font-cond font-bold italic text-3xl chrome leading-none">{st.valor}</p>
                  <p className="text-[11px] uppercase tracking-[0.2em] text-silver-dark mt-1">{st.rotulo}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <a href="#servicos" aria-label="Rolar para baixo" className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 hidden md:flex flex-col items-center gap-2 text-silver-dark hover:text-white">
        <span className="text-[10px] uppercase tracking-[0.3em]">Role</span>
        <span className="block w-px h-10 bg-gradient-to-b from-silver to-transparent" />
      </a>
    </section>
  );
}
