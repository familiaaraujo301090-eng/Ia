// Configuração do site editável pelo admin.
// Fica salva como um arquivo JSON no Storage do Supabase (bucket "haircuts", pasta "config").
// Se o arquivo ainda não existir, o site usa os valores padrão abaixo.

export type Servico = { nome: string; preco: string; destaque?: boolean };
export type Horario = { dia: string; horario: string; fechado?: boolean };
export type Avaliacao = { nome: string; texto: string };
export type Stat = { valor: string; rotulo: string };

export type SiteConfig = {
  contato: {
    whatsapp: string;        // só números, com DDI e DDD (ex.: 5515997125871)
    mensagemWhatsapp: string;
    instagram: string;       // sem @
    mapsUrl: string;
    rua: string;
    bairro: string;
    cidade: string;
    uf: string;
    cep: string;
    pagamento: string;
  };
  horarios: Horario[];
  servicos: Servico[];
  avaliacoes: Avaliacao[];
  textos: {
    heroTags: string;
    heroSub: string;
    heroFrase: string;
    heroStats: Stat[];
    servicosTitulo: string;
    servicosRodape: string;
    servicosFotoTitulo: string;
    servicosFotoLegenda: string;
    cortesTitulo: string;
    sobreTitulo: string;
    sobreTexto1: string;
    sobreTexto2: string;
    sobreStats: Stat[];
    faixaPalavras: string;   // separadas por vírgula
    avaliacoesTitulo: string;
    localTitulo: string;
    ctaTitulo: string;
    ctaTexto: string;
    rodapeTexto: string;
  };
  fotos: {
    servicos: string;
    loja: string;
  };
  secoes: {
    ultimosCortes: boolean;
    sobre: boolean;
    faixa: boolean;
    avaliacoes: boolean;
    mapa: boolean;
  };
};

