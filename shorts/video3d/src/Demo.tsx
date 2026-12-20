import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {Personagem} from './Personagem';
import {Arvore, Caminho, Casa, Chao, Nuvem, Poco} from './Cenario';

// Camera de cinema: aproxima devagar e gira em volta do personagem.
const Camera: React.FC = () => {
  const frame = useCurrentFrame();
  const {camera} = useThree();
  const k = interpolate(frame, [0, 180], [0, 1], {easing: Easing.inOut(Easing.cubic)});
  const ang = -0.5 + k * 0.9;
  const dist = 7 - k * 3.2;
  camera.position.set(Math.sin(ang) * dist, 1.6 + (1 - k) * 1.2, Math.cos(ang) * dist);
  camera.lookAt(0, 1.3, 0);
  return null;
};

const Legenda: React.FC = () => {
  const frame = useCurrentFrame();
  const palavras = ['Por', 'que', 'esse', 'poço', 'mudou', 'tudo?'];
  const i = Math.min(palavras.length - 1, Math.floor(frame / 22));
  return (
    <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', top: 380}}>
      <div style={{fontFamily: 'Arial Black, Arial, sans-serif', fontWeight: 900, fontSize: 96, color: 'white',
        WebkitTextStroke: '10px black', paintOrder: 'stroke fill'}}>{palavras[i]}</div>
    </AbsoluteFill>
  );
};

export const Demo: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height, fps} = useVideoConfig();
  const t = frame / fps;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(#4fb3ff, #bfe8ff)'}}>
      <ThreeCanvas width={width} height={height} shadows camera={{fov: 40, near: 0.1, far: 200}}>
        <Camera />
        <hemisphereLight args={['#dff3ff', '#6a8a4a', 0.9]} />
        <directionalLight position={[6, 10, 5]} intensity={2.2} castShadow shadow-mapSize={[2048, 2048]}
          shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12} shadow-camera-bottom={-12} />
        <Chao />
        <Caminho />
        <Poco p={[1.6, 0, -0.8]} />
        <Casa p={[-3.2, 0, -3]} r={0.3} />
        <Casa p={[3.6, 0, -4]} r={-0.4} cor="#e9d3f2" telhado="#4a6fd0" />
        <Casa p={[-0.5, 0, -8]} esc={1.3} cor="#fff1b8" telhado="#d07a2a" />
        <Arvore p={[-5, 0, 0]} esc={1.3} />
        <Arvore p={[5.5, 0, -1]} esc={1.1} />
        <Arvore p={[2, 0, -9]} esc={1.5} />
        <Nuvem p={[-4, 9, -15]} esc={1.5} />
        <Nuvem p={[5, 11, -18]} esc={2} />
        <Personagem t={t} posicao={[0, 0, 0]} roupa="#c0392b" chapeu="coroa" expressao={t > 3 ? 'susto' : 'feliz'} acenando={t < 2.5} />
        <Personagem t={t + 1} posicao={[-1.4, 0, -1.2]} rotacao={0.5} roupa="#2f6fd0" chapeu="elmo" expressao="bravo" />
      </ThreeCanvas>
      <Legenda />
    </AbsoluteFill>
  );
};
