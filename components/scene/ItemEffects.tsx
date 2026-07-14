'use client';

import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGameStore } from '@/lib/gameStore';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';

/**
 * Renders in-world visual effects tied to active items:
 * - X-Ray: outlines all meshes with a highlight pass (simulated via overlay)
 * - Smoke: particle burst at player position
 */
export default function ItemEffects() {
  const { activeEffects, players, localPlayerId } = useGameStore();
  const localPlayer = players.find(p => p.id === localPlayerId);

  return (
    <>
      {/* Smoke bomb visual — sparkles burst at local player position */}
      {activeEffects.invisibility && localPlayer && (
        <Sparkles
          position={localPlayer.position}
          count={60}
          scale={3}
          size={2}
          speed={0.4}
          color="#aaaaff"
        />
      )}
    </>
  );
}

/**
 * An invisible mesh overlay that pulses when X-Ray vision is active.
 * Real X-Ray requires post-processing; this is a lightweight highlight proxy.
 */
export function XRayHighlight() {
  const meshRef = useRef<THREE.Mesh>(null);
  const { activeEffects } = useGameStore();

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const mat = meshRef.current.material as THREE.MeshBasicMaterial;
    mat.opacity = activeEffects.xrayVision
      ? 0.08 + Math.sin(clock.getElapsedTime() * 6) * 0.04
      : 0;
  });

  return (
    <mesh ref={meshRef} renderOrder={999}>
      <sphereGeometry args={[500, 8, 8]} />
      <meshBasicMaterial
        color="#00ffff"
        transparent
        opacity={0}
        side={THREE.BackSide}
        depthWrite={false}
      />
    </mesh>
  );
}
