"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { bookLink, isVisible } from "@/lib/config";
import { useConfig } from "./config-provider";

const ALL_LINKS = [
  { href: "/#servicos", label: "Serviços", section: "servicos" },
  { href: "/cortes", label: "Cortes" },
  { href: "/#pacotes", label: "Pacotes", section: "pacotes" },
  { href: "/#sobre", label: "A Barbearia", section: "sobre" },
  { href: "/#galeria", label: "Galeria", section: "galeria" },
  { href: "/#local", label: "Localização", section: "local" },
];

export function Navbar() {
  const cfg = useConfig();
  const wa = () => bookLink(cfg);
  const LINKS = ALL_LINKS.filter((l) => !l.section || (isVisible(cfg, l.section) && (l.section !== "galeria" || cfg.galeria.fotos.length > 0) && (l.section !== "pacotes" || cfg.pacotes.itens.some((p) => p.nome.trim()))));
  const path = usePathname();
  const home = path === "/";
  const [scrolled, setScrolled] = useState(!home);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!home) return;
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [home]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-colors duration-300 ${
        open ? "bg-ink border-b border-line" : scrolled ? "bg-ink/95 backdrop-blur border-b border-line" : "bg-transparent"
      }`}
    >
      <nav className="mx-auto max-w-7xl px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link href="/" aria-label="Theus Barbearia — início" className="block w-[120px] h-[46px] relative">
          <Image src="/img/logo.png" alt="Theus Barbearia" fill sizes="120px" className="object-contain" priority />
        </Link>

        <ul className="hidden md:flex items-center gap-8">
          {LINKS.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className="font-cond italic font-semibold uppercase tracking-[0.18em] text-sm text-silver hover:text-white transition-colors"
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="hidden md:flex items-center gap-4">
          <Link href="/admin" className="font-cond italic uppercase tracking-[0.15em] text-xs text-silver-dark hover:text-white transition-colors flex items-center gap-1.5" title="Área do barbeiro">
            <LockIcon /> Área do barbeiro
          </Link>
          <a href={wa()} target="_blank" rel="noopener noreferrer" className="btn-chrome !py-2.5 !px-5 text-sm">
            Agendar
          </a>
        </div>

        <button
          className="md:hidden w-11 h-11 flex flex-col items-center justify-center gap-1.5"
          aria-label={open ? "Fechar menu" : "Abrir menu"}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <span className={`block w-6 h-px bg-silver transition-transform ${open ? "translate-y-[3.5px] rotate-45" : ""}`} />
          <span className={`block w-6 h-px bg-silver transition-transform ${open ? "-translate-y-[3.5px] -rotate-45" : ""}`} />
        </button>
      </nav>

      {open && (
        <div className="md:hidden absolute inset-x-0 top-16 h-[calc(100dvh-4rem)] overflow-y-auto bg-ink flex flex-col px-6 pt-8 pb-10 gap-2 animate-slide-up">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="font-display font-extrabold uppercase text-3xl chrome py-3 border-b border-line"
            >
              {l.label}
            </Link>
          ))}
          <a href={wa()} target="_blank" rel="noopener noreferrer" className="btn-chrome mt-8">Agendar agora</a>
          <Link
            href="/admin"
            onClick={() => setOpen(false)}
            className="mt-6 py-3 flex items-center justify-center gap-2 border border-line font-cond italic uppercase tracking-[0.2em] text-sm text-silver hover:text-white"
          >
            <LockIcon /> Área do barbeiro
          </Link>
        </div>
      )}
    </header>
  );
}

function LockIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <rect x="4" y="11" width="16" height="10" rx="1" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}
