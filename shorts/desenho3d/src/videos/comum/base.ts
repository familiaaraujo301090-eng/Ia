// Base comum das histórias 3D do canal Lamparina (skill desenho-animado, modo 3D).
// Dois lugares num mundo só: a CASA na origem e a RUA em x + PX. Cada história monta seus planos em cima disto.
import * as THREE from "three";
import { Char, toon, Look } from "../dumont3d/chars";
import { NOINK } from "../pisa/ink";

export const FPS = 30;
export const PX = 1000;
export type Light = "day" | "golden" | "storm" | "night";
export type Shot = { id: number; a: number; b: number; light: Light };

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const sm = (x: number) => { const u = clamp01(x); return u * u * u * (u * (6 * u - 15) + 10); };
export const eo = (x: number) => 1 - (1 - clamp01(x)) ** 3;
export const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

// ------------------------------------------------------------------ texturas
export const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, rep?: [number, number]) => {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  draw(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); }
  return t;
};
export const gradMap = (toon("#fff") as THREE.MeshToonMaterial).gradientMap;
export const toonTex = (map: THREE.Texture) => new THREE.MeshToonMaterial({ map, gradientMap: gradMap });
export const unlit = (map: THREE.Texture) => new THREE.MeshBasicMaterial({ map, toneMapped: false });
export const mesh = (g: THREE.BufferGeometry, m: THREE.Material, pos: THREE.Vector3, opts: { cast?: boolean; recv?: boolean; noink?: boolean } = {}) => {
  const x = new THREE.Mesh(g, m);
  x.position.copy(pos);
  x.castShadow = opts.cast ?? false; x.receiveShadow = opts.recv ?? true;
  if (opts.noink) x.layers.set(NOINK);
  return x;
};
export const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
export const glow = (r: number, g: number, b: number) => new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b) });

export const madeiraTex = canvasTex(512, 512, (g) => {
  g.fillStyle = "#8a5a36"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 64) { g.fillStyle = y % 128 ? "#7d5030" : "#93623c"; g.fillRect(0, y, 512, 60); g.fillStyle = "rgba(20,10,5,.55)"; g.fillRect(0, y + 60, 512, 4); }
  g.strokeStyle = "rgba(60,30,15,.25)"; g.lineWidth = 2;
  for (let i = 0; i < 60; i++) { const y = (i * 37) % 512; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(170, y + 6, 340, y - 6, 512, y); g.stroke(); }
}, [6, 6]);
export const paredeTex = (base = "#5b6f8f") => canvasTex(512, 512, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 64) { g.fillStyle = "rgba(255,255,255,.06)"; g.fillRect(x, 0, 26, 512); }
}, [4, 2]);
export const fachadaTex = (base: string, luz: string, sem: number) => canvasTex(256, 512, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 256, 512);
  let s = sem;
  for (let y = 30; y < 480; y += 70) for (let x = 24; x < 240; x += 70) {
    s = (s * 9301 + 49297) % 233280;
    g.fillStyle = s / 233280 < 0.4 ? luz : "#2a3448"; g.fillRect(x, y, 40, 48);
    g.fillStyle = "rgba(0,0,0,.35)"; g.fillRect(x, y + 48, 40, 5);
  }
});
/** papel/tela com texto (cartas, bilhetes, telas de celular) */
export const textoTex = (w: number, h: number, fundo: string, linhas: { txt: string; y: number; font: string; cor: string }[]) => canvasTex(w, h, (g) => {
  g.fillStyle = fundo; g.fillRect(0, 0, w, h);
  g.textAlign = "center";
  for (const l of linhas) { g.fillStyle = l.cor; g.font = l.font; g.fillText(l.txt, w / 2, l.y); }
});

