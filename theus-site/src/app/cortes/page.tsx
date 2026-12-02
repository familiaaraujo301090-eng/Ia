import type { Metadata } from "next";
import { Suspense } from "react";
import { Navbar } from "@/components/navbar";
import { Gallery } from "@/components/gallery";
import { Footer } from "@/components/footer";
import { SITE_URL } from "@/data/site";

export const metadata: Metadata = {
  title: "Cortes de Cabelo em Buri SP — Fade, Social, Barba",
  description:
    "Conheça os estilos da Theus Barbearia em Buri SP: Fade, Corte Social, Navalhado, Barba e Luzes. Veja o catálogo e agende pelo WhatsApp.",
  alternates: { canonical: `${SITE_URL}/cortes` },
  openGraph: {
    title: "Cortes de Cabelo em Buri SP | Theus Barbearia",
    description: "Catálogo de cortes masculinos em Buri SP. Fade, Social, Barba e mais.",
    url: `${SITE_URL}/cortes`,
  },
};

export default function CortesPage() {
  return (
    <>
      <Navbar />
      <main>
        <Suspense>
          <Gallery />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
