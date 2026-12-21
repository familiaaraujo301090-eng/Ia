// "A ligação do pai" — 44 s, bonecos 3D. Narração: ElevenLabs "Lendário".
// Tudo de noite na casa: quarto à direita (cama em x 4.4), sala à esquerda (sofá em x -3.6).
import * as THREE from "three";
import { Char, toon } from "../dumont3d/chars";
import { lamparina, ELIAS } from "../elias/personagem";
import {
  FPS, Light, Shot, V, clamp01, sm, lerp, mesh, box, glow, textoTex, unlit, Palco, montarCasa, cama, sentar, lagrimas, piscar, gesto,
  Key, fazerCamera, aplicarCamera, Historia, fazerLegendas,
} from "../comum/base";

const TOTAL = Math.round(44.2 * FPS);
const T = {
  ligou: 0, nome: 3.1, pai: 5.04, morreu: 5.8, atendeu: 8.22, voz: 11.26, filho: 13.12, riu: 15.54, repetiu: 16.92, agora: 17.7, favor: 18.7,
  levantou: 20.16, sala: 21.4, trinta: 23.08, teto: 24.66, cima: 26.56, correu: 28.18, nenhuma: 30.3, msg: 31.22, anos: 32.98, aberto: 34.56,
  dizia: 36.38, cuidar: 37.48, comenta: 39.66, tres: 42.18,
};
const F = (s: number) => Math.round(s * FPS);
const SHOTS: Shot[] = [
  { id: 1, a: 0, b: F(T.nome), light: "night" },          // quarto escuro, celular acende
  { id: 2, a: F(T.nome), b: F(T.morreu), light: "night" }, // tela: "Pai"
  { id: 3, a: F(T.morreu), b: F(T.atendeu), light: "night" }, // Elias acorda deitado
  { id: 4, a: F(T.atendeu), b: F(T.repetiu), light: "night" }, // sentado na cama, celular no ouvido
  { id: 5, a: F(T.repetiu), b: F(T.levantou), light: "night" }, // close: agora, por favor
  { id: 6, a: F(T.levantou), b: F(T.trinta), light: "night" }, // levanta e vai pra sala
  { id: 7, a: F(T.trinta), b: F(T.correu), light: "night" },   // trinta segundos... o teto desaba
  { id: 8, a: F(T.correu), b: F(T.nenhuma), light: "night" },  // olha o celular
  { id: 9, a: F(T.nenhuma), b: F(T.aberto), light: "night" },  // tela: nenhuma ligação / mensagem antiga
  { id: 10, a: F(T.aberto), b: F(T.cuidar), light: "night" },  // rosto, lágrima
  { id: 11, a: F(T.cuidar), b: F(T.comenta), light: "night" }, // tela: "Eu sempre vou cuidar de você."
  { id: 12, a: F(T.comenta), b: TOTAL + 999, light: "golden" }, // Elias com a lamparina; o celular toca de novo
];
const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
const LEGENDAS: [number, string][] = [
  [0.0, "Seu pai morto"], [0.92, "te ligou às"], [1.71, "três da manhã."], [3.1, "O nome dele"], [3.71, "apareceu na tela."], [5.04, "Pai."], [5.8, "Mas ele morreu"], [6.81, "faz dois anos."], [8.22, "Você atendeu"], [9.76, "tremendo."], [11.26, "E ouviu"], [11.88, "a voz dele."], [13.12, "Filho, sai"], [13.92, "do quarto agora."], [15.54, "Você riu"], [15.99, "de nervoso."], [16.92, "Porém ele repetiu."], [17.7, "Agora."], [18.7, "Por favor."], [20.16, "Por isso"], [20.47, "você levantou."], [21.4, "E foi"], [21.89, "pra sala."], [23.08, "Trinta segundos"], [24.07, "depois..."], [24.66, "O teto do"], [25.17, "seu quarto desabou."], [26.56, "Em cima"], [27.02, "da sua cama."], [28.18, "Você correu"], [29.0, "pro celular."], [30.3, "Nenhuma ligação."], [30.76, "Nenhuma."], [31.22, "Só uma mensagem"], [32.2, "antiga."], [32.98, "De dois anos atrás."], [34.56, "Que você nunca"], [35.5, "tinha aberto."], [36.38, "Ela dizia:"], [37.48, "Eu sempre vou"], [38.5, "cuidar de você."], [39.66, "Comenta PAI"], [40.6, "se você sente"], [41.3, "falta do seu."], [42.18, "Porque às três"], [43.1, "da manhã..."],
];

