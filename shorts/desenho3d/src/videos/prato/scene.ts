// "O prato a mais" — 48 s, bonecos 3D. Narração: ElevenLabs "Lendário".
// Casa do avô na origem, casa do estranho em x + X2, rua de noite em x + PX.
import * as THREE from "three";
import { Char, Look } from "../dumont3d/chars";
import { lamparina, ELIAS } from "../elias/personagem";
import {
  FPS, PX, Light, Shot, V, clamp01, sm, lerp, mesh, Palco, montarCasa, montarRua, mesaJantar, prato, cadeira, porta, sentar, lagrimas, piscar, gesto,
  Key, fazerCamera, aplicarCamera, Historia, fazerLegendas,
} from "../comum/base";

const TOTAL = Math.round(48.3 * FPS);
const T = {
  colocava: 0, todo: 3.1, ninguem: 4.22, ria: 5.22, dizia: 7.44, fome: 8.68, ficava: 10.32, vazio: 12.04, trinta: 13.16, porta: 15.28, menino: 17.44,
  comFome: 18.82, sorriu: 19.84, disse: 21.06, senta: 21.8, morreu: 23.52, perdeu: 25.86, bateu: 27.4, comFome2: 30.62, posta: 31.34, maisUm: 33.12,
  homem: 34.7, velho: 35.84, olhou: 38.3, disse2: 39.72, olhos: 40.6, comenta: 42.34, coloca: 45.4,
};
const F = (s: number) => Math.round(s * FPS);
const SHOTS: Shot[] = [
  { id: 1, a: 0, b: F(T.ria), light: "golden" },            // o avô põe o prato a mais
  { id: 2, a: F(T.ria), b: F(T.dizia), light: "golden" },   // a família ri
  { id: 3, a: F(T.dizia), b: F(T.ficava), light: "golden" },// "é pra quem chegar com fome"
  { id: 4, a: F(T.ficava), b: F(T.porta), light: "golden" },// o prato vazio, os anos passando
  { id: 5, a: F(T.porta), b: F(T.menino), light: "golden" },// batem na porta
  { id: 6, a: F(T.menino), b: F(T.sorriu), light: "golden" },// o menino magro
  { id: 7, a: F(T.sorriu), b: F(T.morreu), light: "golden" },// "senta, o prato é seu"
  { id: 8, a: F(T.morreu), b: F(T.perdeu), light: "night" }, // a cadeira vazia do avô
  { id: 9, a: F(T.perdeu), b: F(T.bateu), light: "golden" },  // Elias sozinho na rua
  { id: 10, a: F(T.bateu), b: F(T.posta), light: "golden" }, // bate na porta do estranho
  { id: 11, a: F(T.posta), b: F(T.homem), light: "golden" }, // a mesa posta com um prato a mais
  { id: 12, a: F(T.homem), b: F(T.olhou), light: "golden" }, // "um velho me deu comida"
  { id: 13, a: F(T.olhou), b: F(T.comenta), light: "golden" }, // "você tem os olhos dele"
  { id: 14, a: F(T.comenta), b: TOTAL + 999, light: "golden" }, // Elias come e põe o prato a mais
];
const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
const LEGENDAS: [number, string][] = [
  [0.0, "Seu avô colocava"], [1.2, "um prato a mais"], [2.2, "na mesa."], [3.1, "Todo dia."], [4.22, "Pra ninguém."], [5.22, "A família"], [6.0, "ria dele."], [7.44, "Mas ele dizia:"],
  [8.68, "é pra quem chegar"], [9.5, "com fome."], [10.32, "Por isso o prato"], [11.2, "ficava lá."], [12.04, "Vazio."], [13.16, "Durante trinta anos."], [15.28, "Um dia,"],
  [16.0, "bateram na porta."], [17.44, "Era um menino magro."], [18.82, "Com fome."], [19.84, "Seu avô sorriu."], [21.06, "E disse:"], [21.8, "senta,"], [22.4, "o prato é seu."],
  [23.52, "Anos depois,"], [24.5, "seu avô morreu."], [25.86, "E você perdeu tudo."], [27.4, "Por isso bateu"], [28.4, "na porta"], [29.1, "de um estranho."], [30.62, "Com fome."],
  [31.34, "Porém, a mesa"], [32.2, "já estava posta."], [33.12, "Com um prato a mais."], [34.7, "O homem disse:"], [35.84, "um velho me deu"], [36.8, "comida quando"],
  [37.5, "eu era menino."], [38.3, "Ele olhou pra você."], [39.72, "E disse:"], [40.6, "você tem"], [41.3, "os olhos dele."], [42.34, "Comenta AMÉM"], [43.3, "se você acredita"],
  [44.3, "que o bem volta."], [45.4, "Por isso, coloca"], [46.5, "um prato a mais."],
];

