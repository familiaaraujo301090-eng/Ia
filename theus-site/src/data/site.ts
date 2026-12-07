// Dados que não mudam pelo admin. O resto (preços, horários, textos...) fica em src/lib/config.ts
// e é editado no painel em /admin → aba "Site".

export const SITE_URL = "https://theus-barbearia.vercel.app";

export const CATEGORIAS_SUGERIDAS = [
  "Mid Fade em V",
  "Americano",
  "Mid Fade Redondo",
  "High Fade",
  "Moicano",
  "Low Fade",
  "Barba Italiana",
];

// Emails que podem criar o próprio acesso em /admin/login → "Primeiro acesso".
export const ADMIN_EMAILS = ["lamtheux@gmail.com"];
