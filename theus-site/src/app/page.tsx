import { Navbar } from "@/components/navbar";
import { Hero } from "@/components/hero";
import { Services } from "@/components/services";
import { OptionalSections } from "@/components/home-sections";
import { Location } from "@/components/location";
import { Cta } from "@/components/cta";
import { Footer } from "@/components/footer";

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Services />
        <OptionalSections part="a" />
        <OptionalSections part="b" />
        <Location />
        <Cta />
      </main>
      <Footer />
    </>
  );
}
