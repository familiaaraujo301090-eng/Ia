// "O mendigo do café" em 3D (skill desenho-animado, modo 3D). Narração: ElevenLabs "Lendário" (53 s).
// Dois lugares num mundo só: a CASA na origem (noite) e a RUA em x + 1000 (PX), com o ponto de ônibus.
import * as THREE from "three";
import { Char, toon, Look } from "../dumont3d/chars";
import { NOINK } from "../pisa/ink";
import { lamparina, ELIAS } from "../elias/personagem";

export const FPS = 30;
export const TOTAL = Math.round(53.6 * FPS);
// tempos das frases na narração (s), tirados do tempos.json alinhado
export const T = {
  mendigo: 0.0, atrasado: 2.34, passou: 3.94, chamou: 7.0, completo: 8.78, nunca: 10.74, mae: 12.98, oracao: 15.02,
  escondido: 17.96, chorando: 19.02, estendeu: 20.0, disse: 21.84, senta: 22.6, riu: 25.16, atrasou: 26.14, doze: 27.8,
  perguntou: 29.26, parou: 30.44, naoResp: 32.1, respondeu: 33.44, ninguem: 35.68, chegou: 37.66, entrou: 38.86,
  janela: 39.84, vazio: 41.9, copo: 43.58, quente: 45.36, bilhete: 46.56, ouvi: 47.68, comenta: 48.66, amanha: 52.12,
};
export type Light = "day" | "golden";
export type Shot = { id: number; a: number; b: number; light: Light };
const F = (s: number) => Math.round(s * FPS);
export const SHOTS: Shot[] = [
  { id: 1, a: 0, b: F(T.atrasado), light: "day" },              // o mendigo estende o café (close)
  { id: 2, a: F(T.atrasado), b: F(T.chamou), light: "day" },    // Elias passa apressado pelo ponto
  { id: 3, a: F(T.chamou), b: F(T.nunca), light: "day" },       // chamou seu nome: Elias para e vira
  { id: 4, a: F(T.nunca), b: F(T.mae), light: "day" },          // o mendigo, calmo, sorrindo
  { id: 5, a: F(T.mae), b: F(T.oracao), light: "golden" },      // a mãe orando (noite)
  { id: 6, a: F(T.oracao), b: F(T.estendeu), light: "golden" }, // Elias ajoelhado orando, chorando
  { id: 7, a: F(T.estendeu), b: F(T.riu), light: "day" },       // o café; "senta"
  { id: 8, a: F(T.riu), b: F(T.atrasou), light: "day" },        // Elias ri
  { id: 9, a: F(T.atrasou), b: F(T.perguntou), light: "day" },  // placa: atraso 12 min
  { id: 10, a: F(T.perguntou), b: F(T.chegou), light: "day" },  // a conversa no banco
  { id: 11, a: F(T.chegou), b: F(T.janela), light: "day" },     // o ônibus chega, Elias entra
  { id: 12, a: F(T.janela), b: F(T.vazio), light: "day" },      // Elias na janela pra agradecer
  { id: 13, a: F(T.vazio), b: F(T.comenta), light: "day" },     // o banco vazio, o copo, o bilhete
  { id: 14, a: F(T.comenta), b: TOTAL + 999, light: "golden" }, // Elias com a lamparina (emenda no começo)
];
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const FLASHES = [F(T.mae), F(T.estendeu), F(T.vazio)];
// legendas (1-3 palavras, tempo da fala)
export const LEGENDAS: [number, string][] = [
  [0.0, "Um mendigo te"], [0.93, "pagou um café."], [2.34, "Você estava"], [3.0, "atrasado."], [3.94, "Por isso passou"], [4.77, "direto por ele,"], [5.6, "no ponto de"], [6.21, "ônibus."], [7.0, "Mas ele chamou"], [7.85, "seu nome."], [8.78, "Seu nome completo."], [10.74, "Você nunca tinha"], [11.61, "visto aquele"], [12.26, "homem."], [12.98, "Porém ele sabia"], [13.93, "da sua mãe."], [15.02, "E sabia da"], [15.62, "oração que você"], [16.53, "fez ontem à"], [17.2, "noite."], [17.96, "Escondido."], [19.02, "Chorando."], [20.0, "Ele estendeu um"], [20.79, "copo de café."], [21.84, "E disse:"], [22.6, "senta, o ônibus"], [23.88, "vai atrasar."], [25.16, "Você riu."], [26.14, "Mas o ônibus"], [26.94, "atrasou."], [27.8, "Doze minutos."], [29.26, "Ele perguntou:"], [30.44, "por que você"], [31.02, "parou de orar?"], [32.1, "Você não"], [32.54, "respondeu."], [33.44, "Por isso ele"], [34.19, "respondeu por"], [35.01, "você."], [35.68, "Porque achou que"], [36.52, "ninguém ouvia."], [37.66, "O ônibus chegou."], [38.86, "Você entrou."], [39.84, "E olhou pela"], [40.48, "janela pra"], [41.01, "agradecer."], [41.9, "Mas o ponto"], [42.55, "estava vazio."], [43.58, "Só o copo"], [44.31, "de café."], [45.36, "Ainda quente."], [46.56, "Com um bilhete:"], [47.68, "Eu ouvi."], [48.66, "Comenta eu ouvi"], [49.69, "se você precisava"], [50.86, "ler isso hoje."], [52.12, "Porque amanhã"], [52.82, "cedo..."]
];
export const legendaAt = (t: number) => { let s = ""; for (const [a, txt] of LEGENDAS) if (t >= a) s = txt; return s; };

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const sm = (x: number) => { const u = clamp01(x); return u * u * u * (u * (6 * u - 15) + 10); };
const eo = (x: number) => 1 - (1 - clamp01(x)) ** 3;
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const PX = 1000;