// ------------------------------------------------------------------ objetos
export const pontoOnibus = () => {
  const g = new THREE.Group(), az = toon("#2f6ab0"), cinza = toon("#8a8f98");
  for (const x of [-1.3, 1.3]) g.add(mesh(box(0.1, 2.6, 0.1), cinza, V(x, 1.3, 0), { cast: true }));
  g.add(mesh(box(3.0, 0.12, 1.3), az, V(0, 2.6, 0.3), { cast: true }));
  g.add(mesh(box(2.8, 1.8, 0.05), new THREE.MeshToonMaterial({ color: "#a8d4f0", transparent: true, opacity: 0.45, gradientMap: gradMap }), V(0, 1.4, -0.3)));
  g.add(mesh(box(2.2, 0.12, 0.5), toon("#7a5a3a"), V(0, 0.55, 0), { cast: true }));
  return g;
};
/** ônibus amarelo (10 m em x, frente em +x), janelas abertas com vidro, motorista opcional na frente-esquerda (lado -z) */
export const onibus = () => {
  const g = new THREE.Group(), am = toon("#e2a72a"), escuro = toon("#2a2a30");
  g.add(mesh(box(10, 1.0, 2.5), am, V(0, 0.95, 0), { cast: true }));
  g.add(mesh(box(10, 0.5, 2.5), am, V(0, 2.85, 0), { cast: true }));
  g.add(mesh(box(10, 0.35, 2.5), toon("#c8402a"), V(0, 1.27, 0.0)));
  for (let x = -5; x <= 5.01; x += 1.66) for (const z of [-1.2, 1.2]) g.add(mesh(box(0.16, 1.2, 0.1), am, V(x, 2.0, z), { cast: true }));
  for (const z of [-1.0, 1.0]) g.add(mesh(box(0.1, 1.2, 0.5), am, V(5.0, 2.0, z), { cast: true }));
  g.add(mesh(box(0.1, 1.2, 0.3), am, V(-5.0, 2.0, 0), { cast: true }));
  const vidro = new THREE.MeshToonMaterial({ color: "#bfe2f5", transparent: true, opacity: 0.22, gradientMap: gradMap, depthWrite: false });
  for (const z of [-1.24, 1.24]) g.add(mesh(box(9.9, 1.15, 0.02), vidro, V(0, 2.0, z), { noink: true }));
  g.add(mesh(box(0.02, 1.15, 2.4), vidro, V(5.05, 2.0, 0), { noink: true }));
  for (const x of [-3.4, 3.2]) for (const z of [-1.2, 1.2]) { const r = mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.35, 18), escuro, V(x, 0.5, z), { cast: true }); r.rotation.x = Math.PI / 2; g.add(r); }
  for (const z of [-0.8, 0.8]) g.add(mesh(new THREE.SphereGeometry(0.15, 12, 8), glow(2.2, 2.0, 1.6), V(5.02, 0.9, z), { noink: true }));
  for (let x = -4; x <= 3; x += 1.66) g.add(mesh(box(0.6, 0.12, 0.9), toon("#3a5a8a"), V(x, 1.5, -0.6)));
  // volante e painel do motorista
  g.add(mesh(box(0.4, 0.3, 2.3), toon("#3a3a42"), V(4.8, 1.55, 0)));
  const vol = mesh(new THREE.TorusGeometry(0.2, 0.03, 8, 24), escuro, V(4.4, 1.62, -0.6)); vol.rotation.y = Math.PI / 2; vol.rotation.x = 0.9; g.add(vol);
  // retrovisor
  g.add(mesh(box(0.08, 0.35, 0.22), escuro, V(5.2, 2.3, -1.45)));
  return g;
};
export const carro = (cor = "#16161b") => {
  const g = new THREE.Group(), p = toon(cor), v = toon("#3a4a60");
  g.add(mesh(box(4.2, 0.7, 1.8), p, V(0, 0.75, 0), { cast: true }));
  g.add(mesh(box(2.4, 0.65, 1.7), p, V(-0.2, 1.4, 0), { cast: true }));
  g.add(mesh(box(2.2, 0.5, 1.72), v, V(-0.2, 1.4, 0)));
  for (const [x, z] of [[-1.4, 0.9], [1.4, 0.9], [-1.4, -0.9], [1.4, -0.9]]) { const r = mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.3, 18), toon("#101012"), V(x, 0.4, z), { cast: true }); r.rotation.x = Math.PI / 2; g.add(r); }
  for (const z of [-0.6, 0.6]) g.add(mesh(new THREE.SphereGeometry(0.14, 12, 8), glow(2.2, 2.0, 1.6), V(2.12, 0.85, z), { noink: true }));
  return g;
};
export const celular = (tela: THREE.Texture) => {
  const g = new THREE.Group();
  g.add(mesh(box(0.2, 0.02, 0.38), toon("#141418"), V(0, 0, 0)));
  const t = mesh(new THREE.PlaneGeometry(0.17, 0.33), unlit(tela), V(0, 0.012, 0), { noink: true }); t.rotation.x = -Math.PI / 2; g.add(t);
  g.userData.tela = t;
  return g;
};
export const cama = (cor = "#a84a4a") => {
  const g = new THREE.Group();
  g.add(mesh(box(1.6, 0.35, 2.2), toon("#6a4228"), V(0, 0.25, 0), { cast: true }));
  g.add(mesh(box(1.5, 0.2, 2.1), toon("#f2ede2"), V(0, 0.5, 0), { cast: true }));
  g.add(mesh(box(1.52, 0.1, 1.4), toon(cor), V(0, 0.62, 0.35), { cast: true }));
  g.add(mesh(box(0.6, 0.14, 0.35), toon("#ffffff"), V(-0.35, 0.66, -0.8), { cast: true }));
  g.add(mesh(box(0.6, 0.14, 0.35), toon("#ffffff"), V(0.35, 0.66, -0.8), { cast: true }));
  g.add(mesh(box(1.7, 1.0, 0.1), toon("#6a4228"), V(0, 0.6, -1.12), { cast: true }));
  return g;
};
export const mesaJantar = () => {
  const g = new THREE.Group(), m = toon("#8a5a32");
  g.add(mesh(box(2.2, 0.08, 1.1), m, V(0, 0.8, 0), { cast: true }));
  g.add(mesh(box(2.24, 0.02, 1.14), toon("#e9e1cf"), V(0, 0.85, 0)));
  for (const [x, z] of [[-1, -0.45], [1, -0.45], [-1, 0.45], [1, 0.45]]) g.add(mesh(box(0.08, 0.8, 0.08), m, V(x, 0.4, z), { cast: true }));
  return g;
};
export const prato = (comida = false) => {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.17, 0.12, 0.03, 28), toon("#f6f2ea"), V(0, 0.015, 0), { cast: true }));
  if (comida) {
    g.add(mesh(new THREE.SphereGeometry(0.08, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), toon("#f1e6c8"), V(-0.04, 0.03, 0)));
    g.add(mesh(new THREE.SphereGeometry(0.06, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), toon("#6a3a1e"), V(0.06, 0.03, 0.03)));
    g.add(mesh(new THREE.SphereGeometry(0.04, 10, 8), toon("#3f8a3a"), V(0.04, 0.04, -0.07)));
  }
  return g;
};
export const cadeira = (cor = "#7a4a2a") => {
  const g = new THREE.Group(), m = toon(cor);
  g.add(mesh(box(0.5, 0.06, 0.5), m, V(0, 0.5, 0), { cast: true }));
  g.add(mesh(box(0.5, 0.6, 0.06), m, V(0, 0.82, -0.22), { cast: true }));
  for (const [x, z] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) g.add(mesh(box(0.05, 0.5, 0.05), m, V(x, 0.25, z), { cast: true }));
  return g;
};
/** guarda-chuva: aberto (s=1) ou fechado (s=0); cabo pra baixo, origem na mão */
export const guardaChuva = (cor = "#c8323f") => {
  const g = new THREE.Group();
  const cabo = mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.85, 8), toon("#2a2430"), V(0, 0.42, 0)); g.add(cabo);
  const gancho = mesh(new THREE.TorusGeometry(0.05, 0.015, 8, 16, Math.PI), toon("#5a3a24"), V(0.05, 0, 0)); gancho.rotation.z = Math.PI; g.add(gancho);
  const copa = mesh(new THREE.ConeGeometry(0.7, 0.32, 16, 1, true), new THREE.MeshToonMaterial({ color: cor, gradientMap: gradMap, side: THREE.DoubleSide }), V(0, 0.95, 0), { cast: true });
  g.add(copa);
  const fechado = mesh(new THREE.ConeGeometry(0.07, 0.7, 12), toon(cor), V(0, 0.55, 0), { cast: true }); g.add(fechado);
  g.userData.abrir = (s: number) => { copa.visible = s > 0.05; copa.scale.set(Math.max(0.05, s), 1, Math.max(0.05, s)); fechado.visible = s <= 0.05; };
  (g.userData.abrir as (s: number) => void)(0);
  return g;
};
/** cachorro caramelo simples (de frente pra +z) */
export const cachorro = (cor = "#c98a4a") => {
  const g = new THREE.Group(), c = toon(cor), esc = toon("#3a2418");
  const corpo = mesh(new THREE.CapsuleGeometry(0.16, 0.35, 6, 12), c, V(0, 0.38, 0), { cast: true }); corpo.rotation.x = Math.PI / 2; g.add(corpo);
  const cab = new THREE.Group(); cab.position.set(0, 0.6, 0.3); g.add(cab);
  cab.add(mesh(new THREE.SphereGeometry(0.16, 20, 14), c, V(0, 0, 0), { cast: true }));
  cab.add(mesh(new THREE.SphereGeometry(0.08, 14, 10), toon("#e8c08a"), V(0, -0.04, 0.13)));
  cab.add(mesh(new THREE.SphereGeometry(0.035, 10, 8), esc, V(0, -0.01, 0.21)));
  for (const s of [-1, 1]) {
    cab.add(mesh(new THREE.SphereGeometry(0.025, 10, 8), esc, V(0.07 * s, 0.05, 0.13)));
    const o = mesh(new THREE.SphereGeometry(0.07, 12, 8), toon("#8a5a2a"), V(0.13 * s, 0.06, -0.02)); o.scale.set(0.5, 1.3, 0.8); o.rotation.z = 0.4 * s; cab.add(o);
  }
  cab.add(mesh(new THREE.TorusGeometry(0.12, 0.02, 8, 20), toon("#c8323f"), V(0, -0.13, -0.02))).rotation.x = Math.PI / 2;
  const patas: THREE.Mesh[] = [];
  for (const [x, z] of [[-0.09, 0.2], [0.09, 0.2], [-0.09, -0.2], [0.09, -0.2]]) { const p = mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.28, 8), c, V(x, 0.14, z), { cast: true }); patas.push(p); g.add(p); }
  const rabo = mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.25, 8), c, V(0, 0.5, -0.32)); rabo.rotation.x = -0.7; g.add(rabo);
  g.userData.anima = (t: number, anda: boolean, abana: boolean) => {
    patas.forEach((p, i) => { p.rotation.x = anda ? Math.sin(t * 12 + (i % 2 ? Math.PI : 0) + (i > 1 ? Math.PI : 0)) * 0.5 : 0; });
    rabo.rotation.z = abana ? Math.sin(t * 18) * 0.6 : 0;
    cab.rotation.z = Math.sin(t * 1.3) * 0.08;
  };
  return g;
};

