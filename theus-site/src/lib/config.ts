// Configuração do site editável pelo admin.
// Fica salva como um arquivo JSON no Storage do Supabase (bucket "haircuts", pasta "config").
// Se o arquivo ainda não existir, o site usa os valores padrão abaixo.

export type Servico = { nome: string; preco: string; destaque?: boolean };
export type Horario = { dia: string; horario: string; fechado?: boolean };
export type Avaliacao = { nome: string; texto: string };
export type Stat = { valor: string; rotulo: string };
export type LayoutItem = { id: string; visivel: boolean };
export type PacoteItem = { nome: string; preco: string; precoDe: string };
export type Pacote = {
  nome: string;        // título do pacote (ex.: "Fez o corte?")
  base: string;        // serviço principal (ex.: "Corte Degradê / Social")
  descricao: string;
  itens: PacoteItem[]; // serviços que saem mais baratos junto com o principal
  preco: string;       // preço fechado do combo (opcional)
  precoDe: string;     // preço "de" riscado do combo (opcional)
  destaque: boolean;
  foto: string;
};
export type CustomSection = { id: string; titulo: string; subtitulo: string; texto: string; fotos: string[]; botao: boolean };

/** Seções fixas do site, na ordem padrão (a capa fica sempre no topo). */
export const BUILTIN_SECTIONS: { id: string; nome: string }[] = [
  { id: "servicos", nome: "Serviços e preços" },
  { id: "ultimosCortes", nome: "Últimos cortes" },
  { id: "pacotes", nome: "Pacotes" },
  { id: "sobre", nome: "Sobre a barbearia" },
  { id: "galeria", nome: "Galeria da barbearia" },
  { id: "faixa", nome: "Faixa das ferramentas" },
  { id: "avaliacoes", nome: "Avaliações" },
  { id: "local", nome: "Onde estamos" },
  { id: "cta", nome: "Agende já (chamada final)" },
];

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
  capa: {
    tipo: string;   // "foto" ou "video"
    foto: string;
  };
  secoes: {
    mapa: boolean;
  };
  layout: LayoutItem[];
  customSections: CustomSection[];
  galeria: { titulo: string; subtitulo: string; fotos: string[] };
  pacotes: { titulo: string; subtitulo: string; itens: Pacote[] };
  videos: {
    hero: string;
    heroMobile: string;
    maquina: string;
    navalha: string;
    ferramentas: string;
    cadeira: string;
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
  capa: {
    tipo: "foto",
    foto: "/img/hero-foto.jpg",
  },
  secoes: {
    mapa: true,
  },
  layout: BUILTIN_SECTIONS.map((b) => ({ id: b.id, visivel: b.id !== "galeria" })),
  customSections: [],
  galeria: { titulo: "Galeria", subtitulo: "Por dentro da Theus", fotos: [] },
  pacotes: { titulo: "Pacotes", subtitulo: "Mais por menos", itens: [] },
  videos: {
    hero: "/video/hero.mp4",
    heroMobile: "/video/hero-mobile.mp4",
    maquina: "/video/maquina.mp4",
    navalha: "/video/navalha.mp4",
    ferramentas: "/video/ferramentas.mp4",
    cadeira: "/video/cadeira.mp4",
  },
};

/** Capa padrão de cada vídeo original (vídeo novo enviado pelo admin não tem capa). */
export function videoPoster(url: string) {
  return url.startsWith("/video/") ? url.replace(/\.mp4$/, "-poster.jpg") : undefined;
}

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
  const cfg = merge(DEFAULT_CONFIG, saved) as SiteConfig;
  return normalizeLayout(cfg);
}

const REMOVED_SECTIONS = ["secao-mxdgrv32"];

/** Garante que toda seção fixa e toda seção criada apareça uma vez na ordem. */
export function normalizeLayout(cfg: SiteConfig): SiteConfig {
  // A primeira tentativa de "Pacotes" foi feita como seção avulsa; agora existe a seção própria.
  cfg = { ...cfg, customSections: cfg.customSections.filter((c) => !REMOVED_SECTIONS.includes(c.id)) };
  const customIds = new Set(cfg.customSections.map((c) => c.id));
  const known = new Set([...BUILTIN_SECTIONS.map((b) => b.id), ...customIds]);
  const seen = new Set<string>();
  const layout: LayoutItem[] = [];
  for (const item of cfg.layout) {
    if (!item || typeof item.id !== "string" || !known.has(item.id) || seen.has(item.id)) continue;
    seen.add(item.id);
    layout.push({ id: item.id, visivel: item.visivel !== false });
  }
  BUILTIN_SECTIONS.forEach((b, i) => {
    if (seen.has(b.id)) return;
    // Seção fixa que ainda não estava salva: entra logo depois da seção que vem antes dela na ordem padrão.
    const prev = BUILTIN_SECTIONS.slice(0, i).reverse().find((p) => seen.has(p.id));
    const at = prev ? layout.findIndex((l) => l.id === prev.id) + 1 : 0;
    layout.splice(at, 0, { id: b.id, visivel: b.id !== "galeria" });
    seen.add(b.id);
  });
  for (const id of customIds) if (!seen.has(id)) layout.push({ id, visivel: true });
  const customSections = cfg.customSections.map((c) => ({
    id: String(c.id), titulo: c.titulo ?? "", subtitulo: c.subtitulo ?? "", texto: c.texto ?? "",
    fotos: Array.isArray(c.fotos) ? c.fotos.filter((f) => typeof f === "string") : [], botao: c.botao !== false,
  }));
  const avaliacoes = cfg.avaliacoes.filter((a) => a && (a.nome?.trim() || a.texto?.trim()));
  const pacotes = {
    ...cfg.pacotes,
    itens: (Array.isArray(cfg.pacotes.itens) ? cfg.pacotes.itens : []).map((raw) => {
      const p = raw as Partial<Pacote> & { inclui?: string };
      // Formato antigo: "inclui" era uma lista de texto, um item por linha.
      const itens: PacoteItem[] = Array.isArray(p.itens)
        ? p.itens.map((it) => ({ nome: String(it?.nome ?? ""), preco: String(it?.preco ?? ""), precoDe: String(it?.precoDe ?? "") }))
        : String(p.inclui ?? "").split("\n").map((l) => l.trim()).filter(Boolean).map((nome) => ({ nome, preco: "", precoDe: "" }));
      return {
        nome: String(p.nome ?? ""), base: String(p.base ?? ""), descricao: String(p.descricao ?? ""), itens,
        preco: String(p.preco ?? ""), precoDe: String(p.precoDe ?? ""), destaque: !!p.destaque, foto: String(p.foto ?? ""),
      };
    }),
  };
  const galeria = { ...cfg.galeria, fotos: Array.isArray(cfg.galeria.fotos) ? cfg.galeria.fotos.filter((f) => typeof f === "string") : [] };
  return { ...cfg, layout, customSections, galeria, avaliacoes, pacotes };
}

export function isVisible(cfg: SiteConfig, id: string) {
  const item = cfg.layout.find((l) => l.id === id);
  return item ? item.visivel : false;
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
