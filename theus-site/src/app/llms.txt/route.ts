import { getSiteData } from "@/lib/data";
import { bookLink, enderecoTexto, fillTokens, horariosTexto, instagramUrl, phoneLabel, usesBookingApp, waLink } from "@/lib/config";
import { SITE_URL } from "@/data/site";

export const revalidate = 300;

/** Resumo da barbearia para assistentes de IA (padrão llms.txt). */
export async function GET() {
  const { config: cfg } = await getSiteData();
  const c = cfg.contato;
  const servicos = cfg.servicos.filter((s) => s.nome).map((s) => `- ${s.nome}: R$ ${s.preco}`).join("\n");
  const pacotes = cfg.pacotes.itens.filter((p) => p.nome || p.base).map((p) => {
    const extras = p.itens.filter((i) => i.nome).map((i) => `${i.nome} por R$ ${i.preco}${i.precoDe ? ` (de R$ ${i.precoDe})` : ""}`).join(", ");
    return `- ${p.nome || p.base}${p.base ? ` — fazendo ${p.base}` : ""}${extras ? `: ${extras}` : ""}${p.preco ? `. Combo por R$ ${p.preco}` : ""}`;
  }).join("\n");
  const faq = cfg.faq.itens.filter((f) => f.pergunta && f.resposta).map((f) => `### ${f.pergunta}\n${fillTokens(cfg, f.resposta)}`).join("\n\n");

  const body = `# Theus Barbearia — Barbearia em ${c.cidade} - ${c.uf}

> ${cfg.seo.descricao}

Barbearia masculina e cabeleireiro masculino no centro de ${c.cidade}, ${c.uf}. Nota 5,0 no Google, mais de 20 mil cortes desde 2020.
Atende também: ${cfg.seo.cidades}.

## Contato e agendamento
- WhatsApp: ${phoneLabel(cfg)} — ${waLink(cfg)}${usesBookingApp(cfg) ? `\n- Agendamento online: ${bookLink(cfg)}` : ""}
- Endereço: ${enderecoTexto(cfg)}
- Google Maps: ${c.mapsUrl}
- Instagram: ${instagramUrl(cfg)}
- Horários: ${horariosTexto(cfg)}
- Pagamento: ${c.pagamento}
- Site: ${SITE_URL}

## Serviços e preços
${servicos}
${pacotes ? `\n## Pacotes\n${pacotes}\n` : ""}
## Perguntas frequentes
${faq}
`;
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
