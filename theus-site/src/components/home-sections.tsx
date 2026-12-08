"use client";

import { useConfig } from "./config-provider";
import { Services } from "./services";
import { CutsPreview } from "./cuts-preview";
import { Packages } from "./packages";
import { About } from "./about";
import { GallerySection } from "./gallery-section";
import { ToolsBand } from "./tools-band";
import { Testimonials } from "./testimonials";
import { Location } from "./location";
import { Cta } from "./cta";
import { Faq } from "./faq";
import { CustomSection } from "./custom-section";

const BUILTIN: Record<string, () => React.ReactNode> = {
  servicos: () => <Services />,
  ultimosCortes: () => <CutsPreview />,
  pacotes: () => <Packages />,
  sobre: () => <About />,
  galeria: () => <GallerySection />,
  faixa: () => <ToolsBand />,
  avaliacoes: () => <Testimonials />,
  faq: () => <Faq />,
  local: () => <Location />,
  cta: () => <Cta />,
};

/** Monta as seções da página na ordem e visibilidade escolhidas no admin. */
export function HomeSections() {
  const cfg = useConfig();
  return (
    <>
      {cfg.layout.filter((l) => l.visivel).map((l) => {
        if (BUILTIN[l.id]) return <div key={l.id}>{BUILTIN[l.id]()}</div>;
        const custom = cfg.customSections.find((c) => c.id === l.id);
        return custom ? <CustomSection key={l.id} section={custom} /> : null;
      })}
    </>
  );
}
