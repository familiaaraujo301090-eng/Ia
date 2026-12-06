import { CONFIG_BUCKET, CONFIG_PATH, CONFIG_TAG, DEFAULT_CONFIG, mergeConfig, type SiteConfig } from "./config";
import { SUPABASE_URL } from "./supabase";

/** Lê a configuração salva pelo admin (no servidor, com cache de 5 minutos). */
export async function getSiteConfig(): Promise<SiteConfig> {
  try {
    const res = await fetch(`${SUPABASE_URL}/storage/v1/object/public/${CONFIG_BUCKET}/${CONFIG_PATH}`, {
      next: { revalidate: 300, tags: [CONFIG_TAG] },
    });
    if (!res.ok) return DEFAULT_CONFIG;
    return mergeConfig(await res.json());
  } catch {
    return DEFAULT_CONFIG;
  }
}
