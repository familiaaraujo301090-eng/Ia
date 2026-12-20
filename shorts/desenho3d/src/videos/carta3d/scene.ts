// "A carta de amanhã" em 3D (skill desenho-animado, modo 3D). Narração: ElevenLabs "Lendário" (64 s).
// Dois lugares num mundo só: a CASA na origem e a RUA em x + 1000 (PX).
import * as THREE from "three";
import { Char, toon, Look } from "../dumont3d/chars";
import { NOINK } from "../pisa/ink";
import { lamparina, ELIAS } from "../elias/personagem";

export const FPS = 30;
export const TOTAL = Math.round(64.3 * FPS);
// tempos das frases na narração (s), tirados do tempos.json alinhado
export const T = {
  carta: 0.0, escrita: 2.3, amanha: 4.4, letra: 6.0, assinatura: 7.2, lembra: 8.6, frase: 11.1, naoSaia: 13.0,
  ri: 15.6, joga: 17.2, dia: 19.2, toca: 22.0, numero: 23.4, voz: 24.9, hora: 26.6,
  janela: 27.8, carro: 29.2, ninguem: 31.4, bate: 33.3, tres: 36.1, devagar: 37.3, naoAbre: 38.3,
  estrondo: 39.5, caminhao: 41.9, atravessou: 45.5, estaria: 47.3, sumiu: 48.8, voltou: 50.8, outra: 52.6,
  pediu: 54.3, aqui: 56.2, mae: 58.4, orando: 59.5, amem: 60.6, amanhaCedo: 62.8,
};
export type Light = "day" | "golden";
export type Shot = { id: number; a: number; b: number; light: Light };
const F = (s: number) => Math.round(s * FPS);
export const SHOTS: Shot[] = [
  { id: 1, a: 0, b: F(T.lembra), light: "golden" },      // a carta na escrivaninha (noite, abajur)
  { id: 2, a: F(T.lembra), b: F(T.ri), light: "golden" }, // lê a frase
  { id: 3, a: F(T.ri), b: F(T.dia), light: "golden" },    // ri e joga fora
  { id: 4, a: F(T.dia), b: F(T.janela), light: "day" },   // amanhecer: relógio, celular, homem de chapéu
  { id: 5, a: F(T.janela), b: F(T.bate), light: "day" },  // rua: carro preto (vista da janela)
  { id: 6, a: F(T.bate), b: F(T.estrondo), light: "day" },// porta: três batidas
  { id: 7, a: F(T.estrondo), b: F(T.sumiu), light: "day" },// rua: caminhão atravessa o ponto vazio
  { id: 8, a: F(T.sumiu), b: F(T.voltou), light: "day" },  // rua vazia: o carro sumiu
  { id: 9, a: F(T.voltou), b: F(T.mae), light: "golden" }, // a carta voltou
  { id: 10, a: F(T.mae), b: F(T.amem), light: "golden" },  // a mãe orando
  { id: 11, a: F(T.amem), b: TOTAL + 999, light: "golden" },// Elias olha pra câmera (emenda no começo)
];
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const FLASHES = [F(T.dia), F(T.estrondo), F(T.voltou)];
// legendas (1-3 palavras, tempo da fala)
export const LEGENDAS: [number, string][] = [
  [0.0, "Você acabou"], [0.8, "de receber"], [1.4, "uma carta."], [2.3, "Escrita"], [3.2, "por você."], [4.4, "Com a data"], [5.0, "de amanhã."],
  [6.0, "A letra é sua."], [7.2, "A assinatura"], [7.7, "também."], [8.6, "Mas você"], [9.3, "não lembra"], [10.0, "de ter escrito nada."],
  [11.1, "A carta tem"], [11.9, "uma frase só."], [13.0, "Não saia de casa"], [14.3, "às sete."], [15.6, "Você ri."], [17.2, "Por isso,"],
  [17.9, "joga a carta fora."], [19.2, "Mas no dia seguinte,"], [20.4, "às seis e cinquenta..."], [22.0, "Seu celular toca."], [23.4, "Número"],
  [23.9, "desconhecido."], [24.9, "Uma voz calma diz:"], [26.6, "está na hora."], [27.8, "Você olha"], [28.4, "pela janela."], [29.2, "Um carro preto"],
  [30.2, "parado na frente."], [31.4, "Porém,"], [32.0, "ninguém sai dele."], [33.3, "Às sete em ponto,"], [34.6, "alguém bate na porta."],
  [36.1, "Três batidas."], [37.3, "Devagar."], [38.3, "Você não abre."], [39.5, "Às sete e um,"], [40.5, "um estrondo lá fora."],
  [41.9, "Um caminhão"], [43.0, "perdeu o freio."], [45.5, "E atravessou"], [46.1, "o ponto de ônibus."], [47.3, "Onde você estaria."],
  [48.8, "O carro preto"], [49.7, "sumiu."], [50.8, "Mas a carta voltou"], [51.7, "pra sua mesa."], [52.6, "Agora com"], [53.2, "outra frase."],
  [54.3, "Alguém pediu"], [55.1, "por você."], [56.2, "Por isso você"], [57.1, "ainda está aqui."], [58.4, "E aí você lembra"], [59.0, "da sua mãe."],
  [59.5, "Orando por você"], [60.0, "toda noite."], [60.6, "Comenta AMÉM"], [61.5, "se alguém ora por você."], [62.8, "Porque amanhã cedo..."],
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

const cartaTex = (l1: string, l2: string) => canvasTex(360, 480, (g) => {
  g.fillStyle = "#f6efdd"; g.fillRect(0, 0, 360, 480);
  g.strokeStyle = "rgba(120,100,70,.25)"; g.lineWidth = 2;
  for (let y = 90; y < 460; y += 34) { g.beginPath(); g.moveTo(24, y); g.lineTo(336, y); g.stroke(); }
  g.fillStyle = "#8a2a2a"; g.font = "italic 22px Georgia, serif"; g.textAlign = "right"; g.fillText("amanhã", 330, 50);
  g.fillStyle = "#24306a"; g.font = "italic 700 38px Georgia, serif"; g.textAlign = "center";
  g.fillText(l1, 180, 200); g.fillText(l2, 180, 250);
  g.strokeStyle = "#24306a"; g.lineWidth = 3; g.beginPath(); g.moveTo(200, 400); g.bezierCurveTo(240, 360, 270, 430, 320, 390); g.stroke();
});
const TEX_CARTA1 = cartaTex("Não saia de casa", "às sete.");
const TEX_CARTA2 = cartaTex("Alguém pediu", "por você.");

const relogioTex = canvasTex(256, 256, (g) => {
  g.fillStyle = "#f3ead6"; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill();
  g.strokeStyle = "#1d1820"; g.lineWidth = 8;
  for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; g.beginPath(); g.moveTo(128 + Math.cos(a) * 96, 128 + Math.sin(a) * 96); g.lineTo(128 + Math.cos(a) * 114, 128 + Math.sin(a) * 114); g.stroke(); }
});
const telaTex = canvasTex(180, 320, (g) => {
  const gr = g.createLinearGradient(0, 0, 0, 320); gr.addColorStop(0, "#3a5fb0"); gr.addColorStop(1, "#16204a");
  g.fillStyle = gr; g.fillRect(0, 0, 180, 320);
  g.fillStyle = "#fff"; g.font = "700 15px Helvetica, Arial"; g.textAlign = "center"; g.fillText("Número desconhecido", 90, 80);
  g.font = "800 44px Helvetica, Arial"; g.fillText("06:50", 90, 140);
  g.fillStyle = "#e04848"; g.beginPath(); g.arc(50, 260, 22, 0, 7); g.fill();
  g.fillStyle = "#3cc060"; g.beginPath(); g.arc(130, 260, 22, 0, 7); g.fill();
});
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

