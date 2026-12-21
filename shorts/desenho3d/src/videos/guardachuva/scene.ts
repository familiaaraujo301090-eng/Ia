// "O guarda-chuva" — 42 s, bonecos 3D. Narração: ElevenLabs "Lendário".
// Tudo no ponto de ônibus da rua (x + PX): sol, depois temporal; flashback da avó com o bebê.
import * as THREE from "three";
import { Char } from "../dumont3d/chars";
import { lamparina, ELIAS } from "../elias/personagem";
import {
  FPS, PX, Light, Shot, V, clamp01, sm, lerp, mesh, textoTex, toonTex, Palco, montarRua, Figurantes, Chuva, guardaChuva, piscar,
  Key, fazerCamera, aplicarCamera, Historia, fazerLegendas, ASSENTO,
} from "../comum/base";

const TOTAL = Math.round(42.6 * FPS);
const T = {
  deu: 0, disse: 3.3, precisar: 4.28, riu: 6.26, azul: 7.36, embora: 8.94, guardou: 10.78, cinco: 12.38, temporal: 14.76, correndo: 17.24,
  molhado: 18.46, menos: 20.08, cabo: 21.46, nome: 23.92, seu: 25.5, letra: 26.66, perdeu: 28.5, ponto: 31.2, hospital: 33.0, nasceu: 34.54,
  comenta: 36.28, amanha: 40.44,
};
const F = (s: number) => Math.round(s * FPS);
const SHOTS: Shot[] = [
  { id: 1, a: 0, b: F(T.disse), light: "day" },
  { id: 2, a: F(T.disse), b: F(T.riu), light: "day" },
  { id: 3, a: F(T.riu), b: F(T.embora), light: "day" },
  { id: 4, a: F(T.embora), b: F(T.cinco), light: "day" },
  { id: 5, a: F(T.cinco), b: F(T.temporal), light: "storm" },
  { id: 6, a: F(T.temporal), b: F(T.menos), light: "storm" },
  { id: 7, a: F(T.menos), b: F(T.cabo), light: "storm" },
  { id: 8, a: F(T.cabo), b: F(T.perdeu), light: "storm" },
  { id: 9, a: F(T.perdeu), b: F(T.comenta), light: "storm" },
  { id: 10, a: F(T.comenta), b: TOTAL + 999, light: "storm" },
];
const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
const LEGENDAS: [number, string][] = [
  [0.0, "Um estranho"], [0.6, "te deu um"], [1.1, "guarda-chuva"], [2.0, "num dia de sol."], [3.3, "Ele disse:"], [4.28, "você vai precisar."], [6.26, "Você riu."], [7.36, "O céu estava azul."],
  [8.94, "Mas ele já tinha"], [9.9, "ido embora."], [10.78, "Por isso"], [11.4, "você guardou."], [12.38, "Às cinco da tarde,"], [13.6, "o céu fechou."], [14.76, "E caiu o maior"],
  [15.9, "temporal do ano."], [17.24, "Todo mundo correndo."], [18.46, "Todo mundo molhado."], [20.08, "Menos você."], [21.46, "Porém, quando"], [22.4, "você olhou o cabo..."],
  [23.92, "Tinha um nome escrito."], [25.5, "O seu nome."], [26.66, "Com a letra"], [27.5, "da sua avó."], [28.5, "Ela perdeu esse"], [29.6, "guarda-chuva"], [30.4, "há trinta anos."],
  [31.2, "Nesse mesmo"], [31.9, "ponto de ônibus."], [33.0, "Voltando"], [33.6, "do hospital."], [34.54, "No dia em que"], [35.3, "você nasceu."], [36.28, "Comenta AMÉM"],
  [37.3, "se você acredita"], [38.2, "que nada se perde"], [39.3, "nas mãos de Deus."], [40.44, "E amanhã, talvez..."],
];
const ETIQUETA = textoTex(256, 96, "#f3ead6", [{ txt: "Elias", y: 66, font: "italic 700 54px Georgia, serif", cor: "#24306a" }]);

const EP = V(PX + 2.4, 0.18, -10.2);    // Elias no ponto
const SP = V(PX + 3.55, 0.18, -10.5);   // o estranho