// ------------------------------------------------------------------ texturas pintadas
const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, rep?: [number, number]) => {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
  draw(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); }
  return t;
};
const gradMap = (toon("#fff") as THREE.MeshToonMaterial).gradientMap;
const toonTex = (map: THREE.Texture) => new THREE.MeshToonMaterial({ map, gradientMap: gradMap });
const unlit = (map: THREE.Texture) => new THREE.MeshBasicMaterial({ map, toneMapped: false });
const mesh = (g: THREE.BufferGeometry, m: THREE.Material, pos: THREE.Vector3, opts: { cast?: boolean; recv?: boolean; noink?: boolean } = {}) => {
  const x = new THREE.Mesh(g, m);
  x.position.copy(pos);
  x.castShadow = opts.cast ?? false; x.receiveShadow = opts.recv ?? true;
  if (opts.noink) x.layers.set(NOINK);
  return x;
};
const box = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);


const madeiraTex = canvasTex(512, 512, (g) => {
  g.fillStyle = "#8a5a36"; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 64) { g.fillStyle = y % 128 ? "#7d5030" : "#93623c"; g.fillRect(0, y, 512, 60); g.fillStyle = "rgba(20,10,5,.55)"; g.fillRect(0, y + 60, 512, 4); }
  g.strokeStyle = "rgba(60,30,15,.25)"; g.lineWidth = 2;
  for (let i = 0; i < 60; i++) { const y = (i * 37) % 512; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(170, y + 6, 340, y - 6, 512, y); g.stroke(); }
}, [6, 6]);
const paredeTex = canvasTex(512, 512, (g) => {
  g.fillStyle = "#5b6f8f"; g.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 64) { g.fillStyle = "rgba(255,255,255,.06)"; g.fillRect(x, 0, 26, 512); }
}, [4, 2]);
const fachadaTex = (base: string, luz: string, sem: number) => canvasTex(256, 512, (g) => {
  g.fillStyle = base; g.fillRect(0, 0, 256, 512);
  let s = sem;
  for (let y = 30; y < 480; y += 70) for (let x = 24; x < 240; x += 70) {
    s = (s * 9301 + 49297) % 233280;
    g.fillStyle = s / 233280 < 0.4 ? luz : "#2a3448"; g.fillRect(x, y, 40, 48);
    g.fillStyle = "rgba(0,0,0,.35)"; g.fillRect(x, y + 48, 40, 5);
  }
});

const pontoOnibus = () => {
  const g = new THREE.Group(), az = toon("#2f6ab0"), cinza = toon("#8a8f98");
  for (const x of [-1.3, 1.3]) g.add(mesh(box(0.1, 2.6, 0.1), cinza, V(x, 1.3, 0), { cast: true }));
  g.add(mesh(box(3.0, 0.12, 1.3), az, V(0, 2.6, 0.3), { cast: true }));
  g.add(mesh(box(2.8, 1.8, 0.05), new THREE.MeshToonMaterial({ color: "#a8d4f0", transparent: true, opacity: 0.45, gradientMap: gradMap }), V(0, 1.4, -0.3)));
  g.add(mesh(box(2.2, 0.12, 0.5), toon("#7a5a3a"), V(0, 0.55, 0), { cast: true }));
  return g;
};

// ------------------------------------------------------------------ texturas novas
const placaTex = (l1: string, l2: string, cor: string) => canvasTex(360, 240, (g) => {
  g.fillStyle = "#111318"; g.fillRect(0, 0, 360, 240);
  g.strokeStyle = "#3a3f4a"; g.lineWidth = 10; g.strokeRect(5, 5, 350, 230);
  g.fillStyle = "#ffb43a"; g.font = "800 40px Helvetica, Arial"; g.textAlign = "center"; g.fillText(l1, 180, 85);
  g.fillStyle = cor; g.font = "900 64px Helvetica, Arial"; g.fillText(l2, 180, 180);
});
const PLACA1 = placaTex("LINHA 107", "07:40", "#ffb43a");
const PLACA2 = placaTex("ATRASO", "12 MIN", "#ff4a3a");
const bilheteTex = canvasTex(240, 180, (g) => {
  g.fillStyle = "#f7e27a"; g.fillRect(0, 0, 240, 180);
  g.fillStyle = "rgba(0,0,0,.08)"; g.fillRect(0, 150, 240, 30);
  g.fillStyle = "#26306a"; g.font = "italic 700 52px Georgia, serif"; g.textAlign = "center"; g.fillText("Eu ouvi.", 120, 105);
});

