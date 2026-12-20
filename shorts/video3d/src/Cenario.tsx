import React from 'react';
import {Outlines} from '@react-three/drei';

const PRETO = '#111111';

// Pecas de cenario estilizado (cores vivas, material "toon", contorno preto).
export const Chao: React.FC<{cor?: string}> = ({cor = '#6cc24a'}) => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
    <planeGeometry args={[80, 80]} />
    <meshToonMaterial color={cor} />
  </mesh>
);

export const Caminho: React.FC = () => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 2]} receiveShadow>
    <planeGeometry args={[2.2, 30]} />
    <meshToonMaterial color="#e9c98a" />
  </mesh>
);

export const Casa: React.FC<{p: [number, number, number]; cor?: string; telhado?: string; r?: number; esc?: number}> = ({p, cor = '#f4e2c0', telhado = '#d2553c', r = 0, esc = 1}) => (
  <group position={p} rotation={[0, r, 0]} scale={esc}>
    <mesh position={[0, 0.9, 0]} castShadow receiveShadow>
      <boxGeometry args={[2.2, 1.8, 1.8]} />
      <meshToonMaterial color={cor} />
      <Outlines thickness={0.03} color={PRETO} />
    </mesh>
    <mesh position={[0, 2.25, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
      <coneGeometry args={[1.75, 1.0, 4]} />
      <meshToonMaterial color={telhado} />
      <Outlines thickness={0.03} color={PRETO} />
    </mesh>
    <mesh position={[0, 0.55, 0.91]}>
      <boxGeometry args={[0.5, 1.0, 0.04]} />
      <meshToonMaterial color="#7a4a2a" />
      <Outlines thickness={0.02} color={PRETO} />
    </mesh>
    {[-0.65, 0.65].map((x) => (
      <mesh key={x} position={[x, 1.15, 0.91]}>
        <boxGeometry args={[0.42, 0.42, 0.04]} />
        <meshToonMaterial color="#8fd3ff" emissive="#335577" />
        <Outlines thickness={0.02} color={PRETO} />
      </mesh>
    ))}
  </group>
);

export const Arvore: React.FC<{p: [number, number, number]; esc?: number}> = ({p, esc = 1}) => (
  <group position={p} scale={esc}>
    <mesh position={[0, 0.6, 0]} castShadow>
      <cylinderGeometry args={[0.12, 0.16, 1.2, 8]} />
      <meshToonMaterial color="#8a5a32" />
      <Outlines thickness={0.02} color={PRETO} />
    </mesh>
    {[[0, 1.6, 0, 0.75], [0.35, 1.35, 0.1, 0.5], [-0.35, 1.4, -0.1, 0.55]].map(([x, y, z, r], i) => (
      <mesh key={i} position={[x, y, z]} castShadow>
        <icosahedronGeometry args={[r, 1]} />
        <meshToonMaterial color={i ? '#3f9a3a' : '#4fb04a'} />
        <Outlines thickness={0.025} color={PRETO} />
      </mesh>
    ))}
  </group>
);

export const Nuvem: React.FC<{p: [number, number, number]; esc?: number}> = ({p, esc = 1}) => (
  <group position={p} scale={esc}>
    {[[0, 0, 0, 1], [1.1, -0.2, 0.1, 0.75], [-1.1, -0.25, 0, 0.7], [0.4, 0.45, -0.2, 0.7]].map(([x, y, z, r], i) => (
      <mesh key={i} position={[x, y, z]}>
        <sphereGeometry args={[r, 24, 24]} />
        <meshToonMaterial color="#ffffff" />
      </mesh>
    ))}
  </group>
);

export const Poco: React.FC<{p: [number, number, number]}> = ({p}) => (
  <group position={p}>
    <mesh position={[0, 0.35, 0]} castShadow>
      <cylinderGeometry args={[0.6, 0.65, 0.7, 20]} />
      <meshToonMaterial color="#b9b2a6" />
      <Outlines thickness={0.025} color={PRETO} />
    </mesh>
    <mesh position={[0, 1.6, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
      <coneGeometry args={[0.95, 0.6, 4]} />
      <meshToonMaterial color="#c0503a" />
      <Outlines thickness={0.025} color={PRETO} />
    </mesh>
    {[-0.55, 0.55].map((x) => (
      <mesh key={x} position={[x, 0.95, 0]}>
        <boxGeometry args={[0.08, 1.3, 0.08]} />
        <meshToonMaterial color="#7a4a2a" />
      </mesh>
    ))}
  </group>
);