export const DEFAULT_CONFIG: SiteConfig = {
  contato: {
    whatsapp: "5515997125871",
    mensagemWhatsapp: "Olá Theus! Quero agendar um horário.",
    instagram: "theudoscortes",
    mapsUrl: "https://maps.app.goo.gl/dj6Q2Tti3fgYwDKT7",
    rua: "Rua Bebe de Camargo, 491",
    bairro: "Centro",
    cidade: "Buri",
    uf: "SP",
    cep: "18290-000",
    pagamento: "Pix · Crédito · Débito · Dinheiro",
  },
  horarios: [
    { dia: "Segunda", horario: "09h — 20h" },
    { dia: "Terça", horario: "09h — 20h" },
    { dia: "Quarta", horario: "09h — 20h" },
    { dia: "Quinta", horario: "09h — 20h" },
    { dia: "Sexta", horario: "09h — 20h" },
    { dia: "Sábado", horario: "09h — 20h" },
    { dia: "Domingo", horario: "Fechado", fechado: true },
  ],
  servicos: [
    { nome: "Corte Degradê / Social", preco: "30" },
    { nome: "Corte Navalhado / Shaver", preco: "35" },
    { nome: "Risco / Freestyle", preco: "5" },
    { nome: "Barba Tradicional", preco: "30" },
    { nome: "Barboterapia", preco: "35" },
    { nome: "Sobrancelha", preco: "10" },
    { nome: "Luzes / Corte Incluso", preco: "120", destaque: true },
    { nome: "Hidratação", preco: "15" },
    { nome: "Pigmentação", preco: "25" },
  ],
  avaliacoes: [
    { nome: "João Gabriel", texto: "Totalmente sem palavras." },
    { nome: "Cliente no Google", texto: "Barbearia excelente, os meninos são super educados." },
    { nome: "Iago Rodrigues de Souza", texto: "Ótima localização, ambiente agradável e acolhedor, excelentes profissionais." },
  ],
  textos: {
    heroTags: "Fade · Navalhado · Barba · Luzes",
    heroSub: "Centro de Buri, SP — desde 2020",
    heroFrase: "Agende já sua transformação!",
    heroStats: [
      { valor: "5,0 ★", rotulo: "Google" },
      { valor: "+20 mil", rotulo: "Cortes" },
      { valor: "Seg–Sáb", rotulo: "9h às 20h" },
    ],
    servicosTitulo: "Nossos Serviços",
    servicosRodape: "Toque no serviço para agendar",
    servicosFotoTitulo: "Toalha quente, navalha e cuidado",
    servicosFotoLegenda: "Barboterapia",
    cortesTitulo: "Últimos Cortes",
    sobreTitulo: "Precisão de navalha. Acabamento de ouro.",
    sobreTexto1:
      "A Theus Barbearia nasceu em 2020 no centro de Buri com uma ideia simples: tratar cada corte como uma assinatura. Degradê limpo, risco no traço certo e barba alinhada na navalha.",
    sobreTexto2:
      "Ambiente climatizado, produtos de qualidade e atendimento com hora marcada, pra você chegar, sentar e sair do jeito que quer ser visto.",
    sobreStats: [
      { valor: "+20 mil", rotulo: "Cortes feitos" },
      { valor: "5,0 ★", rotulo: "Nota no Google" },
      { valor: "2020", rotulo: "Desde" },
    ],
    faixaPalavras: "Fade, Navalhado, Freestyle, Barba, Barboterapia, Luzes, Pigmentação, Sobrancelha, Hidratação",
    avaliacoesTitulo: "Avaliações",
    localTitulo: "Cole no Theus",
    ctaTitulo: "Agende já sua transformação!",
    ctaTexto: "Manda um zap, escolhe o horário e a cadeira é sua. Resposta rápida, sem fila.",
    rodapeTexto: "Especialistas em fade, navalhado e barba no centro de Buri, SP. Nota 5 estrelas no Google.",
  },
  fotos: {
    servicos: "/img/toalha.webp",
    loja: "/img/loja-real.webp",
  },
  secoes: {
    ultimosCortes: true,
    sobre: true,
    faixa: true,
    avaliacoes: true,
    mapa: true,
  },
};

export const CONFIG_BUCKET = "haircuts";
export const CONFIG_PATH = "config/site.json";
export const CONFIG_TAG = "site-config";

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);

/** Junta o que veio salvo com os padrões, para nunca faltar um campo. */
export function mergeConfig(saved: unknown): SiteConfig {
  function merge(base: unknown, over: unknown): unknown {
    if (Array.isArray(base)) return Array.isArray(over) ? over : base;
    if (isObj(base)) {
      const out: Obj = { ...base };
      if (isObj(over)) for (const k of Object.keys(base)) out[k] = merge(base[k], over[k]);
      return out;
    }
    if (typeof base === "boolean") return typeof over === "boolean" ? over : base;
    return typeof over === "string" ? over : base;
  }
  return merge(DEFAULT_CONFIG, saved) as SiteConfig;
}

export function waLink(cfg: SiteConfig, message?: string) {
  const phone = cfg.contato.whatsapp.replace(/\D/g, "");
  return `https://wa.me/${phone}?text=${encodeURIComponent(message ?? cfg.contato.mensagemWhatsapp)}`;
}

export function phoneLabel(cfg: SiteConfig) {
  const d = cfg.contato.whatsapp.replace(/\D/g, "").replace(/^55/, "");
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return d;
}

export function instagramUrl(cfg: SiteConfig) {
  return `https://www.instagram.com/${cfg.contato.instagram.replace(/^@/, "")}/`;
}

export function mapEmbedUrl(cfg: SiteConfig) {
  const q = `${cfg.contato.rua}, ${cfg.contato.bairro}, ${cfg.contato.cidade} - ${cfg.contato.uf}, ${cfg.contato.cep}`;
  return `https://www.google.com/maps?q=${encodeURIComponent(q)}&z=16&output=embed`;
}