// ------------------------------------------------------------------ céu e luz
const SKY: Record<Light, [string, string]> = { day: ["#2f73cf", "#ffd3a0"], golden: ["#1f2650", "#6a5f8a"], storm: ["#4a525e", "#8a929c"], night: ["#0c1230", "#2a3460"] };
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() } },
  vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);} ",
  fragmentShader: "uniform vec3 top; uniform vec3 hor; varying vec3 vP; void main(){ float u = clamp(vP.y*1.6,0.0,1.0); gl_FragColor = vec4(mix(hor, top, pow(u,0.7)),1.0);} ",
});

export class Palco {
  root = new THREE.Group();
  sky: THREE.Mesh;
  hemi = new THREE.HemisphereLight("#dcecff", "#b49a78", 1.0);
  sun = new THREE.DirectionalLight("#fff3e0", 2.6);
  abajur = new THREE.PointLight("#ffb35a", 0, 9, 1.6);
  fog = new THREE.Fog("#bcd6f0", 40, 260);
  constructor() {
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(700, 32, 16), skyMat);
    this.sky.layers.set(NOINK); this.sky.frustumCulled = false;
    this.root.add(this.sky, this.hemi, this.sun, this.sun.target, this.abajur);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.bias = -0.0003; this.sun.shadow.normalBias = 0.02;
  }
  /** acende a luz do plano; abajur = luz quente da casa */
  luz(light: Light, cam: THREE.PerspectiveCamera, scene: THREE.Scene, focus: THREE.Vector3, abajur = light === "golden" || light === "night") {
    const [top, hor] = SKY[light];
    (skyMat.uniforms.top.value as THREE.Color).set(top); (skyMat.uniforms.hor.value as THREE.Color).set(hor);
    this.sky.position.copy(cam.position);
    const noite = light === "golden" || light === "night";
    const st = light === "storm";
    this.hemi.color.set(noite ? (light === "night" ? "#7f90d0" : "#9fb0e0") : st ? "#b8c2d0" : "#dcecff");
    this.hemi.groundColor.set(noite ? "#4a3a5a" : st ? "#6a6a70" : "#b49a78");
    this.hemi.intensity = light === "night" ? 0.42 : noite ? 0.55 : st ? 1.1 : 1.05;
    this.sun.color.set(noite ? "#9ab0ff" : st ? "#c8d2e0" : "#ffd9a8"); this.sun.intensity = light === "night" ? 0.35 : noite ? 0.5 : st ? 0.8 : 2.3;
    this.abajur.intensity = abajur ? (light === "night" ? 6 : 9) : 0;
    const sunDir = noite ? V(-0.5, 0.6, 0.4).normalize() : V(0.45, 0.6, 0.55).normalize();
    this.sun.position.copy(focus).addScaledVector(sunDir, 120); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera; sc.left = -16; sc.right = 16; sc.top = 16; sc.bottom = -16; sc.near = 20; sc.far = 260; sc.updateProjectionMatrix();
    this.fog.color.set(hor); this.fog.near = st ? 25 : 50; this.fog.far = st ? 140 : 300;
    scene.fog = this.fog; scene.background = null;
  }
}

