// Virada do personagem: Mestre Elias de frente, de lado e de costas.
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { BlendFunction, BloomEffect, EffectComposer, EffectPass, RenderPass, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { InkPass, noInkFallback, NOINK } from "../pisa/ink";
import { GradeEffect, GRADES, GRADE_STRENGTH } from "../pisa/grade";
import { toon } from "../dumont3d/chars";
import { novoElias } from "./personagem";

export const ELIAS_FRAMES = 90;

class Vitrine {
  root = new THREE.Group();
  bonecos: ReturnType<typeof novoElias>[] = [];
  constructor() {
    const R = this.root;
    const ceu = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 16), new THREE.MeshBasicMaterial({ color: "#7fb1e6", side: THREE.BackSide }));
    ceu.layers.set(NOINK); R.add(ceu);
    const chao = new THREE.Mesh(new THREE.CircleGeometry(30, 48).rotateX(-Math.PI / 2), toon("#cdbb98"));
    chao.receiveShadow = true; R.add(chao);
    const hemi = new THREE.HemisphereLight("#dcecff", "#b49a78", 0.75);
    const sol = new THREE.DirectionalLight("#fff3e0", 1.7);
    sol.position.set(4, 8, 6); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048);
    sol.shadow.bias = -0.0003; sol.shadow.normalBias = 0.02;
    R.add(hemi, sol, sol.target);
    // frente, lado, costas
    [[-0.78, 0], [0, -Math.PI / 2], [0.78, Math.PI]].forEach(([x, ry]) => {
      const e = novoElias();
      e.c.root.position.set(x, 0, 0); e.c.root.rotation.y = ry;
      e.c.root.traverse((o) => { if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).castShadow = true; });
      R.add(e.c.root); this.bonecos.push(e);
    });
  }
  update(f: number) {
    const t = f / 30;
    this.bonecos.forEach((e, i) => {
      e.c.pose({ t: t + i, face: "smile", fwdR: 0.7, elbowR: 0.9, blink: (t + i * 0.7) % 2.6 < 0.1 ? 1 : 0 });
      e.l.userData.chama.scale.y = 1 + Math.sin(t * 17 + i) * 0.12;
    });
  }
}

const Inner: React.FC = () => {
  const f = useCurrentFrame();
  const { camera, scene, gl, size } = useThree();
  const world = useMemo(() => new Vitrine(), []);
  const fx = useMemo(() => ({
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    bloom: new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.5, luminanceThreshold: 1.0, mipmapBlur: true }),
    grade: new GradeEffect(GRADES.day, GRADE_STRENGTH.day),
  }), [camera, scene]);
  const composer = useMemo(() => {
    const c = new EffectComposer(gl, { multisampling: 4, frameBufferType: THREE.HalfFloatType });
    c.addPass(new RenderPass(scene, camera)); c.addPass(fx.ink);
    c.addPass(new EffectPass(camera, fx.bloom, fx.tone, fx.grade));
    return c;
  }, [gl, scene, camera, fx]);
  useEffect(() => { composer.setSize(size.width, size.height); }, [composer, size]);
  useFrame((_, dt) => composer.render(dt), 1);
  const cam = camera as THREE.PerspectiveCamera;
  cam.position.set(0, 1.1, 6.6); cam.lookAt(0, 0.8, 0); cam.fov = 38; cam.updateProjectionMatrix();
  world.update(f);
  noInkFallback(world.root);
  return <primitive object={world.root} dispose={null} />;
};

export const EliasVirada: React.FC = () => (
  <AbsoluteFill style={{ background: "#7fb1e6" }}>
    <ThreeCanvas width={1080} height={1920} shadows gl={{ alpha: false, antialias: false, stencil: false }} camera={{ fov: 34, near: 0.1, far: 800 }}>
      <Inner />
    </ThreeCanvas>
  </AbsoluteFill>
);
