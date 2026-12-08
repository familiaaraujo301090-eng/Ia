import type { Metadata, Viewport } from "next";
import { Cinzel, Barlow, Barlow_Condensed, Permanent_Marker } from "next/font/google";
import "./globals.css";
import { WhatsAppFab } from "@/components/whatsapp-fab";
import { PromoFlash } from "@/components/promo-flash";
import { SiteDataProvider } from "@/components/config-provider";
import { getSiteData } from "@/lib/data";
import { bookLink, instagramUrl, parseHorario } from "@/lib/config";
import { SITE_URL } from "@/data/site";

const cinzel = Cinzel({ subsets: ["latin"], weight: ["600", "800"], variable: "--font-cinzel" });
const barlow = Barlow({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-barlow" });
const barlowCond = Barlow_Condensed({
  subsets: ["latin"], weight: ["500", "600", "700", "800"], style: ["normal", "italic"], variable: "--font-barlow-cond",
});
const marker = Permanent_Marker({ subsets: ["latin"], weight: "400", variable: "--font-marker" });

export const viewport: Viewport = { themeColor: "#050505" };

export async function generateMetadata(): Promise<Metadata> {
  const { config: cfg } = await getSiteData();
  const titulo = cfg.seo.titulo || "Barbearia em Buri SP | Theus Barbearia";
  const descricao = cfg.seo.descricao;
  const cidades = cfg.seo.cidades.split(",").map((c) => c.trim().toLowerCase()).filter(Boolean);
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: titulo, template: "%s | Theus Barbearia — Buri SP" },
    description: descricao,
    keywords: [
      "barbearia buri", "barbearia em buri", "barbearia buri sp", "barbeiro buri", "cabeleireiro buri", "cabeleireiro masculino buri",
      "corte de cabelo masculino buri", "degradê buri", "fade buri", "barba buri", "luzes masculino buri", "theus barbearia",
      ...cidades.map((c) => `barbearia ${c}`),
    ],
    authors: [{ name: "Theus Barbearia" }],
    robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
    alternates: { canonical: SITE_URL },
    verification: { google: "n-FmtKSpHLIHCw8WhaeVQufyVf9imP9WEJSTfZj7VTY" },
    other: { "geo.region": "BR-SP", "geo.placename": cfg.contato.cidade, "geo.position": "-23.8003457;-48.5993703", ICBM: "-23.8003457, -48.5993703" },
    openGraph: {
      title: titulo,
      description: descricao,
      locale: "pt_BR",
      type: "website",
      url: SITE_URL,
      siteName: "Theus Barbearia",
      images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "Theus Barbearia — Buri SP" }],
    },
    twitter: { card: "summary_large_image", title: titulo, description: descricao, images: ["/og.jpg"] },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const data = await getSiteData();
  const cfg = data.config;
  const c = cfg.contato;
  const DAYS: Record<string, string> = {
    segunda: "Monday", terça: "Tuesday", terca: "Tuesday", quarta: "Wednesday", quinta: "Thursday", sexta: "Friday", sábado: "Saturday", sabado: "Saturday", domingo: "Sunday",
  };
  const openingHoursSpecification = cfg.horarios
    .filter((h) => !h.fechado)
    .map((h) => {
      const t = parseHorario(h.horario);
      const day = DAYS[h.dia.trim().toLowerCase().split(/[\s-]/)[0]];
      return t && day ? { "@type": "OpeningHoursSpecification", dayOfWeek: day, opens: t[0], closes: t[1] } : null;
    })
    .filter(Boolean);
  const precos = cfg.servicos.map((s) => Number(String(s.preco).replace(",", "."))).filter((n) => n > 0);
  const cidades = cfg.seo.cidades.split(",").map((x) => x.trim()).filter(Boolean);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": ["BarberShop", "HairSalon"],
    "@id": `${SITE_URL}/#barbearia`,
    name: "Theus Barbearia",
    alternateName: ["Theus", "Barbearia do Theus", "Theu dos Cortes"],
    description: cfg.seo.descricao,
    slogan: cfg.textos.heroFrase,
    url: SITE_URL,
    telephone: `+${c.whatsapp.replace(/\D/g, "")}`,
    image: [`${SITE_URL}/og.jpg`, `${SITE_URL}/img/hero-foto.jpg`],
    logo: `${SITE_URL}/img/logo.png`,
    priceRange: precos.length ? `R$ ${Math.min(...precos)} - R$ ${Math.max(...precos)}` : "$$",
    currenciesAccepted: "BRL",
    paymentAccepted: c.pagamento.replace(/\s*·\s*/g, ", "),
    address: {
      "@type": "PostalAddress",
      streetAddress: c.rua,
      addressLocality: c.cidade,
      addressRegion: c.uf,
      postalCode: c.cep,
      addressCountry: "BR",
    },
    geo: { "@type": "GeoCoordinates", latitude: -23.8003457, longitude: -48.5993703 },
    hasMap: c.mapsUrl,
    openingHoursSpecification,
    areaServed: cidades.map((nome) => ({ "@type": "City", name: nome })),
    knowsAbout: ["Corte de cabelo masculino", "Degradê", "Fade", "Navalhado", "Freestyle", "Barba", "Barboterapia", "Luzes masculinas", "Pigmentação", "Cabelo cacheado"],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Serviços da Theus Barbearia",
      itemListElement: cfg.servicos.filter((s) => s.nome).map((s) => ({
        "@type": "Offer",
        price: String(s.preco).replace(",", "."),
        priceCurrency: "BRL",
        itemOffered: { "@type": "Service", name: s.nome, areaServed: c.cidade },
      })),
    },
    potentialAction: {
      "@type": "ReserveAction",
      target: { "@type": "EntryPoint", urlTemplate: bookLink(cfg), actionPlatform: ["http://schema.org/MobileWebPlatform", "http://schema.org/DesktopWebPlatform"] },
      result: { "@type": "Reservation", name: "Agendamento de horário" },
    },
    sameAs: [instagramUrl(cfg), c.mapsUrl],
  };

  return (
    <html lang="pt-BR" className={`${cinzel.variable} ${barlow.variable} ${barlowCond.variable} ${marker.variable}`}>
      <head>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body className="min-h-screen antialiased">
        <SiteDataProvider value={data}>
          {children}
          <WhatsAppFab />
          <PromoFlash />
        </SiteDataProvider>
      </body>
    </html>
  );
}
