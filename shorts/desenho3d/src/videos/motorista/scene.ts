// "O motorista que esperava" — 40 s, bonecos 3D. Narração: ElevenLabs "Lendário".
// Tudo na rua (x + PX), no ponto de ônibus; Elias é o motorista. Flashback de dez anos atrás no fim de tarde.
import * as THREE from "three";
import { Char, Look } from "../dumont3d/chars";
import { ELIAS } from "../elias/personagem";
import {
  FPS, PX, Light, Shot, V, clamp01, sm, eo, lerp, Palco, montarRua, Figurantes, onibus, sentar, lagrimas, piscar, ASSENTO,
  Key, fazerCamera, aplicarCamera, Historia, fazerLegendas,
} from "../comum/base";

const TOTAL = Math.round(40.3 * FPS);
const T = {
  parava: 0, todo: 2.62, trinta: 3.62, ninguem: 4.96, xingavam: 6.24, perguntaram: 7.98, disse: 9.94, dez: 10.86, senhora: 13.2, retrovisor: 15.5,
  embora: 17.06, filho: 18.08, tempo: 20.48, espero: 21.94, correu: 23.92, ela: 27.22, subiu: 28.32, olhou: 29.44, disse2: 30.66, perdoo: 31.54,
  chorou: 32.7, semEsperar: 34.04, comenta: 35.86, todoDia: 38.7,
};
const F = (s: number) => Math.round(s * FPS);
const SHOTS: Shot[] = [
  { id: 1, a: 0, b: F(T.ninguem), light: "day" },            // o ônibus para no ponto vazio; o motorista olha o relógio
  { id: 2, a: F(T.ninguem), b: F(T.xingavam), light: "day" },// o ponto vazio pela janela
  { id: 3, a: F(T.xingavam), b: F(T.disse), light: "day" },  // os passageiros reclamam
  { id: 4, a: F(T.disse), b: F(T.senhora), light: "day" },   // "há dez anos, eu não esperei"
  { id: 5, a: F(T.senhora), b: F(T.retrovisor), light: "golden" }, // flashback: a senhora corre atrás do ônibus
  { id: 6, a: F(T.retrovisor), b: F(T.embora), light: "golden" },  // pelo retrovisor
  { id: 7, a: F(T.embora), b: F(T.filho), light: "golden" },       // o ônibus vai embora
  { id: 8, a: F(T.filho), b: F(T.espero), light: "golden" },       // ela sozinha no ponto
  { id: 9, a: F(T.espero), b: F(T.correu), light: "day" },         // "desde então, eu espero"
  { id: 10, a: F(T.correu), b: F(T.subiu), light: "day" },         // alguém corre pro ponto: era ela
  { id: 11, a: F(T.subiu), b: F(T.chorou), light: "day" },         // ela sobe e perdoa
  { id: 12, a: F(T.chorou), b: F(T.semEsperar), light: "day" },    // o motorista chora
  { id: 13, a: F(T.semEsperar), b: F(T.comenta), light: "day" },   // vai embora sem esperar
  { id: 14, a: F(T.comenta), b: F(T.todoDia), light: "day" },      // o motorista sorri pra câmera
  { id: 15, a: F(T.todoDia), b: TOTAL + 999, light: "day" },       // e para de novo no ponto vazio (emenda)
];
const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
const LEGENDAS: [number, string][] = [
  [0.0, "Um motorista parava"], [1.3, "num ponto vazio."], [2.62, "Todo dia."], [3.62, "Trinta segundos."], [4.96, "Ninguém subia."], [6.24, "Os passageiros"],
  [7.0, "xingavam."], [7.98, "Por isso"], [8.6, "perguntaram por quê."], [9.94, "Ele disse:"], [10.86, "há dez anos,"], [11.9, "eu não esperei."], [13.2, "Uma senhora correu"],
  [14.3, "atrás do ônibus."], [15.5, "Eu vi pelo"], [16.2, "retrovisor."], [17.06, "E fui embora."], [18.08, "Ela ia ver o filho"], [19.3, "pela última vez."],
  [20.48, "Mas não chegou"], [21.2, "a tempo."], [21.94, "Desde então,"], [22.9, "eu espero."], [23.92, "Porém, naquele dia,"], [25.4, "alguém correu"], [26.4, "pro ponto."],
  [27.22, "Era ela."], [28.32, "Ela subiu."], [29.44, "Olhou pra ele."], [30.66, "E disse:"], [31.54, "eu te perdoo."], [32.7, "O motorista chorou."], [34.04, "E foi embora"],
  [34.9, "sem esperar."], [35.86, "Comenta PERDÃO"], [36.9, "se você precisa"], [37.8, "perdoar alguém."], [38.7, "Porque todo dia..."],
];