class Mundo {
  root = new THREE.Group(); palco = new Palco(); fig: Figurantes; chuva: Chuva; manta = new THREE.Group();
  corredores: Char[] = [];
  elias: Char; estranho: Char; avo: Char; bebe: Char; gc = guardaChuva("#c8323f"); gcAvo = guardaChuva("#c8323f"); etiqueta: THREE.Mesh; lamp = lamparina();
  cam = fazerCamera(KEYS, CUTS, KICKS, shotAt);
  constructor() {
    const R = this.root;
    R.add(this.palco.root);
    montarRua(R);
    this.fig = new Figurantes(R); this.chuva = new Chuva(R);
    for (const l of [{ shirt: "#e0703a", skin: "#f1c7a0", hat: "cap" as const, hatCol: "#2a2730" }, { shirt: "#3aa0a0", skin: "#8a5a3a", hat: "bun" as const, hair: "#1a1410", skirt: true },
      { shirt: "#f2c14e", skin: "#c99067", hat: "hair" as const, hair: "#3a2418" }, { shirt: "#c8323f", skin: "#6e432a", hat: "curly" as const, hair: "#1a1410" }]) { const c = new Char(l); this.corredores.push(c); R.add(c.root); }
    this.elias = new Char(ELIAS); R.add(this.elias.root);
    this.estranho = new Char({ shirt: "#1d1b22", skin: "#c99067", hat: "top", hatCol: "#141218", collar: true, tie: "#5a2a6a" }); R.add(this.estranho.root);
    this.avo = new Char({ shirt: "#7a5aa0", skin: "#a8693e", hat: "bun", hair: "#3a2a22", skirt: true, scale: 0.95 }); R.add(this.avo.root);
    this.bebe = new Char({ shirt: "#bfe2f5", skin: "#a8693e", hat: "hair", hair: "#2a1d18", scale: 0.32 }); R.add(this.bebe.root);
    R.add(this.gc, this.gcAvo, this.manta);
    const mt = mesh(new THREE.CapsuleGeometry(0.13, 0.22, 6, 14), new THREE.MeshToonMaterial({ color: "#bfe2f5" }), V(0, 0, 0), { cast: true }); mt.rotation.z = Math.PI / 2 - 0.3; this.manta.add(mt);
    this.etiqueta = mesh(new THREE.PlaneGeometry(0.1, 0.038), toonTex(ETIQUETA), V(0, 0.2, 0.017), { noink: true });
    this.gc.add(this.etiqueta);
    const et2 = mesh(new THREE.PlaneGeometry(0.1, 0.038), toonTex(ETIQUETA), V(0, 0.2, 0.017), { noink: true }); this.gcAvo.add(et2);
  }
  light = (f: number): Light => shotAt(f).light;
  desfoqueFundo = (f: number) => (shotAt(f).id === 6 ? 5 : 12);
  foco = (f: number) => {
    const s = shotAt(f);
    if (s.id === 8 && f / FPS > T.nome - 0.1) return this.etiqueta.getWorldPosition(V(0, 0, 0));
    if (s.id === 9) return this.avo.head.getWorldPosition(V(0, 0, 0));
    if (s.id === 2) return this.estranho.head.getWorldPosition(V(0, 0, 0));
    return this.elias.head.getWorldPosition(V(0, 0, 0));
  };
  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = shotAt(f), E = this.elias, S = this.estranho, A = this.avo, B = this.bebe;
    let c = this.cam(f);
    const chove = s.id >= 6;
    const flash = s.id === 9 ? false : false;
    void flash;
    this.fig.update(t, f, s.id !== 9 && s.id !== 8, s.id === 6 || s.id === 7 || s.id === 10 ? 2.3 : 1);
    E.root.visible = s.id !== 9;
    this.corredores.forEach((c, i) => {
      const on = s.id === 6 && t > T.temporal + 0.6;
      c.root.visible = on;
      if (!on) return;
      const x = PX - 9 + ((t - T.temporal) * (3.2 + i * 0.35) + i * 2.3) % 15;
      c.root.position.set(x, 0.18, -12.6 + (i % 2) * 0.9 + (i > 1 ? 1.4 : 0)); c.root.rotation.y = Math.PI / 2;
      c.pose({ t, walk: t * 3.2 + i * 0.3, stride: 1.4, face: "shock", blink: 0, fwdL: 2.6, fwdR: 2.6, elbowL: 2.0, elbowR: 2.0, armL: 0.5, armR: 0.5, lean: -0.18 });
    }); S.root.visible = s.id <= 3 || (s.id === 10 && t > T.amanha); A.root.visible = s.id === 9; B.root.visible = s.id === 9;
    this.gcAvo.visible = s.id === 9; this.manta.visible = s.id === 9;
    // ---------------- Elias
    let aberto = 0, naMao = true, debaixo = false;
    if (s.id <= 4) {
      const vira = s.id === 4 ? sm((t - T.embora) / 0.5) : 0;
      E.root.position.copy(EP); E.root.rotation.y = Math.PI / 2 - vira * 0.6;
      const ri = s.id === 3 && t < T.azul;
      const pega = t > 1.5;
      E.pose({ t, face: ri ? "laugh" : s.id === 3 ? "smile" : s.id === 4 ? "neutral" : "smile", blink: piscar(f, 1), fwdR: pega ? (s.id === 4 && t > T.guardou ? 0.3 : 0.9) : 0.3, elbowR: pega ? 1.2 : 0.3,
        squash: ri ? Math.abs(Math.sin(t * 11)) * 0.03 : 0, tilt: ri ? Math.sin(t * 9) * 0.1 : s.id === 4 ? 0.12 : 0, nod: s.id === 3 && t > T.azul ? -0.35 : 0 });
      naMao = pega;
    } else if (s.id === 5) {
      E.root.position.copy(EP); E.root.rotation.y = 0.2;
      E.pose({ t, face: "shock", blink: piscar(f, 1), fwdR: 0.3, elbowR: 0.4, nod: -0.4 });
    } else {
      // chuva: guarda-chuva aberto, calmo
      E.root.position.copy(EP); E.root.rotation.y = s.id === 10 ? 0.15 : 0.1;
      aberto = s.id === 6 ? sm((t - (T.menos - 0.8)) / 0.5) : 1;
      debaixo = true;
      const olhaCabo = s.id === 8;
      E.pose({ t, face: s.id === 8 && t > T.seu ? "shock" : s.id === 10 && t > T.amanha ? "shock" : "smile", blink: piscar(f, 1), fwdR: 1.0, elbowR: 1.5, armR: 0.1, fwdL: olhaCabo ? 0.9 : 0.3, elbowL: olhaCabo ? 1.3 : 0.4,
        nod: olhaCabo ? 0.35 : 0, tilt: Math.sin(t * 1.3) * 0.04 });
    }
    E.root.updateMatrixWorld(true);
    const maoE = E.hold.getWorldPosition(V(0, 0, 0));
    // ---------------- o estranho
    if (S.root.visible) {
      if (s.id === 10) {
        S.root.position.set(PX - 3.5, 0.18, -12.8); S.root.rotation.y = 0.5;
        S.pose({ t, face: "smile", blink: piscar(f, 5) });
      } else {
        const sai = s.id === 3 ? sm((t - T.azul - 0.4) / 1.0) : 0;
        S.root.position.set(SP.x + sai * 6, 0.18, SP.z); S.root.rotation.y = sai > 0.02 ? Math.PI / 2 : -Math.PI / 2;
        const fala = (t > T.disse + 0.1 && t < T.riu - 0.2) ? Math.abs(Math.sin(t * 15)) : 0;
        S.pose({ t, walk: sai > 0.02 && sai < 1 ? t * 2 : undefined, face: fala > 0 ? "talk" : "smile", mouth: fala, blink: piscar(f, 5), fwdR: t < 1.6 ? 1.0 : 0.2, elbowR: t < 1.6 ? 0.6 : 0.3, nod: 0.05 });
        S.root.visible = sai < 0.99;
      }
    }
    S.root.updateMatrixWorld(true);
    // ---------------- guarda-chuva
    const abrir = this.gc.userData.abrir as (s: number) => void;
    this.gc.visible = s.id !== 9;
    if (!naMao) {
      // ainda com o estranho
      this.gc.position.copy(S.hold.getWorldPosition(V(0, 0, 0))); this.gc.rotation.set(0, 0, 0.15); abrir(0);
    } else if (debaixo) {
      this.gc.position.copy(maoE).add(V(0, -0.08, 0)); this.gc.rotation.set(0, Math.PI + 0.3, 0); abrir(aberto);
    } else {
      this.gc.position.copy(maoE); this.gc.rotation.set(0, 0, s.id === 4 && t > T.guardou ? Math.PI - 0.2 : 0.15); abrir(0);
    }
    // ---------------- flashback: a avó com o bebê, o guarda-chuva esquecido no banco
    if (s.id === 9) {
      const sai = sm((t - T.hospital) / 1.6);
      A.root.position.set(PX + 3.4 + sai * 3.5, 0.18, -10.6 + sai * 0.3); A.root.rotation.y = sai > 0.02 ? Math.PI / 2 : 0.1;
      A.pose({ t, walk: sai > 0.02 && sai < 1 ? t * 1.6 : undefined, face: "smile", blink: piscar(f, 3), fwdL: 1.1, fwdR: 1.1, elbowL: 1.6, elbowR: 1.6, armL: -0.2, armR: -0.2, nod: 0.25 });
      A.root.updateMatrixWorld(true);
      const fr = V(Math.sin(A.root.rotation.y), 0, Math.cos(A.root.rotation.y));
      const colo = A.root.position.clone().addScaledVector(fr, 0.27).add(V(0, 1.02, 0));
      this.manta.position.copy(colo); this.manta.rotation.set(0, A.root.rotation.y, 0);
      B.root.position.copy(colo).addScaledVector(fr, 0.05).add(V(0, -0.32, 0)); B.root.rotation.set(0, A.root.rotation.y, 0);
      B.pose({ t, face: t > T.nasceu ? "smile" : "neutral", blink: t > T.nasceu ? 0 : 1 });
      this.gcAvo.position.set(PX + 4.5, ASSENTO + 0.02, -11.35); this.gcAvo.rotation.set(0, 0, Math.PI / 2); (this.gcAvo.userData.abrir as (s: number) => void)(0);
    }
    // ---------------- câmera: close do cabo segue a etiqueta
    if (s.id === 8 && t > T.nome - 0.05) {
      const et = this.etiqueta.getWorldPosition(V(0, 0, 0));
      const n = V(0, 0, 1).applyQuaternion(this.etiqueta.getWorldQuaternion(new THREE.Quaternion()));
      const d = t > T.letra ? 0.24 : 0.32;
      c = { pos: et.clone().addScaledVector(n, d).add(V(0, 0.02, 0)), look: et, fov: 34, roll: 0 };
    }
    aplicarCamera(cam, c);
    this.palco.luz(s.light, cam, scene, c.look, false);
    this.chuva.update(t, cam.position, chove);
    // relâmpago
    const rel = t - T.temporal;
    if (rel > 0 && rel < 0.3) this.palco.hemi.intensity += 2.5 * (1 - rel / 0.3);
  }
}

