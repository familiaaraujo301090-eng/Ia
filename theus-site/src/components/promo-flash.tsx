"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { isPromoLive, supabase, type Promotion } from "@/lib/supabase";
import { waLink } from "@/lib/config";
import { useConfig } from "./config-provider";
import { WhatsIcon } from "./ui";

const KEY = "promo_flash_dismissed";
const SHOW_AFTER = 9000;

/** Janela com a promoção ativa cadastrada no admin. Aparece uma vez por visita. */
export function PromoFlash() {
  const cfg = useConfig();
  const path = usePathname();
  const [promo, setPromo] = useState<Promotion | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (path?.startsWith("/admin")) return;
    try { if (sessionStorage.getItem(KEY)) return; } catch {}
    let timer: ReturnType<typeof setTimeout>;
    supabase.from("promotions").select("*").eq("active", true).order("created_at", { ascending: false })
      .then(({ data }) => {
        const live = (data as Promotion[] | null)?.find(isPromoLive);
        if (!live) return;
        setPromo(live);
        timer = setTimeout(() => setOpen(true), SHOW_AFTER);
      });
    return () => clearTimeout(timer);
  }, [path]);

  function close() {
    setOpen(false);
    try { sessionStorage.setItem(KEY, "1"); } catch {}
  }

  if (!promo || !open) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/80 p-0 sm:p-6" onClick={close}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={promo.title}
        onClick={(e) => e.stopPropagation()}
        className="animate-slide-up w-full sm:max-w-md bg-graphite border border-line relative overflow-hidden"
      >
        <button onClick={close} aria-label="Fechar" className="absolute top-3 right-3 z-10 w-9 h-9 bg-black/70 text-silver hover:text-white">✕</button>
        {promo.image_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={promo.image_url} alt="" className="w-full aspect-[16/8] object-cover" />
        )}
        <div className="p-6 flex flex-col gap-3 smoke-bottom">
          <p className="font-cond italic uppercase tracking-[0.3em] text-xs text-gold">Promoção</p>
          <h3 className="font-display font-extrabold uppercase text-3xl chrome leading-tight">{promo.title}</h3>
          {promo.discount && <p className="font-cond italic font-bold text-2xl uppercase text-white">{promo.discount}</p>}
          {promo.description && <p className="text-silver-dark text-sm leading-relaxed">{promo.description}</p>}
          {promo.expires_at && (
            <p className="text-xs text-silver-dark">
              Válida até {new Date(promo.expires_at + "T12:00:00").toLocaleDateString("pt-BR")}
            </p>
          )}
          <a href={waLink(cfg, `Olá Theus! Vi a promoção "${promo.title}" no site e quero agendar.`)} target="_blank" rel="noopener noreferrer" className="btn-chrome mt-2">
            <WhatsIcon size={18} /> Quero essa promoção
          </a>
        </div>
      </div>
    </div>
  );
}