const BZ = -8.4, PARADO = PX + 4.6;
const LOOK_SENHORA: Look = { shirt: "#5a4a8a", skin: "#a8693e", hat: "bun", hair: "#e0dcd4", skirt: true, scale: 0.95 };
const LOOK_SENHORA_JOVEM: Look = { shirt: "#5a4a8a", skin: "#a8693e", hat: "bun", hair: "#5a5a5a", skirt: true, scale: 0.95 };
const LOOKS_PASS: Look[] = [
  { shirt: "#c8323f", skin: "#f1c7a0", hat: "cap", hatCol: "#2a2730" },
  { shirt: "#e27aa0", skin: "#c99067", hat: "bun", hair: "#2a1d18", skirt: true },
  { shirt: "#4a8a3a", skin: "#8a5a3a", hat: "hair", hair: "#1a1410" },
];

class Mundo {
  root = new THREE.Group(); palco = new Palco(); fig: Figurantes; bus = onibus();
  elias: Char; senhora: Char; jovem: Char; pass: Char[] = []; lagrE: (t: number, on: boolean) => void; lagrS: (t: number, on: boolean) => void; lagrJ: (t: number, on: boolean) => void;
  cam = fazerCamera(KEYS, CUTS, KICKS, shotAt, [5, 7, 13]);
  constructor() {
    const R = this.root;
    R.add(this.palco.root);
    montarRua(R);
    this.fig = new Figurantes(R);
    R.add(this.bus);
    this.elias = new Char(ELIAS); this.bus.add(this.elias.root);
    LOOKS_PASS.forEach((l) => { const c = new Char(l); this.pass.push(c); this.bus.add(c.root); });
    this.senhora = new Char(LOOK_SENHORA); R.add(this.senhora.root);
    this.jovem = new Char(LOOK_SENHORA_JOVEM); R.add(this.jovem.root);
    this.lagrE = lagrimas(this.elias); this.lagrS = lagrimas(this.senhora); this.lagrJ = lagrimas(this.jovem);
  }
  light = (f: number): Light => shotAt(f).light;
  desfoqueFundo = (f: number) => ([1, 5, 7, 10, 13, 15].includes(shotAt(f).id) ? 5 : 12);
  foco = (f: number) => {
    const s = shotAt(f), t = f / FPS;
    if (s.id === 3) return this.pass[0].head.getWorldPosition(V(0, 0, 0));
    if (s.id === 5 || s.id === 6 || s.id === 7 || s.id === 8) return this.jovem.head.getWorldPosition(V(0, 0, 0));
    if (s.id === 10 || (s.id === 11 && t > T.olhou && t < T.perdoo + 0.6)) return this.senhora.head.getWorldPosition(V(0, 0, 0));
    if (s.id === 2) return V(PX + 4, 1.0, -11.4);
    return this.elias.head.getWorldPosition(V(0, 0, 0));
  };
  busX(t: number, s: Shot) {
    if (s.id === 1) return lerp(PX - 16, PARADO, eo(t / 2.4));
    if (s.id === 15) return lerp(PX - 16, PARADO, eo((t - T.todoDia) / 1.6));
    if (s.id >= 5 && s.id <= 7) { const u = t - T.senhora; return PARADO + 0.5 * 0.35 * u * u + (s.id === 7 ? (t - T.embora) * 4 : 0); }
    if (s.id === 8) return PX + 60;
    if (s.id === 13) { const u = t - T.semEsperar - 0.3; return u < 0 ? PARADO : PARADO + 0.5 * 2.2 * u * u; }
    return PARADO;
  }
  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = shotAt(f), E = this.elias, S = this.senhora, J = this.jovem;
    const flash = s.id >= 5 && s.id <= 8;
    this.fig.update(t, f, !flash || s.id === 7, 1);
    this.bus.position.set(this.busX(t, s), 0, BZ);
    this.bus.updateMatrixWorld(true);
    // motorista (dentro do ônibus, coordenadas do ônibus)
    E.root.position.set(4.0, 1.42 - 0.6, -0.6); E.root.rotation.set(0, Math.PI / 2, 0);
    const relogio = s.id === 1 && t > T.todo + 0.2;
    const fala = (s.id === 4 && t > T.dez - 0.1) || (s.id === 9) ? Math.abs(Math.sin(t * 14)) : 0;
    const chora = s.id === 12 || (s.id === 11 && t > T.perdoo + 0.4);
    const viraPraEla = s.id === 11 || s.id === 12 || s.id === 14;
    E.root.rotation.y = Math.PI / 2 + (viraPraEla ? 0.7 : s.id === 3 ? 0.9 : s.id === 2 ? -0.6 : 0);
    E.pose({ t, face: fala ? "talk" : chora ? "neutral" : s.id === 14 ? "smile" : s.id === 3 ? "neutral" : "neutral", mouth: fala, blink: chora && t > T.chorou + 0.3 ? 1 : piscar(f, 1),
      fwdL: relogio ? 1.5 : 1.2, elbowL: relogio ? 1.7 : 0.8, fwdR: 1.2, elbowR: 0.8, nod: relogio ? 0.25 : s.id === 4 || s.id === 9 ? 0.12 : 0, tilt: s.id === 9 ? -0.08 : 0 });
    sentar(E, 1);
    this.lagrE(t, chora);
    // passageiros (sentados, olhando pra frente; na cena 3 reclamam)
    this.pass.forEach((c, i) => {
      c.root.visible = !flash;
      c.root.position.set(-0.7 - i * 1.66, 1.42 - 0.6, -0.6); c.root.rotation.y = Math.PI / 2;
      const brava = s.id === 3;
      const pergunta = s.id === 3 && i === 0 && t > T.perguntaram;
      const m = brava ? Math.abs(Math.sin(t * 13 + i)) : 0;
      c.pose({ t, face: brava ? (pergunta ? "talk" : "shock") : s.id >= 11 ? "smile" : "neutral", mouth: m, blink: piscar(f, i + 3), armL: brava && !pergunta ? 0.9 + Math.sin(t * 6 + i) * 0.3 : 0.2, armR: brava ? 0.9 + Math.sin(t * 7 + i) * 0.3 : 0.2,
        elbowL: brava ? 1.4 : 0.3, elbowR: brava ? 1.4 : 0.3, lean: pergunta ? -0.2 : 0 });
      sentar(c, 1);
    });
    // a senhora no presente
    S.root.visible = s.id >= 10 && s.id <= 14;
    if (s.id === 10) {
      const k = clamp01((t - T.correu) / 3.0);
      S.root.position.set(lerp(PX - 6, PARADO - 0.6, sm(k)), 0.18, -10.95); S.root.rotation.y = k < 1 ? Math.PI / 2 : 0;
      S.pose({ t, walk: k < 1 ? t * 2.6 : undefined, stride: 1.2, face: k < 1 ? "shock" : "neutral", blink: piscar(f, 5), fwdL: 0.8, fwdR: 0.8, elbowL: 1.4, elbowR: 1.4, lean: k < 1 ? -0.15 : 0 });
    } else if (s.id >= 11) {
      // dentro do ônibus, em pé ao lado do motorista
      this.bus.add(S.root);
      S.root.position.set(3.4, 0.95, 0.4); S.root.rotation.y = Math.PI - 0.7;
      const falaS = s.id === 11 && t > T.disse2 && t < T.chorou - 0.2 ? Math.abs(Math.sin(t * 13)) : 0;
      const mao = t > T.perdoo - 0.3;
      S.pose({ t, face: falaS ? "talk" : "smile", mouth: falaS, blink: piscar(f, 5), fwdR: mao ? 1.25 : 0.3, elbowR: mao ? 0.5 : 0.3, armR: mao ? 0.2 : 0.18, nod: 0.1 });
    }
    if (s.id < 11 && S.root.parent !== this.root) this.root.add(S.root);
    this.lagrS(t, s.id === 11 && t > T.disse2);
    // a senhora de dez anos atrás
    J.root.visible = flash;
    if (s.id === 5 || s.id === 6) {
      const bx = this.busX(t, s);
      const x = Math.min(bx - 7.5, PX - 4 + (t - T.senhora) * 2.6);
      J.root.position.set(x, 0.18, -9.9); J.root.rotation.y = Math.PI / 2;
      J.pose({ t, walk: t * 2.8, stride: 1.25, face: "shock", blink: 0, fwdR: 2.4, elbowR: 0.4, armR: 0.3, fwdL: 0.8, elbowL: 1.4, lean: -0.15 });
    } else if (s.id === 7) {
      J.root.position.set(PX - 4 + (T.embora - T.senhora) * 2.6, 0.18, -9.9); J.root.rotation.y = Math.PI / 2;
      J.pose({ t, face: "shock", blink: piscar(f, 5), fwdR: lerp(2.4, 0.3, sm((t - T.embora) / 0.7)), elbowR: 0.4, armL: 0.3, nod: 0.1 });
    } else if (s.id === 8) {
      const senta = sm((t - T.tempo + 0.4) / 0.6);
      J.root.position.set(PX + 3.6, lerp(0.18, ASSENTO - 0.6 * 0.95, senta), lerp(-10.6, -11.45, senta)); J.root.rotation.y = 0.15;
      J.pose({ t, face: "neutral", blink: t > T.tempo ? 1 : piscar(f, 5), fwdL: 0.9, fwdR: 0.9, elbowL: 1.8, elbowR: 1.8, nod: 0.35 });
      sentar(J, senta);
    }
    this.lagrJ(t, s.id === 8);
    // câmera: planos dentro do ônibus seguem o ônibus
    const c = this.cam(f);
    if ([1, 2, 3, 4, 9, 11, 12, 14].includes(s.id) && !(s.id === 1 && t < T.todo)) {
      c.pos.add(V(this.bus.position.x - PARADO, 0, 0)); c.look.add(V(this.bus.position.x - PARADO, 0, 0));
    }
    aplicarCamera(cam, c);
    this.palco.luz(s.light, cam, scene, c.look, false);
  }
}