// ------------------------------------------------------------------ cenários
export type CasaOpts = { parede?: string; abajur?: boolean; sofa?: boolean; escrivaninha?: boolean };
/** sala/quarto na origem: piso, parede do fundo com janela (x 1.2..3.2) e porta em x -3.4, teto, parede esquerda */
export const montarCasa = (R: THREE.Group, o: CasaOpts = {}) => {
  R.add(mesh(new THREE.PlaneGeometry(14, 14).rotateX(-Math.PI / 2), toonTex(madeiraTex), V(0, 0, 0)));
  const parede = toonTex(paredeTex(o.parede));
  // parede do fundo com vão de porta (x -3.95..-2.85, até 2.2 m) e vão de janela (x 1.2..3.2, y 1.1..2.7)
  R.add(mesh(box(14, 1.6, 0.2), parede, V(0, 3.5, -5)));
  R.add(mesh(box(3.05, 2.7, 0.2), parede, V(-5.475, 1.35, -5)));
  R.add(mesh(box(4.05, 2.7, 0.2), parede, V(-0.825, 1.35, -5)));
  R.add(mesh(box(1.1, 0.5, 0.2), parede, V(-3.4, 2.45, -5)));
  R.add(mesh(box(2.0, 1.1, 0.2), parede, V(2.2, 0.55, -5)));
  R.add(mesh(box(3.8, 2.7, 0.2), parede, V(5.1, 1.35, -5)));
  for (const x of [1.2, 3.2]) R.add(mesh(box(0.12, 1.7, 0.3), toon("#2a2430"), V(x, 1.9, -5)));
  for (const y of [1.1, 2.7]) R.add(mesh(box(2.1, 0.12, 0.3), toon("#2a2430"), V(2.2, y, -5)));
  R.add(mesh(box(0.06, 1.6, 0.25), toon("#2a2430"), V(2.2, 1.9, -5)));
  for (let i = 0; i < 4; i++) R.add(mesh(box(2.2, 3 + (i % 2), 1), toonTex(fachadaTex(["#c98a5a", "#8aa0c0", "#d4b070", "#a87a90"][i], "#ffd27a", i + 3)), V(0.2 + i * 2.4, 1.6, -13), { noink: true }));
  R.add(mesh(box(14, 0.2, 14), toon("#3b3330"), V(0, 4.3, 0)));
  R.add(mesh(box(0.2, 4.3, 14), parede, V(-6, 2.15, 0)));
  R.add(mesh(box(1.4, 0.12, 0.3), toon("#2a2430"), V(-3.4, 2.26, -4.9)));
  R.add(mesh(box(0.9, 0.65, 0.05), toon("#c9a24a"), V(-1.0, 2.6, -4.88)));
  R.add(mesh(box(0.75, 0.5, 0.03), toon("#6a9ac0"), V(-1.0, 2.6, -4.85)));
  if (o.sofa !== false) {
    R.add(mesh(box(2.4, 0.5, 0.9), toon("#3f5f7a"), V(-3.6, 0.45, -1.2), { cast: true }));
    R.add(mesh(box(2.4, 0.8, 0.25), toon("#3f5f7a"), V(-3.6, 0.95, -1.6), { cast: true }));
  }
  if (o.escrivaninha) {
    const m = toon("#9a6a3e");
    R.add(mesh(box(2.0, 0.08, 1.0), m, V(0.4, 0.8, -2.2), { cast: true }));
    for (const [x, z] of [[-0.5, -2.6], [1.3, -2.6], [-0.5, -1.8], [1.3, -1.8]]) R.add(mesh(box(0.08, 0.8, 0.08), m, V(x, 0.4, z), { cast: true }));
  }
  // abajur de pé ao lado (luz quente)
  R.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.4, 8), toon("#2a2430"), V(1.15, 0.7, -2.5)));
  R.add(mesh(new THREE.ConeGeometry(0.22, 0.25, 20, 1, true), toon("#e8c27a"), V(1.15, 1.42, -2.5)));
};
/** porta (grupo, dobradiça na esquerda) na parede do fundo em x -3.4 */
export const porta = () => {
  const g = new THREE.Group(), folha = new THREE.Group();
  folha.add(mesh(box(1.1, 2.2, 0.12), toon("#6a4228"), V(0.55, 1.1, 0), { cast: true }));
  folha.add(mesh(new THREE.SphereGeometry(0.06, 12, 8), toon("#d9b04a"), V(0.95, 1.05, 0.1)));
  for (const [x, y] of [[0.3, 1.6], [0.8, 1.6], [0.3, 0.6], [0.8, 0.6]]) folha.add(mesh(box(0.38, 0.7, 0.04), toon("#5a361f"), V(x, y, 0.07)));
  g.add(folha); g.userData.folha = folha;
  g.position.set(-3.95, 0, -4.86);
  return g;
};
export const LOOKS_FIGURANTES: Look[] = [
  { shirt: "#c8323f", skin: "#f1c7a0", hat: "cap", hatCol: "#2a2730" },
  { shirt: "#e27aa0", skin: "#c99067", hat: "bun", hair: "#2a1d18", skirt: true },
  { shirt: "#3a6ab0", skin: "#8a5a3a", hat: "curly", hair: "#1a1410" },
  { shirt: "#f2c14e", skin: "#ffe0bf", hat: "hair", hair: "#5a3b2a" },
  { shirt: "#4a8a3a", skin: "#e9b98e", hat: "cap", hatCol: "#c8323f" },
  { shirt: "#7a4ab0", skin: "#b9784a", hat: "bun", hair: "#3a2418", skirt: true },
  { shirt: "#e0703a", skin: "#6e432a", hat: "hair", hair: "#1a1410" },
  { shirt: "#3aa0a0", skin: "#f1c7a0", hat: "bun", hair: "#8a5a2a", skirt: true },
];
export const PONTO = V(PX + 4, 0.18, -11.4);
export const ASSENTO = 0.79;
/** rua em x+PX: asfalto, calçadas (z 2..6 e -14..-10), prédios dos dois lados, árvores, ponto de ônibus */
export const montarRua = (R: THREE.Group, comPonto = true) => {
  const asfalto = canvasTex(512, 512, (g) => { g.fillStyle = "#4a4d55"; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 400; i++) { g.fillStyle = i % 2 ? "rgba(255,255,255,.04)" : "rgba(0,0,0,.08)"; g.fillRect((i * 97) % 512, (i * 211) % 512, 6, 6); } }, [20, 20]);
  R.add(mesh(new THREE.PlaneGeometry(300, 300).rotateX(-Math.PI / 2), toonTex(asfalto), V(PX, 0, -40)));
  R.add(mesh(box(200, 0.18, 4), toon("#b9b2a6"), V(PX, 0.09, 4)));
  R.add(mesh(box(200, 0.18, 4), toon("#b9b2a6"), V(PX, 0.09, -12)));
  for (let i = -10; i <= 10; i++) R.add(mesh(box(2.2, 0.02, 0.2), toon("#f2f0e6"), V(PX + i * 5, 0.02, -4), { noink: true }));
  const cores = ["#d98a5a", "#8fb0d0", "#e0c070", "#b08ab0", "#7ab08a", "#e09a8a"];
  for (let i = 0; i < 12; i++) {
    const h = 6 + (i % 3) * 2.5;
    R.add(mesh(box(5.4, h, 4), toonTex(fachadaTex(cores[i % 6], "#ffd98a", i + 1)), V(PX - 30 + i * 5.6, h / 2, -17), { cast: true }));
    R.add(mesh(box(5.4, h, 4), toonTex(fachadaTex(cores[(i + 3) % 6], "#ffd98a", i + 20)), V(PX - 30 + i * 5.6, h / 2, 9), { cast: true }));
  }
  for (let i = 0; i < 6; i++) {
    R.add(mesh(new THREE.CylinderGeometry(0.15, 0.2, 2, 8), toon("#6b4a32"), V(PX - 31.5 + i * 11, 1, -14.2), { cast: true }));
    R.add(mesh(new THREE.SphereGeometry(1.2, 16, 12), toon("#4f9a3c"), V(PX - 31.5 + i * 11, 2.6, -14.2), { cast: true }));
  }
  if (comPonto) { const p = pontoOnibus(); p.position.copy(PONTO); R.add(p); }
};

