import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SITE_URL } from "@/data/site";
import { getSiteData } from "@/lib/data";
import { bookLink, instagramUrl, phoneLabel, usesBookingApp, waLink } from "@/lib/config";
import { CalendarIcon, WhatsIcon } from "@/components/ui";

export const metadata: Metadata = {
  title: "Links",
  description: "Agende, veja os cortes e encontre a Theus Barbearia em Buri SP.",
  alternates: { canonical: `${SITE_URL}/bio` },
};



export default async function Bio() {
  const cfg = (await getSiteData()).config;
  const c = cfg.contato;
  const LINKS = [
    usesBookingApp(cfg)
      ? { href: bookLink(cfg), label: "Agendar horário", sub: "Escolha o dia e a hora", main: true, external: true }
      : { href: waLink(cfg), label: "Agendar pelo WhatsApp", sub: "Resposta rápida", main: true, external: true },
    ...(usesBookingApp(cfg) ? [{ href: waLink(cfg), label: "WhatsApp", sub: phoneLabel(cfg), external: true }] : []),
    { href: "/cortes", label: "Catálogo de cortes", sub: cfg.textos.heroTags },
    { href: "/#servicos", label: "Serviços e preços", sub: "Tabela completa" },
    { href: instagramUrl(cfg), label: `@${c.instagram.replace(/^@/, "")}`, sub: "Portfólio no Instagram", external: true },
    { href: c.mapsUrl, label: "Como chegar", sub: `${c.bairro} · ${c.cidade}, ${c.uf}`, external: true },
    { href: `tel:+${c.whatsapp.replace(/\D/g, "")}`, label: "Ligar agora", sub: phoneLabel(cfg), external: true },
  ];
  return (
    <main className="relative min-h-screen overflow-hidden">
      <Image src="/img/hero-mobile.webp" alt="" fill priority sizes="100vw" className="object-cover opacity-35" />
      <div className="absolute inset-0 bg-gradient-to-b from-ink/60 via-ink/85 to-ink" />

      <div className="relative z-10 mx-auto max-w-md px-5 pt-14 pb-16 flex flex-col items-center">
        <div className="relative w-[280px] aspect-[1709/655] sheen logo-sheen">
          <Image src="/img/logo.png" alt="Theus Barbearia" fill priority sizes="280px" className="object-contain" />
        </div>
        <p className="mt-4 font-cond italic uppercase tracking-[0.3em] text-sm text-silver">{c.cidade} · {c.uf}</p>

        <ul className="mt-10 w-full flex flex-col gap-3">
          {LINKS.map((l, i) => {
            const inner = (
              <>
                <span className="flex items-center gap-3">
                  {l.main && (usesBookingApp(cfg) ? <CalendarIcon size={20} /> : <WhatsIcon size={20} />)}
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

        <p className="mt-10 text-sm text-silver-dark">{cfg.textos.heroStats[2] ? `${cfg.textos.heroStats[2].valor} · ${cfg.textos.heroStats[2].rotulo}` : ""}</p>
        <Link href="/" className="mt-2 text-xs text-silver-dark underline">theus-barbearia.vercel.app</Link>
      </div>
    </main>
  );
}