// ------------------------------------------------------------------ objetos novos
const onibus = () => {
  const g = new THREE.Group(), am = toon("#e2a72a"), escuro = toon("#2a2a30");
  g.add(mesh(box(10, 1.0, 2.5), am, V(0, 0.95, 0), { cast: true }));
  g.add(mesh(box(10, 0.5, 2.5), am, V(0, 2.85, 0), { cast: true }));
  g.add(mesh(box(10, 0.35, 2.5), toon("#c8402a"), V(0, 1.27, 0.0)));
  for (let x = -5; x <= 5.01; x += 1.66) g.add(mesh(box(0.16, 1.2, 2.5), am, V(x, 2.0, 0), { cast: true }));
  const vidro = new THREE.MeshToonMaterial({ color: "#bfe2f5", transparent: true, opacity: 0.22, gradientMap: gradMap, depthWrite: false });
  for (const z of [-1.24, 1.24]) g.add(mesh(box(9.9, 1.15, 0.02), vidro, V(0, 2.0, z), { noink: true }));
  g.add(mesh(box(0.02, 1.15, 2.4), vidro, V(5.05, 2.0, 0), { noink: true }));
  for (const x of [-3.4, 3.2]) for (const z of [-1.2, 1.2]) { const r = mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.35, 18), escuro, V(x, 0.5, z), { cast: true }); r.rotation.x = Math.PI / 2; g.add(r); }
  for (const z of [-0.8, 0.8]) g.add(mesh(new THREE.SphereGeometry(0.15, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.0, 1.6) }), V(5.02, 0.9, z), { noink: true }));
  // bancos dentro
  for (let x = -4; x <= 4; x += 1.66) g.add(mesh(box(0.6, 0.12, 0.9), toon("#3a5a8a"), V(x, 1.5, -0.6)));
  return g;
};
const copoCafe = () => {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.052, 0.04, 0.14, 20), toon("#f4efe6"), V(0, 0.07, 0), { cast: true }));
  g.add(mesh(new THREE.CylinderGeometry(0.054, 0.05, 0.045, 20), toon("#8a5a36"), V(0, 0.07, 0)));
  g.add(mesh(new THREE.CylinderGeometry(0.056, 0.054, 0.02, 20), toon("#5a3a24"), V(0, 0.15, 0)));
  return g;
};

// ------------------------------------------------------------------ céu
const SKY: Record<Light, [string, string]> = { day: ["#2f73cf", "#ffd3a0"], golden: ["#1f2650", "#6a5f8a"] };
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() } },
  vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);} ",
  fragmentShader: "uniform vec3 top; uniform vec3 hor; varying vec3 vP; void main(){ float u = clamp(vP.y*1.6,0.0,1.0); gl_FragColor = vec4(mix(hor, top, pow(u,0.7)),1.0);} ",
});

// posições fixas da rua
const PONTO = V(PX + 4, 0.18, -11.4);
const ASSENTO = 0.79;                 // altura do banco (mundo)
const MX = PX + 3.5, EX = PX + 4.6;   // lugar do mendigo e do Elias no banco
const BZ = -11.45;                    // z de quem está sentado
const ONIBUS_Z = -8.4;

/** senta o boneco: coxas pra frente, canelas pra baixo (s = 0 em pé, 1 sentado) */
const sentar = (c: Char, s: number) => {
  c.legL.root.rotation.x = lerp(c.legL.root.rotation.x, -1.5, s); c.legR.root.rotation.x = lerp(c.legR.root.rotation.x, -1.5, s);
  c.legL.mid.rotation.x = lerp(c.legL.mid.rotation.x, 1.5, s); c.legR.mid.rotation.x = lerp(c.legR.mid.rotation.x, 1.5, s);
};
/** ajoelha: canelas pra trás */
const ajoelhar = (c: Char) => {
  c.legL.root.rotation.x = 0; c.legR.root.rotation.x = 0; c.legL.mid.rotation.x = 1.55; c.legR.mid.rotation.x = 1.55;
};

// ------------------------------------------------------------------ o mundo
export class CafeWorld {
  root = new THREE.Group();
  sky: THREE.Mesh;
  hemi = new THREE.HemisphereLight("#dcecff", "#b49a78", 1.0);
  sun = new THREE.DirectionalLight("#fff3e0", 2.6);
  abajur = new THREE.PointLight("#ffb35a", 0, 9, 1.6);
  fog = new THREE.Fog("#bcd6f0", 40, 260);
  elias: Char; mae: Char; mendigo: Char; lamp: THREE.Group;
  bus: THREE.Group; copo: THREE.Group; vapor: THREE.Mesh[] = []; bilhete: THREE.Mesh; placa: THREE.Mesh; lagrimas: THREE.Mesh[] = [];
  walkers: { c: Char; x0: number; z: number; sp: number; dir: number }[] = [];

  constructor() {
    const R = this.root;
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(700, 32, 16), skyMat);
    this.sky.layers.set(NOINK); this.sky.frustumCulled = false;
    R.add(this.sky, this.hemi, this.sun, this.sun.target, this.abajur);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.bias = -0.0003; this.sun.shadow.normalBias = 0.02;