// telas do celular
const fonte = (p: number, w = 700) => `${w} ${p}px Helvetica, Arial`;
const TELA_PAI = textoTex(180, 320, "#16204a", [
  { txt: "chamada recebida", y: 60, font: fonte(13), cor: "#9fb4e8" }, { txt: "Pai", y: 120, font: fonte(46, 800), cor: "#ffffff" }, { txt: "03:00", y: 160, font: fonte(18), cor: "#cfd8f0" },
  { txt: "●", y: 290, font: fonte(46), cor: "#e04848" },
]);
const TELA_VAZIA = textoTex(180, 320, "#f2f2f4", [
  { txt: "Recentes", y: 46, font: fonte(20, 800), cor: "#1a1a1a" }, { txt: "Nenhuma", y: 150, font: fonte(22, 800), cor: "#6a6a72" }, { txt: "ligação", y: 178, font: fonte(22, 800), cor: "#6a6a72" },
]);
const TELA_MSG1 = textoTex(180, 320, "#f2f2f4", [
  { txt: "Pai", y: 46, font: fonte(22, 800), cor: "#1a1a1a" }, { txt: "há 2 anos", y: 70, font: fonte(12), cor: "#8a8a92" },
  { txt: "1 mensagem", y: 160, font: fonte(18, 800), cor: "#2f6ab0" }, { txt: "não lida", y: 184, font: fonte(18, 800), cor: "#2f6ab0" },
]);
const TELA_MSG2 = textoTex(180, 320, "#f2f2f4", [
  { txt: "Pai", y: 46, font: fonte(22, 800), cor: "#1a1a1a" }, { txt: "há 2 anos", y: 70, font: fonte(12), cor: "#8a8a92" },
  { txt: "Eu sempre", y: 140, font: fonte(20, 800), cor: "#1f2a5a" }, { txt: "vou cuidar", y: 166, font: fonte(20, 800), cor: "#1f2a5a" }, { txt: "de você.", y: 192, font: fonte(20, 800), cor: "#1f2a5a" },
  { txt: "❤", y: 236, font: fonte(24), cor: "#c8323f" },
]);

const BED = V(4.4, 0, -3.8);
const SALA = V(-1.9, 0, -1.4);

