"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { bookLink, usesBookingApp } from "@/lib/config";
import { useConfig } from "./config-provider";
import { BookIcon } from "./ui";

export function WhatsAppFab() {
  const cfg = useConfig();
  const path = usePathname();
  const [show, setShow] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setShow(true), 1200);
    return () => clearTimeout(t);
  }, []);
  if (path?.startsWith("/admin") || path === "/bio") return null;
  return (
    <a
      href={bookLink(cfg)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Agendar horário"
      className="fixed bottom-5 right-4 z-50 btn-chrome sheen shadow-[0_8px_30px_rgba(0,0,0,.6)] text-sm transition-all duration-500"
      style={{ opacity: show ? 1 : 0, transform: show ? "none" : "translateY(16px)" }}
    >
      <BookIcon app={usesBookingApp(cfg)} size={18} /> Agendar
    </a>
  );
}
