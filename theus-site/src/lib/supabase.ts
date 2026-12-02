import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Mesmo banco do site antigo: tabelas "haircuts" e "promotions" e bucket "haircuts".
const url  = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export const supabaseConfigured = Boolean(url && anon);

// Sem as variáveis (ex.: build local), usa um endereço vazio para não quebrar o build.
export const supabase: SupabaseClient = createClient(
  url || "https://placeholder.supabase.co",
  anon || "placeholder-key",
);

export const BUCKET = "haircuts";

export type Haircut = {
  id           : string;
  name         : string;
  description  : string;
  category     : string;
  image_url    : string;
  display_order: number;
  created_at   : string;
};

export type Promotion = {
  id         : string;
  title      : string;
  description: string;
  discount   : string;
  expires_at : string | null;
  active     : boolean;
  image_url  : string | null;
  created_at : string;
};

/** Promoção ativa e dentro da validade. */
export function isPromoLive(p: Promotion) {
  if (!p.active) return false;
  if (!p.expires_at) return true;
  return new Date(p.expires_at + "T23:59:59") >= new Date();
}