    // ============ CASA (noite) ============
    R.add(mesh(new THREE.PlaneGeometry(14, 14).rotateX(-Math.PI / 2), toonTex(madeiraTex), V(0, 0, 0)));
    const parede = toonTex(paredeTex);
    R.add(mesh(box(14, 1.1, 0.2), parede, V(0, 0.55, -5)));
    R.add(mesh(box(14, 1.6, 0.2), parede, V(0, 3.5, -5)));
    R.add(mesh(box(5.8, 1.6, 0.2), parede, V(-1.6, 1.9, -5)));
    R.add(mesh(box(3.8, 1.6, 0.2), parede, V(5.1, 1.9, -5)));
    for (const x of [1.2, 3.2]) R.add(mesh(box(0.12, 1.7, 0.3), toon("#2a2430"), V(x, 1.9, -5)));
    for (const y of [1.1, 2.7]) R.add(mesh(box(2.1, 0.12, 0.3), toon("#2a2430"), V(2.2, y, -5)));
    for (let i = 0; i < 4; i++) R.add(mesh(box(2.2, 3 + (i % 2), 1), toonTex(fachadaTex(["#c98a5a", "#8aa0c0", "#d4b070", "#a87a90"][i], "#ffd27a", i + 3)), V(0.2 + i * 2.4, 1.6, -13), { noink: true }));
    R.add(mesh(box(14, 0.2, 14), toon("#3b3330"), V(0, 4.3, 0)));
    R.add(mesh(box(0.2, 4.3, 14), parede, V(-6, 2.15, 0)));
    R.add(mesh(box(1.1, 2.2, 0.12), toon("#6a4228"), V(-3.4, 1.1, -4.86), { cast: true }));
    const mesa = toon("#9a6a3e");
    R.add(mesh(box(2.0, 0.08, 1.0), mesa, V(0.4, 0.8, -2.2), { cast: true }));
    for (const [x, z] of [[-0.5, -2.6], [1.3, -2.6], [-0.5, -1.8], [1.3, -1.8]]) R.add(mesh(box(0.08, 0.8, 0.08), mesa, V(x, 0.4, z), { cast: true }));
    R.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 8), toon("#2a2430"), V(1.15, 1.09, -2.5)));
    R.add(mesh(new THREE.ConeGeometry(0.22, 0.25, 20, 1, true), toon("#e8c27a"), V(1.15, 1.42, -2.5)));
    this.abajur.position.set(1.1, 1.35, -2.3);
    R.add(mesh(box(2.4, 0.5, 0.9), toon("#3f5f7a"), V(-3.6, 0.45, -1.2), { cast: true }));
    R.add(mesh(box(2.4, 0.8, 0.25), toon("#3f5f7a"), V(-3.6, 0.95, -1.6), { cast: true }));
    R.add(mesh(box(0.9, 0.65, 0.05), toon("#c9a24a"), V(-1.0, 2.6, -4.88)));
    R.add(mesh(box(0.75, 0.5, 0.03), toon("#6a9ac0"), V(-1.0, 2.6, -4.85)));
    // vela acesa perto do sofá (luz da oração)
    R.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.2, 12), toon("#f3ead6"), V(-1.7, 0.8, -2.2)));
    R.add(mesh(new THREE.ConeGeometry(0.025, 0.07, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.8, 1.1, 0.4) }), V(-1.7, 0.94, -2.2), { noink: true }));
    R.add(mesh(box(0.5, 0.6, 0.5), toon("#6a4a32"), V(-1.7, 0.35, -2.2), { cast: true }));

    // ============ RUA ============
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
    const ponto = pontoOnibus(); ponto.position.copy(PONTO); R.add(ponto);
    // placa de horários num poste ao lado do ponto
    R.add(mesh(box(0.08, 2.5, 0.08), toon("#8a8f98"), V(PX + 6.2, 1.43, -10.9), { cast: true }));
    this.placa = mesh(new THREE.PlaneGeometry(0.9, 0.6), unlit(PLACA1), V(PX + 6.2, 2.35, -10.85), { noink: true }); R.add(this.placa);
    // sacola e papelão do mendigo
    R.add(mesh(box(0.35, 0.3, 0.25), toon("#5a6a3a"), V(PX + 2.5, 0.33, -11.3), { cast: true }));
    R.add(mesh(box(0.8, 0.02, 0.5), toon("#b08a5a"), V(MX, 0.2, -10.9)));
    this.bus = onibus(); this.bus.position.set(PX - 40, 0, ONIBUS_Z); R.add(this.bus);
    this.copo = copoCafe(); R.add(this.copo);
    const vap = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.35, depthWrite: false });
    for (let i = 0; i < 5; i++) { const v = mesh(new THREE.SphereGeometry(0.018, 10, 8), vap, V(0, 0, 0), { noink: true }); this.vapor.push(v); R.add(v); }
    this.bilhete = mesh(new THREE.PlaneGeometry(0.16, 0.12), toonTex(bilheteTex), V(0, -5, 0), { noink: true }); R.add(this.bilhete);
    // figurantes andando nas duas calçadas
    const looks: Look[] = [
      { shirt: "#c8323f", skin: "#f1c7a0", hat: "cap", hatCol: "#2a2730" },
      { shirt: "#e27aa0", skin: "#c99067", hat: "bun", hair: "#2a1d18", skirt: true },
      { shirt: "#3a6ab0", skin: "#8a5a3a", hat: "curly", hair: "#1a1410" },
      { shirt: "#f2c14e", skin: "#ffe0bf", hat: "hair", hair: "#5a3b2a" },
      { shirt: "#4a8a3a", skin: "#e9b98e", hat: "cap", hatCol: "#c8323f" },
      { shirt: "#7a4ab0", skin: "#b9784a", hat: "bun", hair: "#3a2418", skirt: true },
      { shirt: "#e0703a", skin: "#6e432a", hat: "hair", hair: "#1a1410" },
      { shirt: "#3aa0a0", skin: "#f1c7a0", hat: "bun", hair: "#8a5a2a", skirt: true },
    ];
    looks.forEach((l, i) => {
      const c = new Char(l);
      const frente = i >= 6;
      this.walkers.push({ c, x0: -16 + i * 6.2, z: frente ? 3.2 + (i % 2) * 0.8 : -13.3 + (i % 2) * 0.6, sp: 0.95 + (i % 3) * 0.18, dir: i % 2 ? 1 : -1 });
      R.add(c.root);
    });

    // ============ PERSONAGENS ============
    this.elias = new Char(ELIAS); this.lamp = lamparina(); R.add(this.elias.root);
    this.mae = new Char({ shirt: "#7a5aa0", skin: "#a8693e", hat: "bun", hair: "#c8c2b8", skirt: true, scale: 0.95 }); R.add(this.mae.root);
    this.mendigo = new Char({ shirt: "#7a6a50", skin: "#6e432a", hat: "cap", hatCol: "#8a3a2a", mustache: true, pants: "#3c3a36" }); R.add(this.mendigo.root);
    // lágrimas (presas na cabeça do Elias)
    for (const x of [-0.09, 0.09]) {
      const l = mesh(new THREE.SphereGeometry(0.022, 10, 8), new THREE.MeshBasicMaterial({ color: "#8fd0ff", transparent: true, opacity: 0.9 }), V(x, 0, 0.29), { noink: true });
      l.scale.set(0.8, 1.3, 0.8); this.lagrimas.push(l); this.elias.head.add(l);
    }
  }

  /** pose de tudo no quadro f; devolve o ponto de foco */
  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene): THREE.Vector3 {
    const t = f / FPS, s = shotAt(f);
    const c = camAt(f);
    cam.position.copy(c.pos); cam.up.set(0, 1, 0); cam.lookAt(c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.08; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    cam.layers.enable(NOINK);
    const noite = s.light === "golden";
    const [top, hor] = SKY[s.light];
    (skyMat.uniforms.top.value as THREE.Color).set(top); (skyMat.uniforms.hor.value as THREE.Color).set(hor);
    this.sky.position.copy(cam.position);
    this.hemi.color.set(noite ? "#9fb0e0" : "#dcecff"); this.hemi.groundColor.set(noite ? "#5a4a6a" : "#b49a78"); this.hemi.intensity = noite ? 0.55 : 1.05;
    this.sun.color.set(noite ? "#9ab0ff" : "#ffd9a8"); this.sun.intensity = noite ? 0.5 : 2.3;
    this.abajur.intensity = noite ? 9 : 0;
    const focus = c.look.clone();
    const sunDir = noite ? V(-0.5, 0.6, 0.4).normalize() : V(0.45, 0.6, 0.55).normalize();
    this.sun.position.copy(focus).addScaledVector(sunDir, 120); this.sun.target.position.copy(focus);
    const sc = this.sun.shadow.camera; sc.left = -16; sc.right = 16; sc.top = 16; sc.bottom = -16; sc.near = 20; sc.far = 260; sc.updateProjectionMatrix();
    this.fog.color.set(hor); this.fog.near = 50; this.fog.far = 300;
    scene.fog = this.fog; scene.background = null;

    const blink = (i: number) => { const k = (Math.round(f) + i * 37) % 71; return k === 0 || k === 3 ? 0.5 : k === 1 || k === 2 ? 1 : 0; };
    const E = this.elias, M = this.mae, B = this.mendigo;
    const rua = !noite;
    const fala = (a: number, b: number) => (t > a && t < b ? Math.abs(Math.sin(t * 15)) : 0);
    // figurantes
    this.walkers.forEach((w, i) => {
      w.c.root.visible = rua;
      if (!rua) return;
      let x = w.x0 + w.dir * w.sp * t; x = ((x + 24) % 48 + 48) % 48 - 24;
      // ninguém atravessa o banco do ponto
      w.c.root.position.set(PX + x, 0.18, w.z); w.c.root.rotation.y = w.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
      w.c.pose({ t, walk: t * 1.75 * w.sp + i * 0.37, face: i % 3 ? "smile" : "neutral", blink: blink(i + 11), armL: 0.18, armR: 0.18 });
    });
    E.root.visible = true; M.root.visible = s.id === 5; B.root.visible = rua && s.id < 13 && !(s.id === 12);
    if (E.hold.children.includes(this.lamp) && s.id !== 14) E.hold.remove(this.lamp);
    this.lagrimas.forEach((l, i) => {
      const on = s.id === 6 && t > T.escondido - 0.3 || (s.id === 10 && t > T.ninguem);
      l.visible = on;
      const u = ((t * 0.6 + i * 0.5) % 1);
      l.position.set(i ? 0.09 : -0.09, 0.02 - u * 0.2, 0.29);
    });
    this.bus.visible = s.id >= 11 && s.id <= 13;
    this.bilhete.visible = s.id === 13;
    (this.placa.material as THREE.MeshBasicMaterial).map = s.id === 9 && t >= T.doze - 0.15 ? PLACA2 : PLACA1;
    this.copo.visible = rua && s.id >= 1;
    this.vapor.forEach((v) => (v.visible = false));

    // mendigo: sempre sentado no banco, olhando pra rua
    B.root.position.set(MX, ASSENTO - 0.6, BZ); B.root.rotation.y = s.id >= 7 ? 0.35 : 0.15;
    const bFala = fala(T.disse, T.riu - 0.3) + fala(T.perguntou, T.naoResp - 0.2) + fala(T.respondeu, T.chegou - 0.3) + fala(T.chamou, T.chamou + 0.9);
    const ofer = s.id === 1 || (s.id === 7 && t < T.disse);
    B.pose({ t, face: bFala > 0 ? "talk" : "smile", blink: blink(4), mouth: bFala, fwdR: ofer ? 1.25 : 0.5, elbowR: ofer ? 0.35 : 1.2, fwdL: 0.5, elbowL: 1.3, armL: 0.25,
      nod: s.id === 10 ? 0.05 : 0, tilt: s.id === 4 ? 0.1 : Math.sin(t * 0.9) * 0.04 });
    sentar(B, 1);
    B.root.updateMatrixWorld(true);
    const maoB = B.hold.getWorldPosition(V(0, 0, 0));

    if (s.id === 2) {
      // passa apressado, olhando o relógio
      const k = clamp01((t - T.atrasado) / (T.chamou - T.atrasado));
      E.root.position.set(lerp(PX - 3, PX + 6.5, k), 0.18, -10.4); E.root.rotation.y = Math.PI / 2;
      const rel = t > T.atrasado + 0.4 && t < T.passou + 0.6;
      E.pose({ t, walk: t * 2.4, stride: 1.25, face: "neutral", blink: blink(1), fwdL: rel ? 1.3 : 0, elbowL: rel ? 1.6 : 0.25, armL: rel ? 0.3 : 0.18, nod: rel ? 0.25 : 0, lean: -0.08 });
    } else if (s.id === 3 || s.id === 4) {
      // para e vira pro mendigo
      const vira = sm((t - T.chamou - 0.1) / 0.45);
      E.root.position.set(PX + 6.5, 0.18, -10.4); E.root.rotation.y = lerp(Math.PI / 2, -Math.PI / 2 - 0.25, vira);
      E.pose({ t, face: "shock", blink: blink(1), squash: t < T.chamou + 0.25 ? 0.06 : 0, armL: 0.35, armR: 0.35, tilt: t > T.completo ? 0.1 : 0, lean: t > T.completo && t < T.completo + 0.3 ? 0.08 : 0 });
    } else if (s.id === 5) {
      // a mãe orando, de noite
      E.root.visible = false;
      M.root.position.set(-3.6, 0, -0.55); M.root.rotation.y = 0.35;
      M.pose({ t, face: "smile", blink: 1, fwdL: 1.25, fwdR: 1.25, elbowL: 1.5, elbowR: 1.5, armL: -0.15, armR: -0.15, nod: 0.18 + Math.sin(t * 1.2) * 0.03 });
    } else if (s.id === 6) {
      // Elias ajoelhado no sofá, orando escondido, chorando
      E.root.position.set(-3.3, -0.3, -0.35); E.root.rotation.y = Math.PI - 0.5;
      const solu = t > T.escondido ? Math.abs(Math.sin(t * 7)) * 0.03 : 0;
      E.pose({ t, face: "neutral", blink: t > T.escondido - 0.3 ? 1 : 0.5, fwdL: 1.3, fwdR: 1.3, elbowL: 1.55, elbowR: 1.55, armL: -0.18, armR: -0.18, nod: 0.3, hop: solu, lean: -0.15 });
      ajoelhar(E);
    } else if (s.id === 7) {
      // o mendigo estende o café; "senta" — Elias se aproxima e senta
      const anda = clamp01((t - T.estendeu - 0.2) / 1.2);
      const senta = sm((t - T.senta - 0.4) / 0.7);
      const x = lerp(PX + 6.1, EX, sm(anda)), z = lerp(-10.4, BZ, senta);
      E.root.position.set(x, lerp(0.18, ASSENTO - 0.6, senta), z); E.root.rotation.y = senta > 0.01 ? lerp(-Math.PI / 2, -0.25, senta) : -Math.PI / 2;
      const pega = t > T.estendeu + 1.3;
      E.pose({ t, walk: anda > 0 && anda < 1 ? t * 2 : undefined, face: t > T.senta ? "neutral" : "shock", blink: blink(1), fwdR: pega ? 0.9 : 0.2, elbowR: pega ? 1.4 : 0.3, armL: 0.2 });
      sentar(E, senta);
    } else if (s.id >= 8 && s.id <= 10) {
      E.root.position.set(EX, ASSENTO - 0.6, BZ); E.root.rotation.y = s.id === 10 ? -0.3 : -0.15;
      const ri = s.id === 8;
      const triste = s.id === 10 && t > T.naoResp;
      E.pose({ t, face: ri ? "laugh" : s.id === 9 && t > T.doze ? "shock" : triste ? "neutral" : "neutral", blink: s.id === 10 && t > T.ninguem ? 1 : blink(1),
        hop: ri ? Math.abs(Math.sin(t * 11)) * 0.03 : 0, lean: ri ? 0.12 : 0, tilt: ri ? Math.sin(t * 9) * 0.12 : triste ? -0.08 : 0, nod: triste ? 0.32 : 0,
        fwdR: 0.9, elbowR: 1.4, fwdL: 0.5, elbowL: 1.3, armL: 0.2 });
      sentar(E, 1);
    } else if (s.id === 11) {
      // o ônibus chega; Elias levanta e entra
      const lev = sm((t - T.entrou + 0.6) / 0.5);
      const anda = clamp01((t - T.entrou) / 0.9);
      E.root.position.set(EX, lerp(ASSENTO - 0.6, 0.18, lev), lerp(BZ, -9.9, anda)); E.root.rotation.y = 0;
      E.root.visible = anda < 0.98;
      E.pose({ t, walk: anda > 0 && anda < 1 ? t * 2 : undefined, face: "smile", blink: blink(1), fwdR: 0.7, elbowR: 1.3 });
      sentar(E, 1 - lev);
    } else if (s.id === 12) {
      // dentro do ônibus, na janela, acenando pra agradecer
      E.root.position.set(PX + 5.43, 0.5, ONIBUS_Z - 0.85); E.root.rotation.y = Math.PI;
      const acena = Math.sin(t * 9) * 0.35;
      E.pose({ t, face: "smile", blink: blink(1), armR: 2.4 + acena, elbowR: 0.6, fwdL: 0.9, elbowL: 1.4 });
    } else if (s.id === 13) {
      E.root.visible = false;
    } else if (s.id === 14) {
      // Elias em casa com a lamparina, olhando pra câmera
      E.root.position.set(0.4, 0, -2.95); E.root.rotation.y = 0.12;
      E.pose({ t, face: t > T.amanha ? "shock" : "smile", blink: blink(1), fwdR: 1.15, elbowR: 1.2, fwdL: 0.4, elbowL: 1.0, mouth: 0, nod: Math.sin(t * 1.5) * 0.03 });
      if (!E.hold.children.includes(this.lamp)) E.hold.add(this.lamp);
    } else {
      // cena 1: Elias ainda não aparece
      E.root.visible = false;
    }
    E.root.updateMatrixWorld(true);

    // o copo de café: na mão do mendigo, depois na do Elias, no fim sozinho no banco
    const maoE = E.hold.getWorldPosition(V(0, 0, 0));
    const comElias = (s.id === 7 && t > T.estendeu + 1.3) || (s.id >= 8 && s.id <= 10) || (s.id === 11 && t < T.entrou);
    if (s.id === 13) this.copo.position.set(MX + 0.15, ASSENTO, BZ + 0.05);
    else if (comElias) this.copo.position.set(maoE.x, maoE.y - 0.1, maoE.z);
    else if (s.id === 11 || s.id === 12) this.copo.position.set(MX + 0.15, ASSENTO, BZ + 0.05);
    else this.copo.position.set(maoB.x, maoB.y - 0.1, maoB.z);
    this.copo.rotation.set(0, 0, 0);
    if (s.id === 13 || s.id === 1 || s.id === 7) {
      this.vapor.forEach((v, i) => {
        const u = (t * 0.45 + i / 5) % 1;
        v.visible = true;
        v.position.set(this.copo.position.x + Math.sin(u * 6 + i) * 0.025, this.copo.position.y + 0.17 + u * 0.3, this.copo.position.z);
        v.scale.setScalar(0.6 + u * 1.6); (v.material as THREE.MeshBasicMaterial).opacity = 0.35 * (1 - u);
      });
    }
    this.bilhete.position.set(MX + 0.3, ASSENTO + 0.06, BZ + 0.12); this.bilhete.rotation.set(-0.35, -0.25, 0);

    // ônibus: chega e para em frente ao ponto
    if (s.id === 11) {
      const k = eo((t - T.chegou + 0.6) / 1.9);
      this.bus.position.set(lerp(PX - 26, PX + 4.6, k), 0, ONIBUS_Z);
    } else this.bus.position.set(PX + 4.6, 0, ONIBUS_Z);
    return focus;
  }
}