/** gente andando nas calçadas (some fora da rua) */
export class Figurantes {
  w: { c: Char; x0: number; z: number; sp: number; dir: number }[] = [];
  constructor(R: THREE.Group, n = 8) {
    LOOKS_FIGURANTES.slice(0, n).forEach((l, i) => {
      const c = new Char(l), frente = i >= 6;
      this.w.push({ c, x0: -16 + i * 6.2, z: frente ? 3.2 + (i % 2) * 0.8 : -13.3 + (i % 2) * 0.6, sp: 0.95 + (i % 3) * 0.18, dir: i % 2 ? 1 : -1 });
      R.add(c.root);
    });
  }
  update(t: number, f: number, on: boolean, correr = 1, susto = false) {
    this.w.forEach((w, i) => {
      w.c.root.visible = on;
      if (!on) return;
      let x = w.x0 + w.dir * w.sp * t * correr; x = ((x + 24) % 48 + 48) % 48 - 24;
      w.c.root.position.set(PX + x, 0.18, w.z); w.c.root.rotation.y = w.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
      const k = (Math.round(f) + (i + 11) * 37) % 71;
      w.c.pose({ t, walk: susto ? undefined : t * 1.75 * w.sp * (correr > 1 ? 1.6 : 1) + i * 0.37, stride: correr > 1 ? 1.3 : 1, face: susto ? "shock" : correr > 1 ? "shock" : i % 3 ? "smile" : "neutral",
        blink: k === 0 || k === 3 ? 0.5 : k === 1 || k === 2 ? 1 : 0, armL: correr > 1 ? 2.6 : 0.18, armR: correr > 1 ? 2.6 : 0.18, elbowL: correr > 1 ? 1.2 : 0.25, elbowR: correr > 1 ? 1.2 : 0.25,
        lean: correr > 1 ? -0.15 : 0 });
    });
  }
}
/** chuva: riscos azulados que caem em volta da câmera */
export class Chuva {
  m: THREE.InstancedMesh; n = 900; d = new THREE.Object3D();
  constructor(R: THREE.Group) {
    this.m = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.004, 0.004, 0.35, 4), new THREE.MeshBasicMaterial({ color: "#cfe2f5", transparent: true, opacity: 0.55 }), this.n);
    this.m.layers.set(NOINK); this.m.frustumCulled = false; R.add(this.m);
  }
  update(t: number, centro: THREE.Vector3, on: boolean) {
    this.m.visible = on;
    if (!on) return;
    for (let i = 0; i < this.n; i++) {
      const a = (i * 12.9898) % 1, b = (i * 78.233) % 1, c = (i * 37.719) % 1;
      const x = centro.x + (((i * 0.6180339) % 1) - 0.5) * 14, z = centro.z + ((((i * 0.7548776) % 1) - 0.5) * 14);
      const y = 7 - ((t * 9 + c * 7 + a + b) % 7);
      this.d.position.set(x, y, z); this.d.rotation.set(0, 0, 0.12); this.d.updateMatrix(); this.m.setMatrixAt(i, this.d.matrix);
    }
    this.m.instanceMatrix.needsUpdate = true;
  }
}

