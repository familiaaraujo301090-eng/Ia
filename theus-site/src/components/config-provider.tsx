"use client";

import { createContext, useContext } from "react";
import { DEFAULT_CONFIG, type SiteConfig } from "@/lib/config";

const Ctx = createContext<SiteConfig>(DEFAULT_CONFIG);

export function ConfigProvider({ value, children }: { value: SiteConfig; children: React.ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useConfig() {
  return useContext(Ctx);
}