const X2 = 2000;
// lugares na mesa (mesa em x 0.4, z -2.0)
const L = V(-1.2, 0, -2.0), R = V(2.0, 0, -2.0), B1 = V(-0.3, 0, -2.85), B2 = V(0.45, 0, -2.85), B3 = V(1.2, 0, -2.85);
const ASSENTO_C = 0.53;
const LOOKS: Record<string, Look> = {
  avo: { shirt: "#8a5a3a", skin: "#a8693e", hat: "curly", hair: "#ece8e0", mustache: true, collar: true, pants: "#3a2f28" },
  mae: { shirt: "#c8607a", skin: "#a8693e", hat: "bun", hair: "#2a1d18", skirt: true },
  pai: { shirt: "#3a6ab0", skin: "#8a5a3a", hat: "hair", hair: "#1a1410" },
  crianca: { shirt: "#f2c14e", skin: "#a8693e", hat: "curly", hair: "#2a1d18", scale: 0.6 },
  menino: { shirt: "#9a8a70", skin: "#6e432a", hat: "hair", hair: "#1a1410", scale: 0.62, pants: "#5a4a3a" },
  homem: { shirt: "#4a8a5a", skin: "#6e432a", hat: "hair", hair: "#4a4a4a", collar: true },
};

class Mundo {
  root = new THREE.Group(); palco = new Palco();
  avo: Char; mae: Char; pai: Char; crianca: Char; menino: Char; homem: Char; elias: Char; lamp = lamparina();
  porta1 = porta(); porta2 = porta(); pratoR = prato(true); pratoR2 = prato(true); pratoNovo = prato(false); pratos: THREE.Group[] = [];
  lagrH: (t: number, on: boolean) => void; lagrE: (t: number, on: boolean) => void; vela = new THREE.Group();
  cam = fazerCamera(KEYS, CUTS, KICKS, shotAt, [9]);
  constructor() {
    const R0 = this.root;
    R0.add(this.palco.root);
    montarCasa(R0, { parede: "#6a5a7a", sofa: false });
    const casa2 = new THREE.Group(); casa2.position.x = X2; R0.add(casa2);
    montarCasa(casa2, { parede: "#4f6f5a", sofa: false });
    montarRua(R0, false);
    for (const [g, dx] of [[R0, 0], [casa2, 0]] as [THREE.Group, number][]) {
      const m = mesaJantar(); m.position.set(0.4 + dx, 0, -2.0); g.add(m);
      for (const [p, ry] of [[L, Math.PI / 2], [R, -Math.PI / 2], [B1, 0], [B2, 0], [B3, 0]] as [THREE.Vector3, number][]) { const c = cadeira(); c.position.set(p.x - Math.sin(ry) * 0.05, 0, p.z - Math.cos(ry) * 0.05); c.rotation.y = ry; g.add(c); }
    }
    R0.add(this.porta1); casa2.add(this.porta2);
    // pratos da família (casa 1) e do estranho (casa 2)
    for (const [x, z] of [[-0.55, -2.0], [-0.3, -2.35], [0.45, -2.35], [1.2, -2.35]]) { const p = prato(true); p.position.set(x, 0.86, z); R0.add(p); this.pratos.push(p); }
    this.pratoR.position.set(1.35, 0.86, -2.0); R0.add(this.pratoR);
    for (const [x, z] of [[-0.55, -2.0], [-0.3, -2.35]]) { const p = prato(true); p.position.set(x, 0.86, z); casa2.add(p); }
    this.pratoR2.position.set(1.35, 0.86, -2.0); casa2.add(this.pratoR2);
    this.pratoNovo.position.set(1.35, 0.86, -2.0); casa2.add(this.pratoNovo);
    // vela pela memória do avô
    this.vela.add(mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.18, 12), new THREE.MeshToonMaterial({ color: "#f3ead6" }), V(0, 0.09, 0)));
    this.vela.add(mesh(new THREE.ConeGeometry(0.022, 0.06, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.8, 1.1, 0.4) }), V(0, 0.21, 0), { noink: true }));
    this.vela.position.set(-0.5, 0.86, -1.85); R0.add(this.vela);
    this.avo = new Char(LOOKS.avo); this.mae = new Char(LOOKS.mae); this.pai = new Char(LOOKS.pai); this.crianca = new Char(LOOKS.crianca);
    this.menino = new Char(LOOKS.menino); this.homem = new Char(LOOKS.homem); this.elias = new Char(ELIAS);
    for (const c of [this.avo, this.mae, this.pai, this.crianca, this.menino, this.homem, this.elias]) R0.add(c.root);
    this.lagrH = lagrimas(this.homem); this.lagrE = lagrimas(this.elias);
  }
  light = (f: number): Light => {
    const s = shotAt(f), t = f / FPS;
    if (s.id === 4 && t > T.trinta) return Math.floor((t - T.trinta) * 3) % 2 ? "day" : "golden";   // os anos passando
    return s.light;
  };
  desfoqueFundo = (f: number) => (shotAt(f).id === 9 ? 5 : 12);
  foco = (f: number) => {
    const s = shotAt(f);
    if (s.id === 4) return V(1.35, 0.9, -2.0);
    if (s.id === 11) return V(X2 + 1.35, 0.9, -2.0);
    if (s.id === 6) return this.menino.head.getWorldPosition(V(0, 0, 0));
    if (s.id === 5) return V(-3.4, 1.2, -4.86);
    if (s.id === 12 || (s.id === 13 && f / FPS > T.disse2)) return this.homem.head.getWorldPosition(V(0, 0, 0));
    if (s.id <= 3 || s.id === 7 || s.id === 8) return this.avo.head.getWorldPosition(V(0, 0, 0));
    return this.elias.head.getWorldPosition(V(0, 0, 0));
  };
  sentado(c: Char, p: THREE.Vector3, ry: number, dx = 0) {
    const s = c.look.scale ?? 1;
    c.root.position.set(p.x + dx, ASSENTO_C - 0.6 * s, p.z); c.root.rotation.y = ry;
  }
  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = shotAt(f);
    const A = this.avo, M = this.mae, P = this.pai, K = this.crianca, N = this.menino, H = this.homem, E = this.elias;
    const c = this.cam(f);
    const casa1 = s.id <= 8, casa2 = s.id >= 10;
    A.root.visible = s.id <= 7; M.root.visible = s.id === 2 || s.id === 1; P.root.visible = s.id === 2 || s.id === 1; K.root.visible = s.id === 2 || s.id === 1;
    N.root.visible = s.id >= 5 && s.id <= 7; H.root.visible = casa2; E.root.visible = s.id >= 9;
    this.vela.visible = s.id === 8;
    this.pratoR.visible = s.id !== 1 || t > 1.4;
    this.pratoNovo.visible = s.id === 14 && t > T.coloca + 0.6;
    if (E.hold.children.includes(this.lamp)) E.hold.remove(this.lamp);
    // família
    const ri = (c: Char, ry: number, p: THREE.Vector3, i: number) => {
      this.sentado(c, p, ry);
      const rindo = s.id === 2;
      c.pose({ t, face: rindo ? "laugh" : "smile", blink: piscar(f, i), squash: rindo ? Math.abs(Math.sin(t * 11 + i)) * 0.03 : 0, tilt: rindo ? Math.sin(t * 9 + i) * 0.1 : 0,
        fwdR: 0.7, elbowR: 1.3, fwdL: 0.6, elbowL: 1.2, lean: rindo ? 0.1 : 0 });
      sentar(c, 1);
    };
    ri(M, 0, B1, 2); ri(K, 0, B2, 3); ri(P, 0, B3, 4);
    // avô
    if (s.id === 1) {
      // em pé ao lado do lugar vazio, põe o prato e sorri
      A.root.position.set(2.25, 0, -2.85); A.root.rotation.y = -0.35;
      const poe = t < 1.5 ? 1 : 0;
      A.pose({ t, face: "smile", blink: piscar(f, 1), fwdR: poe ? 1.0 : 0.3, elbowR: poe ? 0.5 : 0.3, fwdL: poe ? 1.0 : 0.3, elbowL: poe ? 0.5 : 0.3, lean: poe ? -0.15 : 0 });
    } else if (s.id <= 4) {
      this.sentado(A, L, Math.PI / 2);
      const fala = s.id === 3 && t > T.dizia + 0.2 ? Math.abs(Math.sin(t * 15)) : 0;
      A.pose({ t, face: fala ? "talk" : "smile", mouth: fala, blink: piscar(f, 1), fwdR: s.id === 3 ? 1.2 : 0.7, elbowR: s.id === 3 ? 0.9 : 1.3, armR: s.id === 3 ? 0.4 : 0.18, fwdL: 0.6, elbowL: 1.2, nod: 0.05 });
      sentar(A, 1);
    } else if (s.id === 5 || s.id === 6) {
      // vai até a porta
      const k = clamp01((t - T.porta - 0.6) / 1.4);
      A.root.position.set(lerp(-1.2, -2.6, k), 0, lerp(-2.0, -3.9, k)); A.root.rotation.y = k < 1 ? Math.atan2(-1.4, -1.9) : Math.PI - 0.5;
      A.pose({ t, walk: k > 0 && k < 1 ? t * 1.7 : undefined, face: s.id === 6 ? "smile" : "neutral", blink: piscar(f, 1) });
    } else if (s.id === 7) {
      this.sentado(A, L, Math.PI / 2);
      const fala = t > T.senta - 0.1 && t < T.morreu - 0.3 ? Math.abs(Math.sin(t * 15)) : 0;
      A.pose({ t, face: fala ? "talk" : "smile", mouth: fala, blink: piscar(f, 1), fwdR: 1.0, elbowR: 0.5, armR: 0.5 + gesto(t, T.senta) * 0.3, nod: 0.06 });
      sentar(A, 1);
    }
    // a porta 1
    const abre1 = s.id === 6 ? 1 : s.id === 5 ? sm((t - T.menino + 0.6) / 0.6) : 0;
    const bat = [T.porta + 0.3, T.porta + 0.65, T.porta + 1.0];
    const tr = s.id === 5 ? bat.reduce((a, b) => (t - b >= 0 && t - b < 0.16 ? 1 - (t - b) / 0.16 : a), 0) : 0;
    (this.porta1.userData.folha as THREE.Group).rotation.y = -1.35 * abre1;
    this.porta1.position.set(-3.95 + Math.sin(t * 90) * 0.015 * tr, 0, -4.86);
    // o menino
    if (s.id === 5 || s.id === 6) {
      N.root.position.set(-3.35, 0, -5.45); N.root.rotation.y = 0;
      N.pose({ t, face: s.id === 6 && t > T.comFome ? "neutral" : "shock", blink: piscar(f, 6), fwdL: 0.5, fwdR: 0.5, elbowL: 1.4, elbowR: 1.4, armL: -0.2, armR: -0.2, nod: 0.15, tilt: 0.1 });
    } else if (s.id === 7) {
      const senta = sm((t - T.senta - 0.3) / 0.6);
      const k = clamp01((t - T.sorriu - 0.2) / 1.6);
      if (senta < 0.01) {
        N.root.position.set(lerp(-2.6, R.x + 0.35, k), 0, lerp(-3.6, R.z + 0.5, k)); N.root.rotation.y = Math.atan2(R.x + 0.35 + 2.6, R.z + 0.5 + 3.6);
        N.pose({ t, walk: k > 0 && k < 1 ? t * 2 : undefined, face: "smile", blink: piscar(f, 6) });
      } else {
        this.sentado(N, R, -Math.PI / 2);
        const come = t > T.senta + 1.0 ? Math.abs(Math.sin(t * 5)) : 0;
        N.pose({ t, face: come ? "grin" : "smile", blink: piscar(f, 6), fwdR: 0.9 + come * 0.9, elbowR: 1.2 + come * 0.9, fwdL: 0.7, elbowL: 1.2 });
        sentar(N, senta);
      }
    }
    // ---------------- casa 2 / rua
    if (s.id === 9) {
      const k = clamp01((t - T.perdeu) / (T.bateu - T.perdeu));
      E.root.position.set(PX - 3 + k * 4, 0.18, 3.6); E.root.rotation.y = Math.PI / 2;
      E.pose({ t, walk: t * 1.2, stride: 0.7, face: "neutral", blink: piscar(f, 1), fwdL: 0.25, fwdR: 0.25, elbowL: 1.6, elbowR: 1.6, armL: 0.05, armR: 0.05, nod: 0.3, lean: -0.1 });
    } else if (s.id === 10) {
      // bate na porta do estranho; a porta abre; Elias na soleira
      E.root.position.set(X2 - 3.35, 0, -5.5); E.root.rotation.y = 0;
      const bate = t < T.bateu + 1.4;
      E.pose({ t, face: t > T.comFome2 ? "neutral" : "neutral", blink: piscar(f, 1), fwdR: bate ? 1.4 + Math.abs(Math.sin(t * 9)) * 0.2 : 0.3, elbowR: bate ? 1.3 : 1.2, nod: t > T.comFome2 ? 0.25 : 0.1, fwdL: 0.3, elbowL: 1.5 });
      H.root.position.set(X2 - 2.1, 0, -4.2); H.root.rotation.y = Math.PI + 0.6;
      H.pose({ t, face: "smile", blink: piscar(f, 7), fwdR: 0.8, elbowR: 0.7, armR: 0.6 });
    } else if (s.id >= 11) {
      // Elias senta no lugar a mais, o homem na ponta
      this.sentado(E, V(X2 + R.x, 0, R.z), -Math.PI / 2);
      const come = s.id === 14 && t < T.coloca ? Math.abs(Math.sin(t * 5)) : 0;
      const poe = s.id === 14 && t > T.coloca;
      E.pose({ t, face: s.id === 13 && t > T.olhos ? "neutral" : s.id === 14 ? "smile" : "neutral", blink: s.id === 13 && t > T.olhos + 0.4 ? 1 : piscar(f, 1),
        fwdR: poe ? 1.3 : 0.9 + come * 0.9, elbowR: poe ? 0.5 : 1.2 + come * 0.9, fwdL: 0.7, elbowL: 1.2, nod: s.id === 12 ? 0.08 : 0 });
      sentar(E, 1);
      this.sentado(H, V(X2 + L.x, 0, L.z), Math.PI / 2);
      const fala = (s.id === 12 && t > T.velho - 0.1) || (s.id === 13 && t > T.olhos - 0.1) ? Math.abs(Math.sin(t * 14)) : 0;
      H.pose({ t, face: fala ? "talk" : "smile", mouth: fala, blink: piscar(f, 7), fwdR: s.id === 11 ? 1.1 : 0.7, elbowR: s.id === 11 ? 0.5 : 1.2, armR: s.id === 11 ? 0.6 : 0.2, fwdL: 0.6, elbowL: 1.2, nod: 0.05 });
      sentar(H, 1);
    }
    (this.porta2.userData.folha as THREE.Group).rotation.y = s.id === 10 ? -1.35 * sm((t - T.bateu - 1.5) / 0.6) : 0;
    this.lagrH(t, s.id === 13 && t > T.olhos); this.lagrE(t, s.id === 13 && t > T.olhos + 0.4);
    void casa1;
    aplicarCamera(cam, c);
    this.palco.abajur.position.set(s.id >= 10 ? X2 + 0.4 : 0.4, 2.2, -1.6);
    this.palco.luz(this.light(f), cam, scene, c.look, s.id !== 9);
    if (s.id === 9) this.palco.abajur.intensity = 0;
  }
}

