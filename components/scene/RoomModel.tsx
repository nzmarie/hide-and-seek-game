'use client';

import { useGLTF } from '@react-three/drei';
import { RigidBody } from '@react-three/rapier';

export default function RoomModel() {
  const { scene } = useGLTF('/models/Auckland Northcross rooms.glb');

  return (
    <RigidBody type="fixed" colliders="trimesh">
      <primitive object={scene} scale={1} position={[0, 0, 0]} />
    </RigidBody>
  );
}

// Preload the model
useGLTF.preload('/models/Auckland Northcross rooms.glb');
