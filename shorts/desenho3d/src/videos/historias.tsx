// Histórias 3D novas (base comum): cada uma vira duas composições, cheia (1080x1920) e 720 (render rápido).
import React from "react";
import { Composition } from "remotion";
import { fazerShort } from "./comum/Short";
import { Historia } from "./comum/base";
import { LIGACAO } from "./ligacao/scene";
import { GUARDACHUVA } from "./guardachuva/scene";
import { PRATO } from "./prato/scene";
import { MOTORISTA } from "./motorista/scene";

const LISTA: [string, Historia][] = [
  ["Ligacao3D", LIGACAO],
  ["GuardaChuva3D", GUARDACHUVA],
  ["Prato3D", PRATO],
  ["Motorista3D", MOTORISTA],
];
export const Historias: React.FC = () => (
  <>
    {LISTA.map(([id, h]) => {
      const C = fazerShort(h);
      return (
        <React.Fragment key={id}>
          <Composition id={id} component={C} durationInFrames={h.TOTAL} fps={30} width={1080} height={1920} />
          <Composition id={id + "720"} component={C} durationInFrames={h.TOTAL} fps={30} width={720} height={1280} />
        </React.Fragment>
      );
    })}
  </>
);