class Mundo {
  root = new THREE.Group(); palco = new Palco();
  elias: Char; lamp = lamparina(); fone = new THREE.Group(); tela: THREE.Mesh; telaLuz = new THREE.PointLight("#8ab4ff", 0, 3.5, 1.5);
  bloco = new THREE.Group(); poeira: THREE.Mesh[] = []; buraco: THREE.Mesh; lagr: (t: number, on: boolean) => void;
  fone2 = new THREE.Group();
  cam = fazerCamera(KEYS, CUTS, KICKS, shotAt, [6]);
  constructor() {
    const R = this.root;
    R.add(this.palco.root, this.telaLuz);
    montarCasa(R, { parede: "#4d5f80" });
    const c = cama("#7a3a4a"); c.position.copy(BED); R.add(c);
    R.add(mesh(box(0.55, 0.6, 0.45), toon("#6a4228"), V(5.6, 0.3, -4.4), { cast: true }));
    this.palco.abajur.position.set(1.1, 1.35, -2.3);
    // bloco do teto que desaba (começa colado no teto)
    const conc = toon("#8a8278");
    this.bloco.add(mesh(box(1.9, 0.22, 2.2), conc, V(0, 0, 0), { cast: true }));
    for (let i = 0; i < 7; i++) this.bloco.add(mesh(box(0.35 + (i % 3) * 0.15, 0.18, 0.3 + (i % 2) * 0.2), conc, V(-0.8 + i * 0.27, 0.1, -0.7 + ((i * 37) % 10) / 7), { cast: true }));
    this.bloco.position.set(BED.x, 4.08, BED.z); R.add(this.bloco);
    this.buraco = mesh(box(1.9, 0.02, 2.2), new THREE.MeshBasicMaterial({ color: "#0a0a10" }), V(BED.x, 4.19, BED.z), { noink: true }); R.add(this.buraco);
    const pm = new THREE.MeshBasicMaterial({ color: "#c8c0b4", transparent: true, opacity: 0.5, depthWrite: false });
    for (let i = 0; i < 16; i++) { const p = mesh(new THREE.SphereGeometry(0.25, 10, 8), pm, V(0, -9, 0), { noink: true }); this.poeira.push(p); R.add(p); }
    // celular (orientado à mão a cada quadro)
    this.fone.add(mesh(box(0.11, 0.012, 0.21), toon("#141418"), V(0, 0, 0)));
    this.tela = mesh(new THREE.PlaneGeometry(0.095, 0.185), unlit(TELA_PAI), V(0, 0.008, 0), { noink: true }); this.tela.rotation.x = -Math.PI / 2; this.fone.add(this.tela);
    R.add(this.fone);
    this.fone2.add(mesh(box(0.11, 0.012, 0.21), toon("#141418"), V(0, 0, 0)));
    const t2 = mesh(new THREE.PlaneGeometry(0.095, 0.185), unlit(TELA_PAI), V(0, 0.008, 0), { noink: true }); t2.rotation.x = -Math.PI / 2; this.fone2.add(t2);
    R.add(this.fone2);
    this.elias = new Char(ELIAS); R.add(this.elias.root);
    this.lagr = lagrimas(this.elias);
  }
  light = (f: number): Light => shotAt(f).light;
  desfoqueFundo = () => 12;
  foco = (f: number) => {
    const s = shotAt(f);
    if (s.id === 2 || s.id === 9 || s.id === 11) return this.fone.position.clone();
    if (s.id === 7) return V(BED.x, 1.0, BED.z);
    return this.elias.head.getWorldPosition(V(0, 0, 0));
  };
  update(f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = shotAt(f), E = this.elias;
    let c = this.cam(f);
    E.root.visible = true; E.root.rotation.set(0, 0, 0); this.fone2.visible = false;
    if (E.hold.children.includes(this.lamp) && s.id !== 12) E.hold.remove(this.lamp);
    // ---------------- Elias
    let segura = false; // celular na mão?
    if (s.id <= 3) {
      // deitado de costas na cama, cabeça no travesseiro
      E.root.position.set(BED.x, 0.6, BED.z + 0.86); E.root.rotation.set(-Math.PI / 2, 0, 0);
      E.pose({ t, face: s.id === 3 ? "shock" : "neutral", blink: s.id === 3 ? piscar(f, 1) : 1, armL: 0.1, armR: 0.1 });
    } else if (s.id === 4 || s.id === 5) {
      E.root.position.set(BED.x - 0.65, 0, BED.z + 0.4); E.root.rotation.y = -Math.PI / 2;
      const treme = Math.sin(t * 40) * 0.025;
      const ri = t > T.riu && t < T.repetiu;
      E.pose({ t, face: ri ? "laugh" : s.id === 5 ? "shock" : "neutral", blink: piscar(f, 1), fwdR: 2.5, elbowR: 2.4, armR: 0.35, fwdL: 0.5, elbowL: 1.0,
        tilt: 0.15 + treme + (ri ? Math.sin(t * 10) * 0.06 : 0), lean: s.id === 5 ? 0.05 * gesto(t, T.agora) + 0.05 * gesto(t, T.favor) : 0, squash: ri ? Math.abs(Math.sin(t * 11)) * 0.03 : 0 });
      sentar(E, 1);
      segura = true;
    } else if (s.id === 6) {
      // levanta e vai pra sala
      const k = clamp01((t - T.levantou - 0.4) / (T.trinta - T.levantou - 0.6));
      const de = V(BED.x - 0.65, 0, BED.z + 0.4), ate = SALA;
      E.root.position.set(lerp(de.x, ate.x, k), 0, lerp(de.z, ate.z, sm(k)));
      E.root.rotation.y = k < 1 ? Math.atan2(ate.x - de.x, ate.z - de.z) : Math.PI / 2;
      const lev = sm((t - T.levantou) / 0.4);
      E.pose({ t, walk: k > 0 && k < 1 ? t * 2.2 : undefined, stride: 1.1, face: "shock", blink: piscar(f, 1), fwdR: 0.9, elbowR: 1.3 });
      sentar(E, 1 - lev);
      segura = true;
    } else if (s.id >= 7 && s.id <= 11) {
      E.root.position.copy(SALA); E.root.rotation.y = Math.PI / 2 - 0.15;
      const olha = s.id >= 8;
      E.pose({ t, face: s.id === 7 && t > T.teto ? "shock" : olha ? (s.id >= 10 ? "neutral" : "shock") : "neutral", blink: s.id === 10 && t > T.dizia - 0.5 ? 1 : piscar(f, 1),
        fwdR: olha ? 1.35 : 0.9, elbowR: olha ? 1.25 : 1.3, armL: s.id === 7 && t > T.teto ? 0.9 : 0.2, fwdL: s.id === 7 && t > T.teto ? 0.8 : 0, elbowL: s.id === 7 && t > T.teto ? 1.4 : 0.25,
        nod: olha ? 0.22 : 0, hop: s.id === 7 && t > T.teto && t < T.teto + 0.3 ? Math.sin((t - T.teto) / 0.3 * Math.PI) * 0.06 : 0 });
      segura = true;
    } else {
      // final: Elias com a lamparina na sala, o celular acende de novo na outra mão
      E.root.position.set(-1.4, 0, -1.6); E.root.rotation.y = 0.1;
      E.pose({ t, face: t > T.tres ? "shock" : "smile", blink: piscar(f, 1), fwdR: 1.15, elbowR: 1.2, fwdL: 0.9, elbowL: 1.4, armL: 0.25, nod: Math.sin(t * 1.5) * 0.03 });
      if (!E.hold.children.includes(this.lamp)) E.hold.add(this.lamp);
    }
    E.root.updateMatrixWorld(true);
    this.lagr(t, s.id === 10 || s.id === 11);
    // ---------------- celular
    const cabeca = E.head.getWorldPosition(V(0, 0, 0));
    const tocando = s.id <= 2 || (s.id === 12 && t > T.tres);
    const mat = this.tela.material as THREE.MeshBasicMaterial;
    mat.map = s.id <= 6 ? TELA_PAI : s.id === 8 || (s.id === 9 && t < T.msg) ? TELA_VAZIA : s.id === 9 || (s.id === 10 && t < T.cuidar) ? TELA_MSG1 : TELA_MSG2;
    if (segura) {
      const mao = E.hold.getWorldPosition(V(0, 0, 0));
      const dir = cabeca.clone().sub(mao).normalize();
      this.fone.position.copy(mao).addScaledVector(dir, 0.09).add(V(0, 0.03, 0));
      const up = V(0, 1, 0), zA = up.clone().addScaledVector(dir, -up.dot(dir)).normalize().negate(), xA = dir.clone().cross(zA);
      this.fone.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(xA, dir, zA));
    } else if (s.id <= 3) {
      this.fone.position.set(5.6, 0.61, -4.3 + (tocando ? Math.sin(t * 70) * 0.004 : 0)); this.fone.rotation.set(0, 0.3, 0);
    } else this.fone.visible = false;
    this.fone.visible = s.id !== 12;
    if (s.id === 12) {
      // o outro celular na mão esquerda (o mesmo, acendendo de novo)
      E.armL.tip.getWorldPosition(this.fone2.position);
      this.fone2.position.y -= 0.04;
      this.fone2.quaternion.setFromUnitVectors(V(0, 1, 0), cam.position.clone().sub(this.fone2.position).normalize());
      this.fone2.visible = t > T.tres - 0.1;
    }
    const lp = this.fone2.visible ? this.fone2.position : this.fone.position;
    this.telaLuz.position.copy(lp).add(V(0, 0.15, 0));
    this.telaLuz.intensity = tocando ? 2.5 + Math.sin(t * 8) * 0.8 : s.id >= 8 && s.id <= 11 ? 1.4 : 0;
    // ---------------- teto
    const q = t - T.teto;
    const yb = q < 0 ? 4.08 : Math.max(0.78, 4.08 - 0.5 * 18 * q * q);
    this.bloco.position.set(BED.x, s.id >= 7 ? yb : 4.08, BED.z);
    this.bloco.rotation.set(q > 0 ? Math.min(0.12, q * 0.4) : 0, 0, q > 0 ? Math.min(0.08, q * 0.3) : 0);
    this.buraco.visible = q > 0;
    this.poeira.forEach((p, i) => {
      const u = q - 0.42;
      if (s.id !== 7 || u < 0) { p.position.set(0, -9, 0); return; }
      const a = (i / 16) * Math.PI * 2, r = Math.min(1.5, u * 2.2) * (0.6 + (i % 3) * 0.3);
      p.position.set(BED.x + Math.cos(a) * r, 0.8 + u * 0.6 + (i % 4) * 0.15, BED.z + Math.sin(a) * r);
      p.scale.setScalar(0.6 + u * 1.2); (p.material as THREE.MeshBasicMaterial).opacity = Math.max(0, 0.55 - u * 0.15);
    });
    // ---------------- câmera POV no celular (telas)
    if (s.id === 9 || s.id === 11) {
      const fp = this.fone.position.clone(), dir = cabeca.clone().sub(fp).normalize();
      const pos = fp.clone().addScaledVector(dir, 0.3);
      c = { pos, look: fp, fov: 34 - clamp01((t - (s.id === 9 ? T.nenhuma : T.cuidar)) / 3) * 6, roll: 0 };
    }
    aplicarCamera(cam, c);
    this.palco.luz(s.light, cam, scene, c.look);
    this.palco.sky.position.copy(cam.position);
  }
}

