import type { Metadata, Viewport } from "next";
import { Cinzel, Barlow, Barlow_Condensed, Permanent_Marker } from "next/font/google";
import "./globals.css";
import { WhatsAppFab } from "@/components/whatsapp-fab";
import { PromoFlash } from "@/components/promo-flash";
import { SiteDataProvider } from "@/components/config-provider";
import { getSiteData } from "@/lib/data";
import { instagramUrl } from "@/lib/config";
import { SITE_URL } from "@/data/site";

const cinzel = Cinzel({ subsets: ["latin"], weight: ["600", "800"], variable: "--font-cinzel" });
const barlow = Barlow({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-barlow" });
const barlowCond = Barlow_Condensed({
  subsets: ["latin"], weight: ["500", "600", "700", "800"], style: ["normal", "italic"], variable: "--font-barlow-cond",
});
const marker = Permanent_Marker({ subsets: ["latin"], weight: "400", variable: "--font-marker" });

export const viewport: Viewport = { themeColor: "#050505" };

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Barbearia em Buri SP | Theus Barbearia — Fade, Corte e Barba",
    template: "%s | Theus Barbearia — Buri SP",
  },
  description:
    "Barbearia masculina no centro de Buri, SP. Especialistas em fade, corte social, navalhado, barba e luzes. Nota 5 estrelas no Google. Agende pelo WhatsApp agora.",
  keywords: [
    "barbearia buri sp", "barbearia buri", "barbeiro buri sp", "corte de cabelo buri", "fade buri sp",
    "barba buri sp", "theus barbearia", "barbearia centro buri", "corte masculino buri",
  ],
  authors: [{ name: "Theus Barbearia" }],
  robots: { index: true, follow: true },
  alternates: { canonical: SITE_URL },
  verification: { google: "n-FmtKSpHLIHCw8WhaeVQufyVf9imP9WEJSTfZj7VTY" },
  openGraph: {
    title: "Barbearia em Buri SP | Theus Barbearia",
    description: "Fade, navalhado, barba e luzes no centro de Buri, SP. Nota 5 estrelas no Google. Agende pelo WhatsApp.",
    locale: "pt_BR",
    type: "website",
    url: SITE_URL,
    siteName: "Theus Barbearia",
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: "Theus Barbearia — Buri SP" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Barbearia em Buri SP | Theus Barbearia",
    description: "Fade, navalhado, barba e luzes no centro de Buri, SP. Nota 5 estrelas.",
    images: ["/og.jpg"],
  },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const data = await getSiteData();
  const cfg = data.config;
  const c = cfg.contato;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BarberShop",
    name: "Theus Barbearia",
    description: cfg.textos.rodapeTexto,
    url: SITE_URL,
    telephone: `+${c.whatsapp.replace(/\D/g, "")}`,
    image: `${SITE_URL}/og.jpg`,
    logo: `${SITE_URL}/img/logo.png`,
    priceRange: "$$",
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
    sameAs: [instagramUrl(cfg), c.mapsUrl],
    hasMap: c.mapsUrl,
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