const KEYS: Record<number, Key[]> = {
  1: [
    { t: 0, pos: [PX + 3.0, 1.5, -6.6], look: [PX + 3.0, 1.2, -10.5], fov: 40 },
    { t: 3.3, pos: [PX + 3.0, 1.5, -7.2], look: [PX + 3.0, 1.25, -10.5], fov: 36 },
  ],
  2: [
    { t: 3.3, pos: [PX + 1.4, 1.6, -9.4], look: [PX + 3.55, 1.45, -10.5], fov: 34 },
    { t: 6.26, pos: [PX + 1.55, 1.6, -9.55], look: [PX + 3.55, 1.47, -10.5], fov: 30 },
  ],
  3: [
    { t: 6.26, pos: [PX + 4.0, 1.55, -9.6], look: [PX + 2.4, 1.45, -10.5], fov: 34 },
    { t: 7.3, pos: [PX + 3.9, 1.55, -9.7], look: [PX + 2.4, 1.47, -10.5], fov: 31 },
    { t: 7.36, pos: [PX + 2.6, 1.4, -8.6], look: [PX + 1.6, 9, -15], fov: 56 },
    { t: 8.94, pos: [PX + 2.6, 1.4, -8.6], look: [PX + 1.4, 10, -15], fov: 52 },
  ],
  4: [
    { t: 8.94, pos: [PX + 6.2, 1.55, -7.4], look: [PX + 3.4, 1.2, -10.5], fov: 42 },
    { t: 12.38, pos: [PX + 5.8, 1.55, -7.8], look: [PX + 3.0, 1.2, -10.5], fov: 38 },
  ],
  5: [
    { t: 12.38, pos: [PX + 2.9, 0.95, -7.6], look: [PX + 2.4, 2.3, -10.5], fov: 48 },
    { t: 14.76, pos: [PX + 2.85, 0.95, -7.9], look: [PX + 2.4, 2.4, -10.5], fov: 44 },
  ],
  6: [
    { t: 14.76, pos: [PX - 2, 2.6, 1.0], look: [PX + 2, 1.2, -10], fov: 48 },
    { t: 17.2, pos: [PX - 1, 2.4, -1.0], look: [PX + 2, 1.2, -10], fov: 44 },
    { t: 17.24, pos: [PX - 6, 1.4, -9.0], look: [PX - 1, 1.2, -13], fov: 44 },
    { t: 19.6, pos: [PX - 4, 1.4, -8.6], look: [PX + 1, 1.2, -12], fov: 42 },
    { t: 19.65, pos: [PX + 2.4, 1.6, -7.0], look: [PX + 2.4, 1.5, -10.5], fov: 40 },
    { t: 20.08, pos: [PX + 2.4, 1.6, -7.2], look: [PX + 2.4, 1.5, -10.5], fov: 38 },
  ],
  7: [
    { t: 20.08, pos: [PX + 2.4, 1.55, -8.0], look: [PX + 2.4, 1.55, -10.5], fov: 38 },
    { t: 21.46, pos: [PX + 2.4, 1.55, -8.4], look: [PX + 2.4, 1.55, -10.5], fov: 34 },
  ],
  8: [
    { t: 21.46, pos: [PX + 3.3, 1.5, -9.0], look: [PX + 2.5, 1.2, -10.4], fov: 36 },
    { t: 23.9, pos: [PX + 3.2, 1.45, -9.2], look: [PX + 2.5, 1.15, -10.4], fov: 32 },
    { t: 28.5, pos: [PX + 3.2, 1.45, -9.2], look: [PX + 2.5, 1.15, -10.4], fov: 32 },
  ],
  9: [
    { t: 28.5, pos: [PX + 3.6, 1.55, -8.6], look: [PX + 3.4, 1.3, -10.6], fov: 38 },
    { t: 31.1, pos: [PX + 3.6, 1.55, -8.9], look: [PX + 3.4, 1.3, -10.6], fov: 34 },
    { t: 31.2, pos: [PX - 1.5, 1.8, -6.0], look: [PX + 4, 1.2, -10.8], fov: 44 },
    { t: 34.5, pos: [PX - 0.5, 1.8, -6.4], look: [PX + 5.5, 1.2, -10.6], fov: 42 },
    { t: 34.54, pos: [PX + 8.6, 1.45, -9.4], look: [PX + 6.9, 1.2, -10.3], fov: 30 },
    { t: 36.28, pos: [PX + 8.4, 1.42, -9.55], look: [PX + 6.9, 1.2, -10.3], fov: 26 },
  ],
  10: [
    { t: 36.28, pos: [PX + 2.4, 1.6, -7.6], look: [PX + 2.4, 1.6, -10.5], fov: 36 },
    { t: 42.6, pos: [PX + 2.4, 1.6, -8.2], look: [PX + 2.2, 1.6, -10.5], fov: 34 },
  ],
};
const CUTS = [7.36, 17.24, 19.65, 31.2, 34.54];
const KICKS = [T.temporal];

export const GUARDACHUVA: Historia = {
  TOTAL, FLASHES: [F(T.temporal), F(T.perdeu)], legendaAt: fazerLegendas(LEGENDAS),
  criar: () => { const m = new Mundo(); return { root: m.root, update: (f, c, s) => m.update(f, c, s), foco: m.foco, light: m.light, desfoqueFundo: m.desfoqueFundo }; },
};
void clamp01; void lerp;