const KEYS: Record<number, Key[]> = {
  1: [
    { t: 0, pos: [2.75, 1.6, -0.5], look: [1.9, 1.15, -2.6], fov: 42 },
    { t: 4.2, pos: [2.7, 1.55, -0.8], look: [1.9, 1.15, -2.6], fov: 38 },
    { t: 4.22, pos: [2.9, 1.25, -0.9], look: [1.6, 0.8, -2.0], fov: 38 },
    { t: 5.22, pos: [2.85, 1.25, -1.0], look: [1.6, 0.8, -2.0], fov: 34 },
  ],
  2: [
    { t: 5.22, pos: [0.45, 2.15, 0.5], look: [0.45, 1.15, -2.8], fov: 46 },
    { t: 7.44, pos: [0.45, 2.1, 0.2], look: [0.45, 1.15, -2.8], fov: 42 },
  ],
  3: [
    { t: 7.44, pos: [0.4, 1.35, -0.9], look: [-1.2, 1.2, -2.0], fov: 36 },
    { t: 10.32, pos: [0.25, 1.35, -1.1], look: [-1.2, 1.22, -2.0], fov: 31 },
  ],
  4: [
    { t: 10.32, pos: [2.3, 1.35, -0.9], look: [1.55, 0.8, -2.0], fov: 40 },
    { t: 12.0, pos: [2.15, 1.3, -1.1], look: [1.5, 0.8, -2.0], fov: 36 },
    { t: 12.04, pos: [1.6, 1.25, -1.35], look: [1.35, 0.86, -2.0], fov: 36 },
    { t: 15.28, pos: [1.55, 1.2, -1.45], look: [1.35, 0.86, -2.0], fov: 30 },
  ],
  5: [
    { t: 15.28, pos: [-1.6, 1.6, -0.4], look: [-3.4, 1.2, -4.86], fov: 44 },
    { t: 17.44, pos: [-1.8, 1.6, -0.9], look: [-3.4, 1.2, -4.86], fov: 40 },
  ],
  6: [
    { t: 17.44, pos: [-3.45, 1.2, -3.1], look: [-3.35, 0.9, -5.45], fov: 38 },
    { t: 19.84, pos: [-3.45, 1.15, -3.4], look: [-3.35, 0.9, -5.45], fov: 33 },
  ],
  7: [
    { t: 19.84, pos: [0.3, 1.35, -1.0], look: [-1.2, 1.2, -2.0], fov: 36 },
    { t: 21.0, pos: [0.2, 1.35, -1.15], look: [-1.2, 1.22, -2.0], fov: 32 },
    { t: 21.06, pos: [1.0, 1.85, 0.6], look: [1.3, 0.95, -2.0], fov: 46 },
    { t: 23.52, pos: [1.1, 1.75, 0.2], look: [1.4, 0.95, -2.0], fov: 42 },
  ],
  8: [
    { t: 23.52, pos: [0.7, 1.75, -0.3], look: [-1.0, 0.9, -2.0], fov: 42 },
    { t: 25.86, pos: [0.5, 1.7, -0.6], look: [-1.0, 0.9, -2.0], fov: 36 },
  ],
  9: [
    { t: 25.86, pos: [PX - 4.5, 1.5, -0.2], look: [PX - 3.0, 1.1, 3.6], fov: 44 },
    { t: 27.4, pos: [PX - 0.5, 1.5, -0.2], look: [PX + 1.0, 1.1, 3.6], fov: 44 },
  ],
  10: [
    { t: 27.4, pos: [X2 - 3.5, 1.55, -1.6], look: [X2 - 3.35, 1.3, -5.3], fov: 42 },
    { t: 30.6, pos: [X2 - 3.5, 1.55, -2.2], look: [X2 - 3.35, 1.35, -5.4], fov: 38 },
    { t: 30.62, pos: [X2 - 3.4, 1.5, -3.4], look: [X2 - 3.35, 1.45, -5.5], fov: 36 },
    { t: 31.34, pos: [X2 - 3.4, 1.5, -3.6], look: [X2 - 3.35, 1.45, -5.5], fov: 33 },
  ],
  11: [
    { t: 31.34, pos: [X2 + 0.5, 1.85, 0.9], look: [X2 + 0.6, 0.9, -2.0], fov: 44 },
    { t: 33.1, pos: [X2 + 0.6, 1.75, 0.5], look: [X2 + 0.8, 0.9, -2.0], fov: 40 },
    { t: 33.12, pos: [X2 + 1.65, 1.3, -1.25], look: [X2 + 1.35, 0.88, -2.0], fov: 38 },
    { t: 34.7, pos: [X2 + 1.6, 1.25, -1.35], look: [X2 + 1.35, 0.88, -2.0], fov: 33 },
  ],
  12: [
    { t: 34.7, pos: [X2 + 0.4, 1.35, -0.9], look: [X2 - 1.2, 1.22, -2.0], fov: 36 },
    { t: 38.3, pos: [X2 + 0.25, 1.35, -1.1], look: [X2 - 1.2, 1.24, -2.0], fov: 31 },
  ],
  13: [
    { t: 38.3, pos: [X2 + 0.5, 1.35, -1.1], look: [X2 + 2.0, 1.22, -2.0], fov: 34 },
    { t: 40.5, pos: [X2 + 0.65, 1.35, -1.25], look: [X2 + 2.0, 1.24, -2.0], fov: 30 },
    { t: 40.6, pos: [X2 + 0.3, 1.35, -1.2], look: [X2 - 1.2, 1.24, -2.0], fov: 32 },
    { t: 42.34, pos: [X2 + 0.2, 1.35, -1.3], look: [X2 - 1.2, 1.25, -2.0], fov: 28 },
  ],
  14: [
    { t: 42.34, pos: [X2 + 0.6, 1.4, -0.9], look: [X2 + 2.0, 1.15, -2.0], fov: 38 },
    { t: 48.3, pos: [X2 + 0.75, 1.35, -1.1], look: [X2 + 1.9, 1.1, -2.0], fov: 34 },
  ],
};
const CUTS = [4.22, 12.04, 21.06, 30.62, 33.12, 40.6];
const KICKS = [T.porta + 0.3, T.porta + 0.65, T.porta + 1.0];

export const PRATO: Historia = {
  TOTAL, FLASHES: [F(T.morreu), F(T.bateu)], legendaAt: fazerLegendas(LEGENDAS),
  criar: () => { const m = new Mundo(); return { root: m.root, update: (f, c, s) => m.update(f, c, s), foco: m.foco, light: m.light, desfoqueFundo: m.desfoqueFundo }; },
};
