import type { Metadata, Viewport } from "next";
import { Cinzel, Barlow, Barlow_Condensed, Permanent_Marker } from "next/font/google";
import "./globals.css";
import { WhatsAppFab } from "@/components/whatsapp-fab";
import { PromoFlash } from "@/components/promo-flash";
import { ADDRESS, INSTAGRAM_URL, MAPS_URL, PHONE, SITE_URL } from "@/data/site";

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

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "BarberShop",
  name: "Theus Barbearia",
  description: "Barbearia masculina especializada em fade, corte social, navalhado, barba e luzes no centro de Buri, SP. Nota 5 estrelas no Google.",
  url: SITE_URL,
  telephone: `+${PHONE}`,
  image: `${SITE_URL}/og.jpg`,
  logo: `${SITE_URL}/img/logo.png`,
  priceRange: "$$",
  currenciesAccepted: "BRL",
  paymentAccepted: "Dinheiro, Cartão de crédito, Débito, Pix",
  address: {
    "@type": "PostalAddress",
    streetAddress: ADDRESS.street,
    addressLocality: ADDRESS.city,
    addressRegion: ADDRESS.state,
    postalCode: ADDRESS.cep,
    addressCountry: "BR",
  },
  geo: { "@type": "GeoCoordinates", latitude: -23.8003457, longitude: -48.5993703 },
  openingHoursSpecification: [{
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
    opens: "09:00",
    closes: "20:00",
  }],
  sameAs: [INSTAGRAM_URL, MAPS_URL],
  hasMap: MAPS_URL,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${cinzel.variable} ${barlow.variable} ${barlowCond.variable} ${marker.variable}`}>
      <head>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body className="min-h-screen antialiased">
        {children}
        <WhatsAppFab />
        <PromoFlash />
      </body>
    </html>
  );
}
