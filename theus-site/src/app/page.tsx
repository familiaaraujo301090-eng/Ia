import { Navbar } from "@/components/navbar";
import { Hero } from "@/components/hero";
import { Services } from "@/components/services";
import { CutsPreview } from "@/components/cuts-preview";
import { About } from "@/components/about";
import { ToolsBand } from "@/components/tools-band";
import { Testimonials } from "@/components/testimonials";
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
        <CutsPreview />
        <About />
        <ToolsBand />
        <Testimonials />
        <Location />
        <Cta />
      </main>
      <Footer />
    </>
  );
}
