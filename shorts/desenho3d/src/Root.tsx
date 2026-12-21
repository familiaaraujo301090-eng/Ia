import React from "react";
import { Composition } from "remotion";
import { PisaShort, PISA_FRAMES } from "./videos/pisa/Pisa";
import { BridgeShort, BRIDGE_FRAMES } from "./videos/bridge/Bridge";
import { DumontShort, DUMONT_FRAMES } from "./videos/dumont3d/Dumont";
import { EliasVirada, ELIAS_FRAMES } from "./videos/elias/Elias";
import { CartaShort, CARTA_FRAMES } from "./videos/carta3d/Carta";
import { CafeShort, CAFE_FRAMES } from "./videos/cafe3d/Cafe";
import { Historias } from "./videos/historias";
// Cada desenho novo: copie templates/pisa/ (2D) ou templates/dumont3d/ (3D) para src/videos/<nome>/, renomeie e registre aqui.
export const Root: React.FC = () => (
  <>
    <Composition id="PisaShort" component={PisaShort} durationInFrames={PISA_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Dumont3D" component={DumontShort} durationInFrames={DUMONT_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="BridgeShort" component={BridgeShort} durationInFrames={BRIDGE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Carta3D" component={CartaShort} durationInFrames={CARTA_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Carta3D720" component={CartaShort} durationInFrames={CARTA_FRAMES} fps={30} width={720} height={1280} />
    <Composition id="Cafe3D" component={CafeShort} durationInFrames={CAFE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="Cafe3D720" component={CafeShort} durationInFrames={CAFE_FRAMES} fps={30} width={720} height={1280} />
    <Historias />
    <Composition id="EliasVirada" component={EliasVirada} durationInFrames={ELIAS_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