// ------------------------------------------------------------------ câmera
type Cam = { pos: THREE.Vector3; look: THREE.Vector3; fov: number; roll: number };
type Key = { t: number; pos: [number, number, number]; look: [number, number, number]; fov: number; roll?: number };
const KEYS: Record<number, Key[]> = {
  1: [
    { t: 0.0, pos: [PX + 3.95, 1.45, -8.9], look: [PX + 3.5, 1.2, -11.45], fov: 40 },
    { t: 2.34, pos: [PX + 3.85, 1.45, -9.3], look: [PX + 3.5, 1.25, -11.45], fov: 36 },
  ],
  2: [
    { t: 2.34, pos: [PX - 4.5, 1.35, -6.2], look: [PX - 2.5, 1.2, -10.4], fov: 42 },
    { t: 7.0, pos: [PX + 5.0, 1.35, -6.2], look: [PX + 6.5, 1.2, -10.4], fov: 42 },
  ],
  3: [
    { t: 7.0, pos: [PX + 4.2, 1.5, -9.5], look: [PX + 6.5, 1.4, -10.4], fov: 36 },
    { t: 8.7, pos: [PX + 4.35, 1.5, -9.6], look: [PX + 6.5, 1.42, -10.4], fov: 32 },
    { t: 8.78, pos: [PX + 4.5, 1.5, -9.85], look: [PX + 6.5, 1.45, -10.4], fov: 34 },
    { t: 10.74, pos: [PX + 4.6, 1.5, -9.9], look: [PX + 6.5, 1.47, -10.4], fov: 30 },
  ],
  4: [
    { t: 10.74, pos: [PX + 5.7, 1.6, -10.0], look: [PX + 3.5, 1.5, -11.4], fov: 30 },
    { t: 12.98, pos: [PX + 5.4, 1.6, -10.15], look: [PX + 3.5, 1.5, -11.4], fov: 25 },
  ],
  5: [
    { t: 12.98, pos: [-1.8, 1.4, 1.6], look: [-3.6, 1.0, -0.55], fov: 38 },
    { t: 15.02, pos: [-2.3, 1.3, 1.0], look: [-3.6, 1.05, -0.55], fov: 32 },
  ],
  6: [
    { t: 15.02, pos: [-1.0, 1.35, -1.75], look: [-3.25, 0.85, -0.4], fov: 42 },
    { t: 17.9, pos: [-1.15, 1.32, -1.7], look: [-3.25, 0.88, -0.4], fov: 38 },
    { t: 17.96, pos: [-1.6, 1.2, -1.5], look: [-3.25, 0.98, -0.4], fov: 40 },
    { t: 20.0, pos: [-1.65, 1.2, -1.48], look: [-3.25, 1.0, -0.4], fov: 35 },
  ],
  7: [
    { t: 20.0, pos: [PX + 4.6, 1.5, -6.9], look: [PX + 4.6, 1.15, -11.2], fov: 40 },
    { t: 25.16, pos: [PX + 4.3, 1.45, -7.6], look: [PX + 4.1, 1.15, -11.2], fov: 36 },
  ],
  8: [
    { t: 25.16, pos: [PX + 4.75, 1.55, -9.7], look: [PX + 4.6, 1.5, -11.45], fov: 32 },
    { t: 26.14, pos: [PX + 4.75, 1.55, -9.85], look: [PX + 4.6, 1.5, -11.45], fov: 29 },
  ],
  9: [
    { t: 26.14, pos: [PX + 5.4, 1.9, -8.2], look: [PX + 6.0, 2.0, -10.85], fov: 44 },
    { t: 27.7, pos: [PX + 5.5, 1.95, -8.5], look: [PX + 6.05, 2.05, -10.85], fov: 40 },
    { t: 27.8, pos: [PX + 6.0, 2.3, -8.9], look: [PX + 6.2, 2.35, -10.85], fov: 38, roll: 0.04 },
    { t: 29.26, pos: [PX + 6.0, 2.3, -9.1], look: [PX + 6.2, 2.35, -10.85], fov: 34, roll: 0.05 },
  ],
  10: [
    { t: 29.26, pos: [PX + 4.5, 1.55, -9.7], look: [PX + 3.5, 1.5, -11.45], fov: 30 },
    { t: 32.0, pos: [PX + 4.45, 1.55, -9.85], look: [PX + 3.5, 1.5, -11.45], fov: 27 },
    { t: 32.1, pos: [PX + 3.6, 1.5, -9.7], look: [PX + 4.6, 1.45, -11.45], fov: 30 },
    { t: 33.4, pos: [PX + 3.65, 1.5, -9.85], look: [PX + 4.6, 1.45, -11.45], fov: 27 },
    { t: 33.44, pos: [PX + 4.05, 1.65, -7.4], look: [PX + 4.05, 1.3, -11.4], fov: 38 },
    { t: 35.6, pos: [PX + 4.05, 1.62, -7.8], look: [PX + 4.05, 1.3, -11.4], fov: 35 },
    { t: 35.68, pos: [PX + 3.4, 1.5, -9.3], look: [PX + 4.6, 1.42, -11.45], fov: 32 },
    { t: 37.66, pos: [PX + 3.45, 1.5, -9.45], look: [PX + 4.6, 1.42, -11.45], fov: 28 },
  ],
  11: [
    { t: 37.66, pos: [PX - 3.5, 1.6, -10.6], look: [PX + 4.0, 1.4, -9.6], fov: 46 },
    { t: 38.8, pos: [PX - 3.3, 1.6, -10.7], look: [PX + 4.3, 1.3, -10.2], fov: 44 },
    { t: 38.86, pos: [PX + 7.6, 1.5, -10.15], look: [PX + 4.6, 1.3, -10.9], fov: 44 },
    { t: 39.84, pos: [PX + 7.5, 1.5, -10.15], look: [PX + 4.6, 1.3, -10.5], fov: 42 },
  ],
  12: [
    { t: 39.84, pos: [PX + 5.2, 1.5, -11.6], look: [PX + 5.43, 1.95, -9.25], fov: 34 },
    { t: 41.9, pos: [PX + 5.25, 1.55, -11.3], look: [PX + 5.43, 1.95, -9.25], fov: 29 },
  ],
  13: [
    { t: 41.9, pos: [PX + 5.43, 2.0, -9.2], look: [PX + 3.75, 0.9, -11.4], fov: 32 },
    { t: 43.5, pos: [PX + 5.43, 2.0, -9.2], look: [PX + 3.7, 0.9, -11.4], fov: 26 },
    { t: 43.58, pos: [PX + 3.78, 1.12, -10.65], look: [PX + 3.67, 0.88, -11.4], fov: 36 },
    { t: 46.5, pos: [PX + 3.78, 1.1, -10.75], look: [PX + 3.67, 0.88, -11.4], fov: 32 },
    { t: 46.56, pos: [PX + 3.85, 1.0, -10.9], look: [PX + 3.8, 0.85, -11.33], fov: 30 },
    { t: 48.66, pos: [PX + 3.84, 0.98, -11.0], look: [PX + 3.8, 0.85, -11.33], fov: 24 },
  ],
  14: [
    { t: 48.66, pos: [0.45, 1.6, -0.9], look: [0.4, 1.5, -2.95], fov: 32 },
    { t: 53.6, pos: [0.55, 1.6, -1.0], look: [0.4, 1.5, -2.95], fov: 28 },
  ],
};
const CUTS = new Set([8.78, 17.96, 27.8, 32.1, 33.44, 35.68, 38.86, 43.58, 46.56]);
const KICKS = [T.chamou, T.doze, T.vazio];
export const camAt = (f: number): Cam => {
  const t = f / FPS, s = shotAt(f), ks = KEYS[s.id];
  let i = 0;
  while (i < ks.length - 1 && t >= ks[i + 1].t) i++;
  const a = ks[i], b = ks[Math.min(i + 1, ks.length - 1)];
  let u = b.t > a.t ? (t - a.t) / (b.t - a.t) : 0;
  if (CUTS.has(b.t)) u = 0;
  const w = s.id === 2 ? clamp01(u) : sm(u);
  const L = (x: [number, number, number], y: [number, number, number]) => V(lerp(x[0], y[0], w), lerp(x[1], y[1], w), lerp(x[2], y[2], w));
  const kick = KICKS.reduce((acc, k) => { const d = t - k; return d >= 0 && d < 0.23 ? acc + (1 - d / 0.23) * 0.03 * (Math.round(d * FPS) % 2 ? 1 : -1) : acc; }, 0);
  const pos = L(a.pos, b.pos); pos.x += kick;
  return { pos, look: L(a.look, b.look), fov: lerp(a.fov, b.fov, w), roll: lerp(a.roll ?? 0, b.roll ?? 0, w) };
};
export const focusAt = (f: number, world: CafeWorld): THREE.Vector3 => {
  const s = shotAt(f);
  if (s.id === 2 || s.id === 3 || (s.id === 7)) return world.elias.root.position.clone().add(V(0, 1.4, 0));
  if (s.id === 5) return world.mae.root.position.clone().add(V(0, 1.3, 0));
  return camAt(f).look.clone();
};