/** senta o boneco: coxas pra frente, canelas pra baixo (s = 0 em pé, 1 sentado) */
export const sentar = (c: Char, s: number) => {
  c.legL.root.rotation.x = lerp(c.legL.root.rotation.x, -1.5, s); c.legR.root.rotation.x = lerp(c.legR.root.rotation.x, -1.5, s);
  c.legL.mid.rotation.x = lerp(c.legL.mid.rotation.x, 1.5, s); c.legR.mid.rotation.x = lerp(c.legR.mid.rotation.x, 1.5, s);
};
export const ajoelhar = (c: Char) => { c.legL.root.rotation.x = 0; c.legR.root.rotation.x = 0; c.legL.mid.rotation.x = 1.55; c.legR.mid.rotation.x = 1.55; };
/** lágrimas presas na cabeça */
export const lagrimas = (c: Char) => {
  const ls: THREE.Mesh[] = [];
  for (const x of [-0.09, 0.09]) {
    const l = mesh(new THREE.SphereGeometry(0.022, 10, 8), new THREE.MeshBasicMaterial({ color: "#8fd0ff", transparent: true, opacity: 0.9 }), V(x, 0, 0.29), { noink: true });
    l.scale.set(0.8, 1.3, 0.8); ls.push(l); c.head.add(l);
  }
  return (t: number, on: boolean) => ls.forEach((l, i) => { l.visible = on; const u = (t * 0.6 + i * 0.5) % 1; l.position.set(i ? 0.09 : -0.09, 0.02 - u * 0.2, 0.29); });
};
export const piscar = (f: number, i: number) => { const k = (Math.round(f) + i * 37) % 71; return k === 0 || k === 3 ? 0.5 : k === 1 || k === 2 ? 1 : 0; };
export const gesto = (t: number, t0: number, d = 0.32) => {
  const back = (x: number) => { const u = clamp01(x), c1 = 1.9, c3 = c1 + 1; return 1 + c3 * (u - 1) ** 3 + c1 * (u - 1) ** 2; };
  return t < t0 - 0.14 ? 0 : t < t0 ? -0.22 * sm((t - (t0 - 0.14)) / 0.14) : back((t - t0) / d);
};

