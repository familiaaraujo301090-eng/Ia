// Mestre Elias, personagem fixo do canal Lamparina (modo 3D da skill desenho-animado).
// Pele morena, cabelo grisalho cacheado, bigode, camisa laranja-lamparina com gola, calça azul-marinho.
// Detalhe marcante: sempre com uma lamparina acesa na mao. Jeito: sereno e curioso, sorriso de quem sabe um segredo.
import * as THREE from "three";
import { Char, Look, toon } from "../dumont3d/chars";
import { NOINK } from "../pisa/ink";

export const ELIAS: Look = {
  shirt: "#2f6f8f", skin: "#a8693e", hat: "curly", hair: "#a9a39b", mustache: true, collar: true, pants: "#3a2f28",
};

/** lamparina de oleo com chama acesa (vai na mao direita: char.hold.add(lamparina())) */
export const lamparina = () => {
  const g = new THREE.Group();
  const corpo = new THREE.Mesh(new THREE.SphereGeometry(0.085, 20, 12), toon("#b8873a"));
  corpo.scale.set(1.25, 0.55, 0.9); corpo.position.y = -0.1; corpo.castShadow = true;
  const bico = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.1, 10), toon("#a0752f"));
  bico.rotation.z = -Math.PI / 2.4; bico.position.set(0.1, -0.08, 0);
  const alca = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 8, 16, Math.PI * 1.3), toon("#8a6428"));
  alca.position.set(-0.11, -0.09, 0); alca.rotation.z = Math.PI * 0.6;
  const chama = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.09, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.05, 0.35), toneMapped: true }));
  chama.position.set(0.15, -0.02, 0); chama.layers.set(NOINK);
  g.add(corpo, bico, alca, chama);
  g.userData.chama = chama;
  return g;
};

export const novoElias = () => {
  const c = new Char(ELIAS);
  const l = lamparina();
  c.hold.add(l);
  return { c, l };
};