// ------------------------------------------------------------------ objetos
const carroPreto = () => {
  const g = new THREE.Group(), p = toon("#16161b"), v = toon("#3a4a60");
  const corpo = mesh(box(4.2, 0.7, 1.8), p, V(0, 0.75, 0), { cast: true }); g.add(corpo);
  g.add(mesh(box(2.4, 0.65, 1.7), p, V(-0.2, 1.4, 0), { cast: true }));
  g.add(mesh(box(2.2, 0.5, 1.72), v, V(-0.2, 1.4, 0)));
  for (const [x, z] of [[-1.4, 0.9], [1.4, 0.9], [-1.4, -0.9], [1.4, -0.9]]) { const r = mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.3, 18), toon("#101012"), V(x, 0.4, z), { cast: true }); r.rotation.x = Math.PI / 2; g.add(r); }
  for (const z of [-0.6, 0.6]) g.add(mesh(new THREE.SphereGeometry(0.14, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.0, 1.6) }), V(2.12, 0.85, z), { noink: true }));
  return g;
};
const caminhao = () => {
  const g = new THREE.Group();
  g.add(mesh(box(5.5, 2.6, 2.4), toon("#c8432a"), V(-1.2, 1.9, 0), { cast: true }));
  g.add(mesh(box(2.0, 2.2, 2.3), toon("#a8341f"), V(2.8, 1.7, 0), { cast: true }));
  g.add(mesh(box(0.1, 0.9, 1.9), toon("#9fc4e0"), V(3.82, 2.1, 0)));
  for (const x of [-3.0, -0.8, 2.8]) for (const z of [-1.2, 1.2]) { const r = mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.4, 18), toon("#141416"), V(x, 0.55, z), { cast: true }); r.rotation.x = Math.PI / 2; g.add(r); }
  return g;
};
const pontoOnibus = () => {
  const g = new THREE.Group(), az = toon("#2f6ab0"), cinza = toon("#8a8f98");
  for (const x of [-1.3, 1.3]) g.add(mesh(box(0.1, 2.6, 0.1), cinza, V(x, 1.3, 0), { cast: true }));
  g.add(mesh(box(3.0, 0.12, 1.3), az, V(0, 2.6, 0.3), { cast: true }));
  g.add(mesh(box(2.8, 1.8, 0.05), new THREE.MeshToonMaterial({ color: "#a8d4f0", transparent: true, opacity: 0.45, gradientMap: gradMap }), V(0, 1.4, -0.3)));
  g.add(mesh(box(2.2, 0.12, 0.5), toon("#7a5a3a"), V(0, 0.55, 0), { cast: true }));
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

// ------------------------------------------------------------------ o mundo
export class CartaWorld {
  root = new THREE.Group();
  sky: THREE.Mesh;
  hemi = new THREE.HemisphereLight("#dcecff", "#b49a78", 1.0);
  sun = new THREE.DirectionalLight("#fff3e0", 2.6);
  abajur = new THREE.PointLight("#ffb35a", 0, 9, 1.6);
  fog = new THREE.Fog("#bcd6f0", 40, 260);
  elias: Char; mae: Char; chapeu: Char; lamp: THREE.Group;
  carta: THREE.Mesh; bolinha: THREE.Mesh; ponteiroH: THREE.Mesh; ponteiroM: THREE.Mesh; celular: THREE.Group;
  porta: THREE.Group; carro: THREE.Group; truck: THREE.Group; ponto: THREE.Group; destrocos: THREE.Mesh[] = [];
  walkers: { c: Char; x0: number; z: number; sp: number; dir: number }[] = [];

  constructor() {
    const R = this.root;
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(700, 32, 16), skyMat);
    this.sky.layers.set(NOINK); this.sky.frustumCulled = false;
    R.add(this.sky, this.hemi, this.sun, this.sun.target, this.abajur);
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.bias = -0.0003; this.sun.shadow.normalBias = 0.02;

    // ============ CASA ============
    R.add(mesh(new THREE.PlaneGeometry(14, 14).rotateX(-Math.PI / 2), toonTex(madeiraTex), V(0, 0, 0)));
    const parede = toonTex(paredeTex);
    // parede do fundo com vão de janela (x 1.2..3.2, y 1.1..2.7) e porta à esquerda
    R.add(mesh(box(14, 1.1, 0.2), parede, V(0, 0.55, -5)));
    R.add(mesh(box(14, 1.6, 0.2), parede, V(0, 3.5, -5)));
    R.add(mesh(box(5.8, 1.6, 0.2), parede, V(-1.6, 1.9, -5)));
    R.add(mesh(box(3.8, 1.6, 0.2), parede, V(5.1, 1.9, -5)));
    for (const x of [1.2, 3.2]) R.add(mesh(box(0.12, 1.7, 0.3), toon("#2a2430"), V(x, 1.9, -5)));
    for (const y of [1.1, 2.7]) R.add(mesh(box(2.1, 0.12, 0.3), toon("#2a2430"), V(2.2, y, -5)));
    R.add(mesh(box(0.06, 1.6, 0.25), toon("#2a2430"), V(2.2, 1.9, -5)));
    // lá fora da janela: casinhas do outro lado da rua
    for (let i = 0; i < 4; i++) R.add(mesh(box(2.2, 3 + (i % 2), 1), toonTex(fachadaTex(["#c98a5a", "#8aa0c0", "#d4b070", "#a87a90"][i], "#ffd27a", i + 3)), V(0.2 + i * 2.4, 1.6, -13), { noink: true }));
    R.add(mesh(box(14, 0.2, 14), toon("#3b3330"), V(0, 4.3, 0)));
    R.add(mesh(box(0.2, 4.3, 14), parede, V(-6, 2.15, 0)));
    // porta (lado esquerdo da parede do fundo)
    this.porta = new THREE.Group();
    this.porta.add(mesh(box(1.1, 2.2, 0.12), toon("#6a4228"), V(0, 1.1, 0), { cast: true }));
    this.porta.add(mesh(new THREE.SphereGeometry(0.06, 12, 8), toon("#d9b04a"), V(0.4, 1.05, 0.1)));
    for (const [x, y] of [[-0.25, 1.6], [0.25, 1.6], [-0.25, 0.6], [0.25, 0.6]]) this.porta.add(mesh(box(0.38, 0.7, 0.04), toon("#5a361f"), V(x, y, 0.07)));
    this.porta.position.set(-3.4, 0, -4.86); R.add(this.porta);
    R.add(mesh(box(1.4, 0.12, 0.3), toon("#2a2430"), V(-3.4, 2.26, -4.9)));
    // escrivaninha, abajur, xícara, lixeira, sofá, quadro, relógio
    const mesa = toon("#9a6a3e");
    R.add(mesh(box(2.0, 0.08, 1.0), mesa, V(0.4, 0.8, -2.2), { cast: true }));
    for (const [x, z] of [[-0.5, -2.6], [1.3, -2.6], [-0.5, -1.8], [1.3, -1.8]]) R.add(mesh(box(0.08, 0.8, 0.08), mesa, V(x, 0.4, z), { cast: true }));
    R.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 8), toon("#2a2430"), V(1.15, 1.09, -2.5)));
    R.add(mesh(new THREE.ConeGeometry(0.22, 0.25, 20, 1, true), toon("#e8c27a"), V(1.15, 1.42, -2.5)));
    this.abajur.position.set(1.1, 1.35, -2.3);
    R.add(mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.11, 16), toon("#f0ebe0"), V(-0.25, 0.9, -2.35), { cast: true }));
    R.add(mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.5, 16), toon("#4a5a6a"), V(-1.3, 0.25, -2.0), { cast: true }));
    R.add(mesh(box(2.4, 0.5, 0.9), toon("#3f5f7a"), V(-3.6, 0.45, -1.2), { cast: true }));
    R.add(mesh(box(2.4, 0.8, 0.25), toon("#3f5f7a"), V(-3.6, 0.95, -1.6), { cast: true }));
    R.add(mesh(box(0.9, 0.65, 0.05), toon("#c9a24a"), V(-1.0, 2.6, -4.88)));
    R.add(mesh(box(0.75, 0.5, 0.03), toon("#6a9ac0"), V(-1.0, 2.6, -4.85)));
    const rel = mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.06, 40), unlit(relogioTex), V(4.4, 2.6, -4.86));
    rel.rotation.x = Math.PI / 2; R.add(rel);
    R.add(mesh(new THREE.TorusGeometry(0.43, 0.04, 8, 40), toon("#2a2430"), V(4.4, 2.6, -4.84)));
    this.ponteiroH = mesh(box(0.05, 0.24, 0.02), toon("#1d1820"), V(4.4, 2.6, -4.8)); this.ponteiroH.geometry.translate(0, 0.12, 0); R.add(this.ponteiroH);
    this.ponteiroM = mesh(box(0.035, 0.34, 0.02), toon("#1d1820"), V(4.4, 2.6, -4.79)); this.ponteiroM.geometry.translate(0, 0.17, 0); R.add(this.ponteiroM);
    // carta, bolinha de papel, celular
    this.carta = mesh(new THREE.PlaneGeometry(0.36, 0.48), new THREE.MeshToonMaterial({ map: TEX_CARTA1, gradientMap: gradMap, side: THREE.DoubleSide }), V(0.3, 0.85, -2.1), { noink: true });
    R.add(this.carta);
    this.bolinha = mesh(new THREE.IcosahedronGeometry(0.09, 1), toon("#efe6d2"), V(0, -5, 0), { cast: true }); R.add(this.bolinha);
    this.celular = new THREE.Group();
    this.celular.add(mesh(box(0.2, 0.02, 0.38), toon("#141418"), V(0, 0, 0)));
    const tela = mesh(new THREE.PlaneGeometry(0.17, 0.33), unlit(telaTex), V(0, 0.012, 0), { noink: true }); tela.rotation.x = -Math.PI / 2; this.celular.add(tela);
    this.celular.position.set(0.9, 0.85, -2.0); R.add(this.celular);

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
    }
    for (let i = 0; i < 6; i++) { // árvores na calçada
      R.add(mesh(new THREE.CylinderGeometry(0.15, 0.2, 2, 8), toon("#6b4a32"), V(PX - 31.5 + i * 11, 1, -14.2), { cast: true }));
      R.add(mesh(new THREE.SphereGeometry(1.2, 16, 12), toon("#4f9a3c"), V(PX - 31.5 + i * 11, 2.6, -14.2), { cast: true }));
    }
    this.ponto = pontoOnibus(); this.ponto.position.set(PX + 4, 0.18, -11.4); R.add(this.ponto);
    this.carro = carroPreto(); this.carro.position.set(PX - 3, 0, -7.2); R.add(this.carro);
    this.truck = caminhao(); this.truck.position.set(PX - 40, 0, -6.8); R.add(this.truck);
    for (let i = 0; i < 26; i++) {
      const d = mesh(box(0.25, 0.06, 0.18), toon(i % 2 ? "#2f6ab0" : "#a8d4f0"), V(PX, -5, 0), { cast: true });
      this.destrocos.push(d); R.add(d);
    }
    // figurantes andando na calçada do fundo
    const looks: Look[] = [
      { shirt: "#c8323f", skin: "#f1c7a0", hat: "cap", hatCol: "#2a2730" },
      { shirt: "#e27aa0", skin: "#c99067", hat: "bun", hair: "#2a1d18", skirt: true },
      { shirt: "#3a6ab0", skin: "#8a5a3a", hat: "curly", hair: "#1a1410" },
      { shirt: "#f2c14e", skin: "#ffe0bf", hat: "hair", hair: "#5a3b2a" },
      { shirt: "#4a8a3a", skin: "#e9b98e", hat: "cap", hatCol: "#c8323f" },
      { shirt: "#7a4ab0", skin: "#b9784a", hat: "bun", hair: "#3a2418", skirt: true },
    ];
    looks.forEach((l, i) => {
      const c = new Char(l);
      this.walkers.push({ c, x0: -16 + i * 6.2, z: -12.6 + (i % 2) * 0.7, sp: 0.95 + (i % 3) * 0.18, dir: i % 2 ? 1 : -1 });
      R.add(c.root);
    });

    // ============ PERSONAGENS ============
    this.elias = new Char(ELIAS); this.lamp = lamparina(); R.add(this.elias.root);
    this.mae = new Char({ shirt: "#7a5aa0", skin: "#a8693e", hat: "bun", hair: "#c8c2b8", skirt: true, scale: 0.95 }); R.add(this.mae.root);
    this.chapeu = new Char({ shirt: "#1d1b22", skin: "#c99067", hat: "top", hatCol: "#141218", collar: true, tie: "#5a2a6a" }); R.add(this.chapeu.root);
  }

  /** pose de tudo no quadro f; devolve o ponto de foco */
  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene): THREE.Vector3 {
    const t = f / FPS, s = shotAt(f);
    const c = camAt(f);
    cam.position.copy(c.pos); cam.up.set(0, 1, 0); cam.lookAt(c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.1; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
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
    const back = (x: number) => { const u = clamp01(x), c1 = 1.9, c3 = c1 + 1; return 1 + c3 * (u - 1) ** 3 + c1 * (u - 1) ** 2; };
    const gest = (t0: number, d = 0.32) => (t < t0 - 0.14 ? 0 : t < t0 ? -0.22 * sm((t - (t0 - 0.14)) / 0.14) : back((t - t0) / d));
    const E = this.elias, M = this.mae, H = this.chapeu;
    const rua = s.id === 5 || s.id === 7 || s.id === 8;
    // relógio: 6:50 no amanhecer, 7:00 nas batidas, 7:01 no estrondo
    const mins = t < T.bate ? 50 + (t - T.dia) * 0.2 : t < T.estrondo ? 60 : 61;
    this.ponteiroM.rotation.z = -(mins / 60) * Math.PI * 2;
    this.ponteiroH.rotation.z = -((6 + mins / 60) / 12) * Math.PI * 2;
    // figurantes
    this.walkers.forEach((w, i) => {
      w.c.root.visible = rua;
      if (!rua) return;
      let x = w.x0 + w.dir * w.sp * t; x = ((x + 24) % 48 + 48) % 48 - 24;
      w.c.root.position.set(PX + x, 0.18, w.z); w.c.root.rotation.y = w.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
      const susto = s.id === 7 && t > T.estrondo + 0.2;
      w.c.pose({ t, walk: susto ? undefined : t * 1.75 * w.sp + i * 0.37, face: susto ? "shock" : i % 3 ? "smile" : "neutral", blink: blink(i + 11),
        armL: susto ? 1.6 : 0.18, armR: susto ? 1.6 : 0.18, hop: susto ? Math.abs(Math.sin(t * 9 + i)) * 0.05 : 0 });
    });
    // padrão: personagens escondidos, cada cena liga o seu
    E.root.visible = !rua || s.id === 7; M.root.visible = s.id === 10; H.root.visible = s.id === 4;
    if (E.hold.children.length && s.id !== 10) E.hold.remove(this.lamp);
    this.carta.visible = s.id <= 2 || s.id >= 9; this.bolinha.visible = s.id === 3;
    this.carro.visible = s.id === 5 || (s.id === 7 && t < T.estrondo + 0.4);
    const material = this.carta.material as THREE.MeshToonMaterial;
    material.map = s.id >= 9 ? TEX_CARTA2 : TEX_CARTA1;

    if (s.id === 1 || s.id === 2 || s.id === 9 || s.id === 11) {
      // Elias na escrivaninha segurando a carta na frente do rosto
      E.root.position.set(0.4, 0, -2.95); E.root.rotation.y = 0;
      const choque = s.id === 1 && t >= T.amanha - 0.05 && t < T.letra;
      const coca = s.id === 2 && t > T.lembra && t < T.frase ? 1 : 0;
      const emo = s.id === 9 && t > T.pediu;
      const face = s.id === 11 ? (t > T.amanhaCedo ? "shock" : "smile") : choque ? "shock" : s.id === 2 ? "neutral" : emo ? "smile" : t > T.letra ? "neutral" : "proud";
      E.root.rotation.y = s.id === 11 ? 0.12 : 0;
      E.pose({ t, face, blink: blink(1), fwdR: 1.15 - coca * 0.3, elbowR: 1.2, fwdL: coca ? 2.6 : 0.9, elbowL: coca ? 1.9 : 1.1, armL: coca ? 0.5 : 0.25,
        lean: choque ? 0.12 * gest(T.amanha, 0.3) : 0, hop: choque && t < T.amanha + 0.3 ? Math.sin(((t - T.amanha + 0.05) / 0.35) * Math.PI) * 0.06 : 0,
        tilt: t > T.letra && t < T.lembra ? 0.12 : coca * Math.sin(t * 6) * 0.08, nod: emo ? 0.08 : 0 });
      E.root.updateMatrixWorld(true);
      if (s.id === 9 && t < T.voltou + 1.85) {
        // a carta reaparece na mesa com um brilho, depois ele pega
        this.carta.position.set(0.3, 0.85 + (1 - clamp01((t - T.voltou) / 0.8)) * 0.4, -2.1); this.carta.rotation.set(-Math.PI / 2, 0, 0.2);
        E.pose({ t, face: "shock", blink: blink(1), fwdR: 0.3, fwdL: 0.3 });
      } else {
        const mao = E.hold.getWorldPosition(V(0, 0, 0));
        this.carta.position.set(mao.x + 0.22, mao.y + 0.12, mao.z + 0.12); this.carta.rotation.set(-0.1, 0, 0.06);
      }
    } else if (s.id === 3) {
      // ri, amassa e joga a bolinha no lixo
      E.root.position.set(0.4, 0, -2.95); E.root.rotation.y = -0.35;
      const ri = Math.abs(Math.sin(t * 11));
      const joga = gest(T.joga + 0.5, 0.35);
      E.pose({ t, face: t < T.joga ? "laugh" : "smile", blink: blink(1), hop: t < T.joga ? ri * 0.04 : 0, lean: t < T.joga ? 0.15 : -joga * 0.1,
        fwdR: 0.6 + joga * 1.6, elbowR: 0.4, armL: 0.3, tilt: t < T.joga ? Math.sin(t * 9) * 0.12 : 0 });
      const k = clamp01((t - (T.joga + 0.6)) / 0.7);
      this.bolinha.position.set(lerp(0.6, -1.3, k), 1.3 + Math.sin(k * Math.PI) * 0.9 - k * 0.8, lerp(-2.6, -2.0, k));
      this.bolinha.rotation.set(t * 8, t * 6, 0);
    } else if (s.id === 4) {
      // amanhecer: Elias acorda com o celular, vira pra janela; o homem de chapéu lá fora
      E.root.position.set(0.9, 0, -2.95); E.root.rotation.y = t < T.voz ? 0 : Math.PI * 0.85;
      E.pose({ t, face: t > T.toca ? "shock" : "neutral", blink: blink(1), fwdR: t > T.numero ? 1.0 : 0.2, elbowR: 0.9, lean: t > T.toca && t < T.toca + 0.4 ? 0.1 : 0 });
      this.celular.position.set(0.9 + (t > T.toca && t < T.voz ? Math.sin(t * 60) * 0.008 : 0), 0.85, -2.0);
      H.root.position.set(1.7, 0, -7.5); H.root.rotation.y = 0;
      H.pose({ t, face: t > T.hora - 0.2 ? "smile" : "neutral", blink: blink(5), mouth: t > T.voz && t < T.janela ? Math.abs(Math.sin(t * 14)) : 0 });
    } else if (s.id === 6) {
      // três batidas: a porta treme; Elias recua e não abre
      const bat = [T.bate + 1.4, T.tres + 0.1, T.tres + 0.45, T.tres + 0.8];
      const tr = bat.reduce((a, b) => (t - b >= 0 && t - b < 0.18 ? (1 - (t - b) / 0.18) : a), 0);
      this.porta.position.set(-3.4 + Math.sin(t * 90) * 0.02 * tr, 0, -4.86 + tr * 0.04);
      E.root.position.set(-2.5, 0, -2.8 + clamp01((t - T.devagar) / 1.2) * 0.9); E.root.rotation.y = 0.35;
      E.pose({ t, face: t > T.naoAbre ? "neutral" : "shock", blink: blink(1), lean: tr * 0.1, armL: 0.3 + tr * 0.4, armR: 0.3 + tr * 0.4, squash: tr * 0.08,
        tilt: t > T.naoAbre ? Math.sin(t * 8) * 0.12 : 0, walk: t > T.devagar && t < T.devagar + 1.2 ? t * 1.3 : undefined, stride: 0.6 });
    } else if (s.id === 7) {
      // estrondo: caminhão atravessa o ponto vazio; Elias olha de longe (na calçada da frente)
      const k = clamp01((t - T.estrondo - 0.3) / 5.5);
      this.truck.position.set(PX - 34 + k * 60, 0, -6.8 + sm((k - 0.5) * 3) * -3.4); this.truck.rotation.y = -sm((k - 0.5) * 3) * 0.35;
      const hit = t - T.atravessou;
      this.ponto.visible = hit < 0.15;
      this.destrocos.forEach((d, i) => {
        if (hit < 0) { d.position.set(PX, -5, 0); return; }
        const a = (i / 26) * Math.PI * 2, v = 2 + (i % 5);
        d.position.set(PX + 4 + Math.cos(a) * v * Math.min(hit, 1.2), Math.max(0.2, 1.2 + 4 * Math.min(hit, 1.2) - 6 * Math.min(hit, 1.2) ** 2), -11.4 + Math.sin(a) * v * 0.5 * Math.min(hit, 1.2));
        d.rotation.set(hit * 7 + i, hit * 5, 0);
      });
      E.root.position.set(PX - 6, 0.18, 3.0); E.root.rotation.y = Math.PI * 0.9;
      E.pose({ t, face: "shock", blink: blink(1), armL: 1.2, armR: 1.2, elbowL: 1.4, elbowR: 1.4, fwdL: 0.8, fwdR: 0.8, lean: 0.12 });
    } else if (s.id === 10) {
      // a mãe orando, luz quente
      M.root.position.set(-3.6, 0, -1.4); M.root.rotation.y = 0.35;
      M.pose({ t, face: "smile", blink: 1, fwdL: 1.25, fwdR: 1.25, elbowL: 1.5, elbowR: 1.5, armL: -0.15, armR: -0.15, nod: 0.18 + Math.sin(t * 1.2) * 0.03 });
      E.root.visible = false;
    }
    if (s.id === 11 || s.id === 10) {
      if (s.id === 11 && !E.hold.children.includes(this.lamp)) E.hold.add(this.lamp);
    }
    return focus;
  }
}

