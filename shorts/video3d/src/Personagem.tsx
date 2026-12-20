import React from 'react';
import {Outlines} from '@react-three/drei';

// Boneco de palito estilo cartoon: cabeca branca oval, olhos de ponto, sobrancelhas,
// corpo pequeno com figurino, bracos e pernas pretos e finos. Tudo com contorno preto.
type Props = {
  posicao?: [number, number, number];
  rotacao?: number;
  roupa?: string;
  chapeu?: 'nenhum' | 'coroa' | 'cartola' | 'elmo' | 'turbante';
  t: number; // tempo em segundos (anima respiracao, piscar, bracos)
  expressao?: 'neutro' | 'feliz' | 'susto' | 'bravo';
  acenando?: boolean;
};

const PRETO = '#111111';

const Membro: React.FC<{de: [number, number, number]; ang: number; comp: number; espessura?: number}> = ({de, ang, comp, espessura = 0.045}) => (
  <group position={de} rotation={[0, 0, ang]}>
    <mesh position={[0, -comp / 2, 0]}>
      <cylinderGeometry args={[espessura, espessura, comp, 12]} />
      <meshBasicMaterial color={PRETO} />
    </mesh>
    <mesh position={[0, -comp, 0]}>
      <sphereGeometry args={[espessura * 1.6, 12, 12]} />
      <meshBasicMaterial color={PRETO} />
    </mesh>
  </group>
);

export const Personagem: React.FC<Props> = ({posicao = [0, 0, 0], rotacao = 0, roupa = '#c0392b', chapeu = 'nenhum', t, expressao = 'neutro', acenando = false}) => {
  const resp = Math.sin(t * 2.2) * 0.015;
  const pisca = t % 3.3 < 0.12;
  const braco = acenando ? 2.4 + Math.sin(t * 9) * 0.35 : 0.25 + Math.sin(t * 1.5) * 0.05;
  const olhoY = expressao === 'susto' ? 0.06 : 0.03;
  return (
    <group position={posicao} rotation={[0, rotacao, 0]}>
      {/* pernas */}
      <Membro de={[-0.09, 0.62, 0]} ang={0.06} comp={0.6} />
      <Membro de={[0.09, 0.62, 0]} ang={-0.06} comp={0.6} />
      {/* corpo com figurino */}
      <mesh position={[0, 0.88 + resp, 0]} castShadow>
        <capsuleGeometry args={[0.2, 0.28, 8, 16]} />
        <meshToonMaterial color={roupa} />
        <Outlines thickness={0.02} color={PRETO} />
      </mesh>
      {/* bracos */}
      <Membro de={[-0.2, 1.08 + resp, 0]} ang={-0.25} comp={0.48} />
      <Membro de={[0.2, 1.08 + resp, 0]} ang={braco} comp={0.48} />
      {/* cabeca branca oval */}
      <group position={[0, 1.55 + resp, 0]}>
        <mesh scale={[1, 1.12, 0.92]} castShadow>
          <sphereGeometry args={[0.36, 48, 48]} />
          <meshToonMaterial color="#fbfaf6" />
          <Outlines thickness={0.025} color={PRETO} />
        </mesh>
        {/* olhos */}
        {[-0.11, 0.11].map((x) => (
          <mesh key={x} position={[x, olhoY, 0.32]} scale={pisca ? [1, 0.15, 1] : expressao === 'susto' ? [1.4, 1.4, 1] : [1, 1, 1]}>
            <sphereGeometry args={[0.035, 16, 16]} />
            <meshBasicMaterial color={PRETO} />
          </mesh>
        ))}
        {/* sobrancelhas */}
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.11, 0.14 + (expressao === 'susto' ? 0.05 : 0), 0.31]}
            rotation={[0, 0, expressao === 'bravo' ? s * -0.45 : expressao === 'susto' ? s * 0.2 : 0]}>
            <boxGeometry args={[0.1, 0.018, 0.01]} />
            <meshBasicMaterial color={PRETO} />
          </mesh>
        ))}
        {/* boca */}
        {expressao === 'susto' ? (
          <mesh position={[0, -0.13, 0.31]} scale={[1, 1.3, 0.4]}>
            <sphereGeometry args={[0.05, 16, 16]} />
            <meshBasicMaterial color="#5a1414" />
          </mesh>
        ) : (
          <mesh position={[0, -0.12, 0.315]} rotation={[0, 0, expressao === 'feliz' ? Math.PI : 0]}>
            <torusGeometry args={[0.07, 0.012, 8, 24, expressao === 'feliz' ? Math.PI : 0.01 + Math.PI * 0.6]} />
            <meshBasicMaterial color={PRETO} />
          </mesh>
        )}
        {/* chapeus */}
        {chapeu === 'coroa' && (
          <mesh position={[0, 0.42, 0]}>
            <cylinderGeometry args={[0.22, 0.2, 0.18, 8, 1, true]} />
            <meshToonMaterial color="#f2c230" side={2} />
            <Outlines thickness={0.015} color={PRETO} />
          </mesh>
        )}
        {chapeu === 'cartola' && (
          <group position={[0, 0.4, 0]}>
            <mesh><cylinderGeometry args={[0.36, 0.36, 0.03, 32]} /><meshToonMaterial color="#1a1a1a" /></mesh>
            <mesh position={[0, 0.2, 0]}><cylinderGeometry args={[0.22, 0.22, 0.4, 32]} /><meshToonMaterial color="#1a1a1a" /></mesh>
          </group>
        )}
        {chapeu === 'elmo' && (
          <mesh position={[0, 0.12, 0]} scale={[1.05, 0.9, 1]}>
            <sphereGeometry args={[0.38, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshToonMaterial color="#b8b8c0" />
            <Outlines thickness={0.015} color={PRETO} />
          </mesh>
        )}
        {chapeu === 'turbante' && (
          <mesh position={[0, 0.3, 0]} scale={[1, 0.6, 1]}>
            <sphereGeometry args={[0.34, 32, 16]} />
            <meshToonMaterial color="#f0ead8" />
            <Outlines thickness={0.015} color={PRETO} />
          </mesh>
        )}
      </group>
    </group>
  );
};
