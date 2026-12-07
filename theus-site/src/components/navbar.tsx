"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { isVisible, waLink } from "@/lib/config";
import { useConfig } from "./config-provider";

const ALL_LINKS = [
  { href: "/#servicos", label: "Serviços", section: "servicos" },
  { href: "/cortes", label: "Cortes" },
  { href: "/#sobre", label: "A Barbearia", section: "sobre" },
  { href: "/#galeria", label: "Galeria", section: "galeria" },
  { href: "/#local", label: "Localização", section: "local" },
];

export function Navbar() {
  const cfg = useConfig();
  const wa = () => waLink(cfg);
  const LINKS = ALL_LINKS.filter((l) => !l.section || (isVisible(cfg, l.section) && (l.section !== "galeria" || cfg.galeria.fotos.length > 0)));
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
        scrolled || open ? "bg-ink/90 backdrop-blur border-b border-line" : "bg-transparent"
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

        <a href={wa()} target="_blank" rel="noopener noreferrer" className="hidden md:inline-flex btn-chrome !py-2.5 !px-5 text-sm">
          Agendar
        </a>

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
        <div className="md:hidden fixed inset-x-0 top-16 bottom-0 bg-ink flex flex-col px-6 pt-10 gap-2 animate-slide-up">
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
        </div>
      )}
    </header>
  );
}
