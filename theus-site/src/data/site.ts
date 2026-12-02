// Dados fixos da barbearia. Para mudar um preço, edite a lista SERVICOS.

export const SITE_URL = "https://theus-barbearia.vercel.app";
export const PHONE    = "5515997125871";
export const PHONE_LABEL = "(15) 99712-5871";
export const INSTAGRAM = "theudoscortes";
export const INSTAGRAM_URL = `https://www.instagram.com/${INSTAGRAM}/`;
export const MAPS_URL = "https://maps.app.goo.gl/dj6Q2Tti3fgYwDKT7";
export const ADDRESS  = { street: "Rua Bebe de Camargo, 491", district: "Centro", city: "Buri", state: "SP", cep: "18290-000" };
export const HOURS = [
  { day: "Segunda", time: "09h — 20h" },
  { day: "Terça",   time: "09h — 20h" },
  { day: "Quarta",  time: "09h — 20h" },
  { day: "Quinta",  time: "09h — 20h" },
  { day: "Sexta",   time: "09h — 20h" },
  { day: "Sábado",  time: "09h — 20h" },
  { day: "Domingo", time: "Fechado", closed: true },
];

export function wa(message = "Olá Theus! Quero agendar um horário.") {
  return `https://wa.me/${PHONE}?text=${encodeURIComponent(message)}`;
}

export type Servico = { nome: string; preco: number; destaque?: boolean };

export const SERVICOS: Servico[] = [
  { nome: "Corte Degradê / Social",   preco: 30 },
  { nome: "Corte Navalhado / Shaver", preco: 35 },
  { nome: "Risco / Freestyle",        preco: 5 },
  { nome: "Barba Tradicional",        preco: 30 },
  { nome: "Barboterapia",             preco: 35 },
  { nome: "Sobrancelha",              preco: 10 },
  { nome: "Luzes / Corte Incluso",    preco: 120, destaque: true },
  { nome: "Hidratação",               preco: 15 },
  { nome: "Pigmentação",              preco: 25 },
];

export const AVALIACOES = [
  { nome: "João Gabriel",            texto: "Totalmente sem palavras." },
  { nome: "Cliente no Google",           texto: "Barbearia excelente, os meninos são super educados." },
  { nome: "Iago Rodrigues de Souza", texto: "Ótima localização, ambiente agradável e acolhedor, excelentes profissionais." },
];

export const CATEGORIAS_SUGERIDAS = [
  "Mid Fade em V",
  "Americano",
  "Mid Fade Redondo",
  "High Fade",
  "Moicano",
  "Low Fade",
  "Barba Italiana",
];
