import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { INSTAGRAM, INSTAGRAM_URL, MAPS_URL, PHONE, PHONE_LABEL, SITE_URL, wa } from "@/data/site";
import { WhatsIcon } from "@/components/ui";

export const metadata: Metadata = {
  title: "Links",
  description: "Agende, veja os cortes e encontre a Theus Barbearia em Buri SP.",
  alternates: { canonical: `${SITE_URL}/bio` },
};

const LINKS = [
  { href: wa(), label: "Agendar pelo WhatsApp", sub: "Resposta rápida", main: true, external: true },
  { href: "/cortes", label: "Catálogo de cortes", sub: "Fade · Navalhado · Barba · Luzes" },
  { href: "/#servicos", label: "Serviços e preços", sub: "Tabela completa" },
  { href: INSTAGRAM_URL, label: `@${INSTAGRAM}`, sub: "Portfólio no Instagram", external: true },
  { href: MAPS_URL, label: "Como chegar", sub: "Centro · Buri, SP", external: true },
  { href: `tel:+${PHONE}`, label: "Ligar agora", sub: PHONE_LABEL, external: true },
];

export default function Bio() {
  return (
    <main className="relative min-h-screen overflow-hidden">
      <Image src="/img/hero-mobile.webp" alt="" fill priority sizes="100vw" className="object-cover opacity-35" />
      <div className="absolute inset-0 bg-gradient-to-b from-ink/60 via-ink/85 to-ink" />

      <div className="relative z-10 mx-auto max-w-md px-5 pt-14 pb-16 flex flex-col items-center">
        <div className="relative w-[280px] aspect-[1709/655] sheen logo-sheen">
          <Image src="/img/logo.png" alt="Theus Barbearia" fill priority sizes="280px" className="object-contain" />
        </div>
        <p className="mt-4 font-cond italic uppercase tracking-[0.3em] text-sm text-silver">Buri · SP</p>

        <ul className="mt-10 w-full flex flex-col gap-3">
          {LINKS.map((l, i) => {
            const inner = (
              <>
                <span className="flex items-center gap-3">
                  {l.main && <WhatsIcon size={20} />}
                  <span>
                    <span className="block font-cond italic font-bold uppercase text-lg leading-tight">{l.label}</span>
                    <span className={`block text-xs ${l.main ? "text-black/60" : "text-silver-dark"}`}>{l.sub}</span>
                  </span>
                </span>
                <span aria-hidden>›</span>
              </>
            );
            const cls = l.main
              ? "btn-chrome sheen !justify-between w-full !py-4 !px-6 normal-case"
              : "slant flex items-center justify-between w-full px-7 py-4 text-white hover:translate-x-1 transition-transform";
            return (
              <li key={l.label} className="animate-slide-up" style={{ animationDelay: `${i * 60}ms` }}>
                {l.external ? (
                  <a href={l.href} target="_blank" rel="noopener noreferrer" className={cls}>{inner}</a>
                ) : (
                  <Link href={l.href} className={cls}>{inner}</Link>
                )}
              </li>
            );
          })}
        </ul>

        <p className="mt-10 text-sm text-silver-dark">Segunda a sábado · 9h às 20h</p>
        <Link href="/" className="mt-2 text-xs text-silver-dark underline">theus-barbearia.vercel.app</Link>
      </div>
    </main>
  );
}
