import "server-only";
import { cache } from "react";
import { mergeConfig, type SiteConfig } from "./config";
import { readJSON } from "./store";
import type { Haircut, Promotion } from "./types";

export type SiteData = { config: SiteConfig; haircuts: Haircut[]; promotions: Promotion[] };

/** Tudo que o site público precisa, lido uma vez por renderização. */
export const getSiteData = cache(async (): Promise<SiteData> => {
  const [config, haircuts, promotions] = await Promise.all([
    readJSON<unknown>("config"),
    readJSON<Haircut[]>("haircuts"),
    readJSON<Promotion[]>("promotions"),
  ]);
  return {
    config: mergeConfig(config),
    haircuts: Array.isArray(haircuts) ? [...haircuts].sort((a, b) => a.display_order - b.display_order) : [],
    promotions: Array.isArray(promotions) ? promotions : [],
  };
});