// ------------------------------------------------------------------ câmera
export type Cam = { pos: THREE.Vector3; look: THREE.Vector3; fov: number; roll: number };
export type Key = { t: number; pos: [number, number, number]; look: [number, number, number]; fov: number; roll?: number };
export const fazerCamera = (KEYS: Record<number, Key[]>, CUTS: number[], KICKS: number[], shotAt: (f: number) => Shot, lineares: number[] = []) => {
  const cuts = new Set(CUTS);
  return (f: number): Cam => {
    const t = f / FPS, s = shotAt(f), ks = KEYS[s.id];
    let i = 0;
    while (i < ks.length - 1 && t >= ks[i + 1].t) i++;
    const a = ks[i], b = ks[Math.min(i + 1, ks.length - 1)];
    let u = b.t > a.t ? (t - a.t) / (b.t - a.t) : 0;
    if (cuts.has(b.t)) u = 0;
    const w = lineares.includes(s.id) ? clamp01(u) : sm(u);
    const L = (x: [number, number, number], y: [number, number, number]) => V(lerp(x[0], y[0], w), lerp(x[1], y[1], w), lerp(x[2], y[2], w));
    const kick = KICKS.reduce((acc, k) => { const d = t - k; return d >= 0 && d < 0.23 ? acc + (1 - d / 0.23) * 0.03 * (Math.round(d * FPS) % 2 ? 1 : -1) : acc; }, 0);
    const pos = L(a.pos, b.pos); pos.x += kick;
    return { pos, look: L(a.look, b.look), fov: lerp(a.fov, b.fov, w), roll: lerp(a.roll ?? 0, b.roll ?? 0, w) };
  };
};
export const aplicarCamera = (cam: THREE.PerspectiveCamera, c: Cam) => {
  cam.position.copy(c.pos); cam.up.set(0, 1, 0); cam.lookAt(c.look); cam.rotateZ(c.roll);
  cam.fov = c.fov; cam.near = 0.08; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  cam.layers.enable(NOINK);
};

/** o que cada história entrega pro componente genérico */
export type Historia = {
  TOTAL: number; FLASHES: number[]; legendaAt: (t: number) => string;
  criar: () => { root: THREE.Group; update: (f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) => void; foco: (f: number) => THREE.Vector3; light: (f: number) => Light; desfoqueFundo: (f: number) => number };
};
export const fazerLegendas = (L: [number, string][]) => (t: number) => { let s = ""; for (const [a, txt] of L) if (t >= a) s = txt; return s; };