// pontos dentro do ônibus parado (centro do ônibus em x PARADO, z BZ; motorista em x +4.0, z -0.6)
const DX = PARADO, DZ = BZ;
const k = (x: number, y: number, z: number): [number, number, number] => [DX + x, y, DZ + z];
const KEYS: Record<number, Key[]> = {
  1: [
    { t: 0, pos: [PX - 3.0, 1.6, -12.7], look: [PX + 5, 1.5, -9.0], fov: 46 },
    { t: 2.6, pos: [PX - 2.6, 1.6, -12.8], look: [PX + 5.5, 1.5, -9.0], fov: 44 },
    { t: 2.62, pos: k(5.9, 2.35, -0.55), look: k(4.0, 2.2, -0.6), fov: 34 },
    { t: 4.96, pos: k(5.8, 2.33, -0.6), look: k(4.0, 2.2, -0.6), fov: 30 },
  ],
  2: [
    { t: 4.96, pos: k(3.7, 2.45, -0.2), look: [PX + 4, 0.9, -11.4], fov: 40 },
    { t: 6.24, pos: k(3.7, 2.45, -0.3), look: [PX + 4, 0.9, -11.4], fov: 36 },
  ],
  3: [
    { t: 6.24, pos: k(3.4, 2.5, 0.7), look: k(-2.5, 2.0, -0.6), fov: 44 },
    { t: 7.9, pos: k(3.2, 2.5, 0.6), look: k(-2.5, 2.0, -0.6), fov: 40 },
    { t: 7.98, pos: k(1.0, 2.4, 0.4), look: k(-0.7, 2.25, -0.6), fov: 36 },
    { t: 9.94, pos: k(0.9, 2.4, 0.35), look: k(-0.7, 2.25, -0.6), fov: 32 },
  ],
  4: [
    { t: 9.94, pos: k(5.9, 2.35, -0.3), look: k(4.0, 2.25, -0.6), fov: 32 },
    { t: 13.2, pos: k(5.75, 2.35, -0.4), look: k(4.0, 2.27, -0.6), fov: 27 },
  ],
  5: [
    { t: 13.2, pos: [PX - 7, 1.6, -13.0], look: [PX + 1, 1.2, -9.6], fov: 46 },
    { t: 15.5, pos: [PX - 3, 1.6, -13.0], look: [PX + 5, 1.2, -9.6], fov: 44 },
  ],
  6: [
    { t: 15.5, pos: [PX + 9.0, 2.3, -10.0], look: [PX - 4, 1.1, -10.0], fov: 26 },
    { t: 17.06, pos: [PX + 10.0, 2.3, -10.0], look: [PX - 3, 1.1, -10.0], fov: 26 },
  ],
  7: [
    { t: 17.06, pos: [PX - 0.5, 1.3, -7.6], look: [PX + 2.2, 1.2, -9.9], fov: 42 },
    { t: 18.08, pos: [PX - 0.2, 1.3, -7.8], look: [PX + 2.4, 1.2, -9.9], fov: 38 },
  ],
  8: [
    { t: 18.08, pos: [PX + 1.0, 1.6, -6.6], look: [PX + 3.8, 1.1, -11.0], fov: 42 },
    { t: 20.4, pos: [PX + 1.6, 1.5, -7.6], look: [PX + 3.7, 1.1, -11.2], fov: 38 },
    { t: 20.48, pos: [PX + 3.75, 1.35, -9.6], look: [PX + 3.6, 1.25, -11.45], fov: 34 },
    { t: 21.94, pos: [PX + 3.75, 1.32, -9.8], look: [PX + 3.6, 1.25, -11.45], fov: 30 },
  ],
  9: [
    { t: 21.94, pos: k(5.85, 2.35, -0.5), look: k(4.0, 2.25, -0.6), fov: 30 },
    { t: 23.92, pos: k(5.75, 2.35, -0.55), look: k(4.0, 2.27, -0.6), fov: 26 },
  ],
  10: [
    { t: 23.92, pos: [PX - 7.5, 1.5, -12.8], look: [PX - 3, 1.2, -10.6], fov: 44 },
    { t: 27.2, pos: [PX - 1.5, 1.5, -12.8], look: [PX + 3.8, 1.2, -10.6], fov: 44 },
    { t: 27.22, pos: [PX + 4.6, 1.5, -9.8], look: [PX + 4.0, 1.4, -10.95], fov: 40 },
    { t: 28.32, pos: [PX + 4.55, 1.5, -9.85], look: [PX + 4.0, 1.42, -10.95], fov: 35 },
  ],
  11: [
    { t: 28.32, pos: k(4.9, 2.5, 1.0), look: k(3.8, 2.2, -0.2), fov: 44 },
    { t: 29.4, pos: k(4.8, 2.5, 0.9), look: k(3.8, 2.2, -0.2), fov: 40 },
    { t: 29.44, pos: k(4.6, 2.2, -0.25), look: k(3.4, 2.15, 0.4), fov: 40 },
    { t: 32.7, pos: k(4.55, 2.2, -0.25), look: k(3.4, 2.17, 0.4), fov: 35 },
  ],
  12: [
    { t: 32.7, pos: k(5.85, 2.35, -0.4), look: k(4.0, 2.25, -0.6), fov: 30 },
    { t: 34.04, pos: k(5.75, 2.35, -0.45), look: k(4.0, 2.27, -0.6), fov: 26 },
  ],
  13: [
    { t: 34.04, pos: [PX + 2.0, 1.6, -13.0], look: [PX + 6, 1.6, -8.6], fov: 46 },
    { t: 35.86, pos: [PX + 2.0, 1.6, -13.0], look: [PX + 14, 1.6, -8.6], fov: 46 },
  ],
  14: [
    { t: 35.86, pos: k(5.9, 2.35, -0.1), look: k(4.0, 2.25, -0.4), fov: 38 },
    { t: 38.7, pos: k(5.8, 2.35, -0.2), look: k(4.0, 2.25, -0.4), fov: 34 },
  ],
  15: [
    { t: 38.7, pos: [PX - 3.0, 1.6, -12.7], look: [PX + 5, 1.5, -9.0], fov: 46 },
    { t: 40.3, pos: [PX - 2.8, 1.6, -12.75], look: [PX + 5.3, 1.5, -9.0], fov: 45 },
  ],
};
const CUTS = [2.62, 7.98, 20.48, 27.22, 29.44];
const KICKS = [T.perdoo];

export const MOTORISTA: Historia = {
  TOTAL, FLASHES: [F(T.senhora), F(T.espero), F(T.ela)], legendaAt: fazerLegendas(LEGENDAS),
  criar: () => { const m = new Mundo(); return { root: m.root, update: (f, c, s) => m.update(f, c, s), foco: m.foco, light: m.light, desfoqueFundo: m.desfoqueFundo }; },
};
