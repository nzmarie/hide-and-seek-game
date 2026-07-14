'use client';

import { Canvas } from '@react-three/fiber';
import { KeyboardControls } from '@react-three/drei';
import { Physics } from '@react-three/rapier';
import { Suspense } from 'react';
import RoomModel from './RoomModel';
import PlayerController from './PlayerController';
import OtherPlayers from './OtherPlayers';
import Lighting from './Lighting';
import ItemEffects, { XRayHighlight } from './ItemEffects';

const keyboardMap = [
  { name: 'forward', keys: ['ArrowUp', 'KeyW'] },
  { name: 'backward', keys: ['ArrowDown', 'KeyS'] },
  { name: 'left', keys: ['ArrowLeft', 'KeyA'] },
  { name: 'right', keys: ['ArrowRight', 'KeyD'] },
  { name: 'jump', keys: ['Space'] },
  { name: 'run', keys: ['Shift'] },
];

export default function GameScene() {
  return (
    <div className="w-full h-screen">
      <KeyboardControls map={keyboardMap}>
        <Canvas
          shadows
          camera={{ fov: 75, near: 0.1, far: 1000 }}
        >
          <Suspense fallback={null}>
            <Physics gravity={[0, -9.81, 0]}>
              <Lighting />
              <RoomModel />
              <PlayerController />
              <OtherPlayers />
              <ItemEffects />
              <XRayHighlight />
            </Physics>
          </Suspense>
        </Canvas>
      </KeyboardControls>
    </div>
  );
}
