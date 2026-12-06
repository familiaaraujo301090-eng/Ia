"use client";

import Image from "next/image";
import Link from "next/link";
import { instagramUrl, phoneLabel, waLink } from "@/lib/config";
import { useConfig } from "./config-provider";

export function Footer() {
  const cfg = useConfig();
  const c = cfg.contato;
  return (
    <footer className="border-t border-line pt-16 pb-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 grid gap-10 md:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <div>
          <div className="relative w-[200px] aspect-[1709/655]">
            <Image src="/img/logo.png" alt="Theus Barbearia" fill sizes="200px" className="object-contain" />
          </div>
          <p className="text-silver-dark text-sm mt-4 max-w-xs">{cfg.textos.rodapeTexto}</p>
        </div>
        <div>
          <p className="font-cond italic uppercase tracking-[0.3em] text-xs text-silver-dark mb-4">Navegue</p>
          <ul className="space-y-2 text-silver">
            <li><Link href="/#servicos" className="hover:text-white">Serviços e preços</Link></li>
            <li><Link href="/cortes" className="hover:text-white">Catálogo de cortes</Link></li>
            <li><Link href="/#local" className="hover:text-white">Localização</Link></li>
            <li><Link href="/bio" className="hover:text-white">Links</Link></li>
          </ul>
        </div>
        <div>
          <p className="font-cond italic uppercase tracking-[0.3em] text-xs text-silver-dark mb-4">Contato</p>
          <ul className="space-y-2 text-silver">
            <li><a href={waLink(cfg)} target="_blank" rel="noopener noreferrer" className="hover:text-white">WhatsApp {phoneLabel(cfg)}</a></li>
            <li><a href={instagramUrl(cfg)} target="_blank" rel="noopener noreferrer" className="hover:text-white">@{c.instagram.replace(/^@/, "")}</a></li>
          </ul>
        </div>
        <div>
          <p className="font-cond italic uppercase tracking-[0.3em] text-xs text-silver-dark mb-4">Endereço</p>
          <p className="text-silver">{c.rua}<br />{c.bairro} · {c.cidade} – {c.uf}<br />CEP {c.cep}</p>
        </div>
      </div>
      <div className="silver-rule mt-14 mx-auto max-w-7xl" />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 mt-6 flex flex-col sm:flex-row justify-between gap-2 text-xs text-silver-dark">
        <p>© {new Date().getFullYear()} Theus Barbearia. Todos os direitos reservados.</p>
        <Link href="/admin" className="hover:text-silver">Área do barbeiro</Link>
      </div>
    </footer>
  );
}
