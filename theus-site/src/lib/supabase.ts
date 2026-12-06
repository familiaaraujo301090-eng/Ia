import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Mesmo banco do site antigo: tabelas "haircuts" e "promotions" e bucket "haircuts".
// Chave pública (anon) do projeto: é a mesma que o navegador já recebe, protegida pelas regras do Supabase.
const PUBLIC_URL  = "https://qcotmjupbvqlybsxeadb.supabase.co";
const PUBLIC_ANON = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFjb3RtanVwYnZxbHlic3hlYWRiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODE0NDE4OTIsImV4cCI6MjA5NzAxNzg5Mn0.fHK33lsLOcy6C_ajdVZvkoi1W4FVCXiw7y79iwGC97o";

const url  = process.env.NEXT_PUBLIC_SUPABASE_URL || PUBLIC_URL;
export const SUPABASE_URL = url;
export const SUPABASE_ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || PUBLIC_ANON;
const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || PUBLIC_ANON;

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