// ------------------------------------------------------------------ câmera
type Cam = { pos: THREE.Vector3; look: THREE.Vector3; fov: number; roll: number };
type Key = { t: number; pos: [number, number, number]; look: [number, number, number]; fov: number; roll?: number };
const KEYS: Record<number, Key[]> = {
  1: [
    { t: 0.0, pos: [0.55, 1.6, -0.9], look: [0.4, 1.5, -2.95], fov: 32 },
    { t: 4.3, pos: [0.5, 1.58, -1.2], look: [0.4, 1.52, -2.95], fov: 28 },
    { t: 4.4, pos: [-0.9, 1.45, -1.0], look: [0.3, 1.45, -2.95], fov: 34, roll: 0.05 },
    { t: 8.6, pos: [-0.8, 1.45, -1.2], look: [0.3, 1.45, -2.95], fov: 30, roll: 0.07 },
  ],
  2: [
    { t: 8.6, pos: [1.6, 1.7, -0.7], look: [0.4, 1.45, -2.95], fov: 36 },
    { t: 11.0, pos: [1.4, 1.65, -0.9], look: [0.4, 1.45, -2.95], fov: 32 },
    { t: 11.1, pos: [0.95, 1.45, -1.3], look: [0.75, 1.35, -2.5], fov: 34 },
    { t: 15.6, pos: [0.92, 1.45, -1.5], look: [0.75, 1.35, -2.5], fov: 28 },
  ],
  3: [
    { t: 15.6, pos: [1.3, 1.5, -0.6], look: [0.4, 1.35, -2.95], fov: 38 },
    { t: 19.2, pos: [1.3, 1.7, -0.3], look: [-0.3, 1.05, -2.6], fov: 50 },
  ],
  4: [
    { t: 19.2, pos: [3.9, 2.45, -3.4], look: [4.4, 2.6, -4.85], fov: 30 },
    { t: 21.9, pos: [4.0, 2.5, -3.7], look: [4.4, 2.6, -4.85], fov: 26 },
    { t: 22.0, pos: [0.9, 1.7, -1.4], look: [0.9, 0.85, -2.0], fov: 36 },
    { t: 24.8, pos: [0.9, 1.6, -1.5], look: [0.9, 0.85, -2.0], fov: 30 },
    { t: 24.9, pos: [1.7, 1.65, -3.6], look: [1.7, 1.7, -7.5], fov: 26 },
    { t: 27.8, pos: [1.7, 1.65, -3.9], look: [1.7, 1.75, -7.5], fov: 22 },
  ],
  5: [
    { t: 27.8, pos: [PX - 0.5, 2.3, 7.0], look: [PX - 3, 1.1, -7.2], fov: 38 },
    { t: 31.3, pos: [PX - 1.2, 2.0, 4.2], look: [PX - 3, 1.0, -7.2], fov: 30 },
    { t: 31.4, pos: [PX + 3.2, 1.25, -2.4], look: [PX - 2.6, 1.3, -7.2], fov: 32 },
    { t: 33.3, pos: [PX + 2.9, 1.25, -2.7], look: [PX - 2.6, 1.3, -7.2], fov: 26 },
  ],
  6: [
    { t: 33.3, pos: [-1.4, 1.55, 0.9], look: [-3.0, 1.4, -4.8], fov: 40 },
    { t: 38.2, pos: [-1.6, 1.55, 0.4], look: [-3.0, 1.3, -4.8], fov: 34 },
    { t: 38.3, pos: [-1.6, 1.5, -0.6], look: [-2.5, 1.45, -2.0], fov: 34 },
    { t: 39.5, pos: [-1.65, 1.5, -0.75], look: [-2.5, 1.45, -1.9], fov: 30 },
  ],
  7: [
    { t: 39.5, pos: [PX - 4, 2.1, 7.5], look: [PX + 1, 1.3, -8], fov: 44 },
    { t: 45.4, pos: [PX - 2, 1.9, 5.8], look: [PX + 3, 1.3, -10], fov: 40 },
    { t: 45.5, pos: [PX + 9, 1.6, -3], look: [PX + 4, 1.4, -11], fov: 40 },
    { t: 47.3, pos: [PX + 8.5, 1.7, -3.5], look: [PX + 4, 1.2, -11], fov: 36 },
    { t: 47.35, pos: [PX - 4.4, 1.55, 1.2], look: [PX - 6, 1.45, 3.0], fov: 32 },
    { t: 48.8, pos: [PX - 4.5, 1.55, 1.1], look: [PX - 6, 1.45, 3.0], fov: 28 },
  ],
  8: [
    { t: 48.8, pos: [PX - 0.5, 2.3, 7.0], look: [PX - 3, 1.1, -7.2], fov: 38 },
    { t: 50.8, pos: [PX - 0.8, 2.2, 5.8], look: [PX - 3, 1.0, -7.2], fov: 33 },
  ],
  9: [
    { t: 50.8, pos: [0.32, 1.55, -1.25], look: [0.3, 0.86, -2.1], fov: 44 },
    { t: 52.5, pos: [0.32, 1.45, -1.4], look: [0.3, 0.86, -2.1], fov: 38 },
    { t: 52.6, pos: [0.55, 1.6, -0.9], look: [0.4, 1.5, -2.95], fov: 30 },
    { t: 56.1, pos: [0.5, 1.58, -1.15], look: [0.4, 1.52, -2.95], fov: 26 },
    { t: 56.2, pos: [1.4, 1.5, -1.0], look: [0.4, 1.5, -2.95], fov: 30, roll: -0.04 },
    { t: 58.4, pos: [1.3, 1.5, -1.2], look: [0.4, 1.5, -2.95], fov: 27, roll: -0.05 },
  ],
  10: [
    { t: 58.4, pos: [-1.6, 1.4, 1.4], look: [-3.6, 1.0, -1.4], fov: 38 },
    { t: 60.6, pos: [-2.2, 1.3, 0.6], look: [-3.6, 1.05, -1.4], fov: 32 },
  ],
  11: [
    { t: 60.6, pos: [0.45, 1.6, -0.9], look: [0.4, 1.5, -2.95], fov: 32 },
    { t: 64.3, pos: [0.55, 1.6, -0.9], look: [0.4, 1.5, -2.95], fov: 32 },
  ],
};
const CUTS = new Set([4.4, 11.1, 22.0, 24.9, 31.4, 38.3, 45.5, 47.35, 52.6, 56.2]);
const KICKS = [T.amanha, T.toca, T.bate + 1.4, T.tres + 0.1, T.tres + 0.45, T.tres + 0.8, T.estrondo + 0.1, T.atravessou];
export const camAt = (f: number): Cam => {
  const t = f / FPS, s = shotAt(f), ks = KEYS[s.id];
  let i = 0;
  while (i < ks.length - 1 && t >= ks[i + 1].t) i++;
  const a = ks[i], b = ks[Math.min(i + 1, ks.length - 1)];
  let u = b.t > a.t ? (t - a.t) / (b.t - a.t) : 0;
  if (CUTS.has(b.t)) u = 0;
  const w = sm(u);
  const L = (x: [number, number, number], y: [number, number, number]) => V(lerp(x[0], y[0], w), lerp(x[1], y[1], w), lerp(x[2], y[2], w));
  const kick = KICKS.reduce((acc, k) => { const d = t - k; return d >= 0 && d < 0.23 ? acc + (1 - d / 0.23) * 0.03 * (Math.round(d * FPS) % 2 ? 1 : -1) : acc; }, 0);
  const pos = L(a.pos, b.pos); pos.x += kick;
  return { pos, look: L(a.look, b.look), fov: lerp(a.fov, b.fov, w), roll: lerp(a.roll ?? 0, b.roll ?? 0, w) };
};
export const focusAt = (f: number, world: CartaWorld): THREE.Vector3 => {
  const s = shotAt(f);
  if (s.id === 5 || s.id === 8) return world.carro.position.clone().add(V(0, 1, 0));
  if (s.id === 10) return world.mae.root.position.clone().add(V(0, 1.4, 0));
  if (s.id === 6 && f / FPS < T.naoAbre) return world.porta.position.clone().add(V(0, 1.3, 0));
  return camAt(f).look.clone();
};