const KEYS: Record<number, Key[]> = {
  1: [
    { t: 0, pos: [3.1, 1.55, -1.9], look: [4.9, 0.75, -4.1], fov: 42 },
    { t: 3.1, pos: [3.3, 1.45, -2.3], look: [5.0, 0.7, -4.2], fov: 36 },
  ],
  2: [
    { t: 3.1, pos: [5.55, 1.05, -3.95], look: [5.6, 0.61, -4.3], fov: 38 },
    { t: 5.0, pos: [5.57, 0.95, -4.05], look: [5.6, 0.61, -4.3], fov: 32 },
    { t: 5.04, pos: [5.6, 0.85, -4.18], look: [5.6, 0.61, -4.3], fov: 34 },
    { t: 5.8, pos: [5.6, 0.83, -4.2], look: [5.6, 0.61, -4.3], fov: 30 },
  ],
  3: [
    { t: 5.8, pos: [4.0, 2.15, -3.0], look: [4.4, 0.75, -4.45], fov: 40 },
    { t: 8.22, pos: [4.1, 2.0, -3.3], look: [4.4, 0.75, -4.45], fov: 34 },
  ],
  4: [
    { t: 8.22, pos: [1.65, 1.35, -2.6], look: [3.75, 1.15, -3.4], fov: 42 },
    { t: 11.2, pos: [1.9, 1.35, -2.8], look: [3.75, 1.2, -3.4], fov: 38 },
    { t: 11.26, pos: [2.25, 1.45, -3.05], look: [3.75, 1.4, -3.4], fov: 38 },
    { t: 16.92, pos: [2.4, 1.45, -3.1], look: [3.75, 1.42, -3.4], fov: 33 },
  ],
  5: [
    { t: 16.92, pos: [2.35, 1.5, -3.25], look: [3.75, 1.45, -3.4], fov: 34, roll: 0.05 },
    { t: 20.16, pos: [2.5, 1.5, -3.3], look: [3.75, 1.45, -3.4], fov: 28, roll: 0.07 },
  ],
  6: [
    { t: 20.16, pos: [1.6, 1.7, 1.6], look: [3.6, 1.0, -3.2], fov: 44 },
    { t: 23.08, pos: [0.4, 1.7, 1.9], look: [-1.9, 1.1, -1.4], fov: 44 },
  ],
  7: [
    { t: 23.08, pos: [1.2, 1.75, 0.6], look: [4.4, 1.6, -3.8], fov: 48 },
    { t: 24.6, pos: [1.5, 1.75, 0.3], look: [4.4, 1.5, -3.8], fov: 44 },
    { t: 26.56, pos: [2.3, 1.6, -1.3], look: [4.4, 0.8, -3.8], fov: 42 },
    { t: 28.18, pos: [2.4, 1.6, -1.5], look: [4.4, 0.8, -3.8], fov: 38 },
  ],
  8: [
    { t: 28.18, pos: [0.4, 1.45, -0.2], look: [-1.9, 1.3, -1.4], fov: 40 },
    { t: 30.3, pos: [0.2, 1.45, -0.4], look: [-1.9, 1.32, -1.4], fov: 36 },
  ],
  9: [{ t: 30.3, pos: [0, 0, 0], look: [0, 0, 0], fov: 34 }, { t: 34.56, pos: [0, 0, 0], look: [0, 0, 0], fov: 34 }],
  10: [
    { t: 34.56, pos: [-0.3, 1.5, -1.0], look: [-1.9, 1.45, -1.45], fov: 34 },
    { t: 37.48, pos: [-0.45, 1.5, -1.1], look: [-1.9, 1.47, -1.45], fov: 28 },
  ],
  11: [{ t: 37.48, pos: [0, 0, 0], look: [0, 0, 0], fov: 34 }, { t: 39.66, pos: [0, 0, 0], look: [0, 0, 0], fov: 34 }],
  12: [
    { t: 39.66, pos: [-1.3, 1.6, 0.6], look: [-1.4, 1.5, -1.6], fov: 34 },
    { t: 44.2, pos: [-1.25, 1.6, 0.35], look: [-1.4, 1.5, -1.6], fov: 30 },
  ],
};
const CUTS = [5.04, 11.26, 26.56];
const KICKS = [T.agora, T.favor, T.teto + 0.42, T.teto + 0.5];

export const LIGACAO: Historia = {
  TOTAL, FLASHES: [F(T.teto + 0.42)], legendaAt: fazerLegendas(LEGENDAS),
  criar: () => { const m = new Mundo(); return { root: m.root, update: (f, c, s) => m.update(f, c, s), foco: m.foco, light: m.light, desfoqueFundo: m.desfoqueFundo }; },
};
export const LIGACAO_SOM: [number, string, number][] = [[0.1, "toque", 0.25], [1.3, "toque", 0.2], [3.2, "toque", 0.15], [T.teto + 0.42, "estrondo", 1.0], [T.tres, "toque", 0.25]];
