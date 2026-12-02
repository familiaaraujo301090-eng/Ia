"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { wa } from "@/data/site";
import { WhatsIcon } from "./ui";

/** Capa: vídeo horizontal no computador e vertical no celular. */
export function Hero() {
  const ref = useRef<HTMLVideoElement>(null);
  const [mobile, setMobile] = useState<boolean | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const set = () => setMobile(mq.matches);
    set();
    mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, []);

  useEffect(() => {
    const v = ref.current;
    if (!v || mobile === null) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    v.load();
    v.play().catch(() => {});
  }, [mobile]);

  const name = mobile ? "hero-mobile" : "hero";

  return (
    <section className="relative min-h-[100svh] flex items-end md:items-center overflow-hidden">
      {/* Imagem fixa enquanto o vídeo carrega */}
      <picture>
        <source media="(max-width: 767px)" srcSet="/img/hero-mobile.webp" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/img/hero.webp" alt="" className="absolute inset-0 w-full h-full object-cover" />
      </picture>
      {mobile !== null && (
        <video
          ref={ref}
          key={name}
          className="absolute inset-0 w-full h-full object-cover"
          muted
          loop
          playsInline
          autoPlay
          preload="auto"
          poster={`/video/${name}-poster.jpg`}
          aria-hidden
        >
          <source src={`/video/${name}.mp4`} type="video/mp4" />
        </video>
      )}

      {/* Escurece para o texto ficar legível */}
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-ink/10 md:bg-gradient-to-r md:from-ink/95 md:via-ink/55 md:to-transparent" />
      <div className="absolute inset-0 bg-ink/45 md:hidden" />
      <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-ink to-transparent" />

      <div className="relative z-10 w-full mx-auto max-w-7xl px-4 sm:px-6 pb-24 md:pb-0 pt-28">
        <div className="max-w-xl flex flex-col items-center md:items-start text-center md:text-left">
          <h1 className="sr-only">Theus Barbearia — Barbearia em Buri SP</h1>
          <div className="relative w-[300px] sm:w-[420px] md:w-[480px] aspect-[1709/655] sheen logo-sheen">
            <Image src="/img/logo.png" alt="Theus Barbearia" fill priority sizes="480px" className="object-contain drop-shadow-[0_6px_30px_rgba(0,0,0,.9)]" />
          </div>

          <p className="mt-6 font-cond italic font-semibold uppercase tracking-[0.3em] text-silver text-sm sm:text-base">
            Fade · Navalhado · Barba · Luzes
          </p>
          <p className="mt-2 text-silver-dark text-sm sm:text-base">Centro de Buri, SP — desde 2020</p>

          <p className="mt-8 font-script text-3xl sm:text-4xl chrome -rotate-2 leading-tight">
            Agende já sua transformação!
          </p>

          <div className="mt-8 flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <a href={wa()} target="_blank" rel="noopener noreferrer" className="btn-chrome sheen">
              <WhatsIcon size={18} /> Agendar no WhatsApp
            </a>
            <a href="#servicos" className="btn-ghost">Ver serviços</a>
          </div>

          <div className="mt-10 flex items-center gap-6 text-left">
            <div>
              <p className="font-cond font-bold italic text-3xl chrome leading-none">5,0 ★</p>
              <p className="text-[11px] uppercase tracking-[0.2em] text-silver-dark mt-1">Google</p>
            </div>
            <div className="w-px h-10 bg-line" />
            <div>
              <p className="font-cond font-bold italic text-3xl chrome leading-none">+20 mil</p>
              <p className="text-[11px] uppercase tracking-[0.2em] text-silver-dark mt-1">Cortes</p>
            </div>
            <div className="w-px h-10 bg-line" />
            <div>
              <p className="font-cond font-bold italic text-3xl chrome leading-none">Seg–Sáb</p>
              <p className="text-[11px] uppercase tracking-[0.2em] text-silver-dark mt-1">9h às 20h</p>
            </div>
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
