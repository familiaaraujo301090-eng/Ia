"use client";

import { createContext, useContext } from "react";
import { DEFAULT_CONFIG, type SiteConfig } from "@/lib/config";
import type { Haircut, Promotion } from "@/lib/types";

type Data = { config: SiteConfig; haircuts: Haircut[]; promotions: Promotion[] };

const Ctx = createContext<Data>({ config: DEFAULT_CONFIG, haircuts: [], promotions: [] });

export function SiteDataProvider({ value, children }: { value: Data; children: React.ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useConfig = () => useContext(Ctx).config;
export const useHaircuts = () => useContext(Ctx).haircuts;
export const usePromotions = () => useContext(Ctx).promotions;
