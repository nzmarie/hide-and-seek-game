'use client';

import { useRef, useEffect, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useKeyboardControls, PointerLockControls } from '@react-three/drei';
import { RigidBody, CapsuleCollider } from '@react-three/rapier';
import { Vector3 } from 'three';
import { useGameStore } from '@/lib/gameStore';
import { useFootstepAudio } from '@/lib/useGameAudio';
import type { RapierRigidBody } from '@react-three/rapier';

const MOVE_SPEED = 5;
const RUN_SPEED = 8;
const JUMP_FORCE = 5;

export default function PlayerController() {
  const bodyRef = useRef<RapierRigidBody>(null);
  const { camera } = useThree();
  const [, get] = useKeyboardControls();
  const [isMoving, setIsMoving] = useState(false);
  const [isRunning, setIsRunning] = useState(false);

  const { localPlayerId, updatePlayerPosition, activeEffects, matchStatus } = useGameStore();
  const speedMultiplier = activeEffects.speedBoost ? 1.5 : 1;

  // Wire footstep audio
  useFootstepAudio(isMoving, isRunning);

  useEffect(() => {
    camera.position.set(0, 1.6, 0);
  }, [camera]);

  useFrame(() => {
    if (!bodyRef.current) return;

    // Seeker is frozen during grace period
    const player = useGameStore.getState().players.find(p => p.id === localPlayerId);
    if (matchStatus === 'grace-period' && player?.role === 'seeker') return;

    const { forward, backward, left, right, jump, run } = get();
    const velocity = bodyRef.current.linvel();
    const currentSpeed = run ? RUN_SPEED * speedMultiplier : MOVE_SPEED * speedMultiplier;

    // Camera-relative movement directions
    const direction = new Vector3();
    camera.getWorldDirection(direction);
    direction.y = 0;
    direction.normalize();

    const sideDirection = new Vector3();
    sideDirection.crossVectors(camera.up, direction).normalize();

    const movement = new Vector3();
    if (forward) movement.add(direction);
    if (backward) movement.sub(direction);
    if (left) movement.add(sideDirection);
    if (right) movement.sub(sideDirection);

    const moving = movement.length() > 0;
    setIsMoving(moving);
    setIsRunning(moving && run);

    if (moving) {
      movement.normalize().multiplyScalar(currentSpeed);
      bodyRef.current.setLinvel({ x: movement.x, y: velocity.y, z: movement.z }, true);
    } else {
      bodyRef.current.setLinvel({ x: velocity.x * 0.8, y: velocity.y, z: velocity.z * 0.8 }, true);
    }

    // Jump only when grounded (y velocity near zero)
    if (jump && Math.abs(velocity.y) < 0.15) {
      bodyRef.current.applyImpulse({ x: 0, y: JUMP_FORCE, z: 0 }, true);
    }

    // Sync camera to player capsule
    const pos = bodyRef.current.translation();
    camera.position.set(pos.x, pos.y + 1.6, pos.z);
    updatePlayerPosition(localPlayerId, [pos.x, pos.y, pos.z]);
  });

  return (
    <>
      <PointerLockControls />
      <RigidBody
        ref={bodyRef}
        colliders={false}
        mass={1}
        type="dynamic"
        position={[0, 2, 5]}
        enabledRotations={[false, false, false]}
        linearDamping={0.5}
      >
        <CapsuleCollider args={[0.8, 0.4]} />
      </RigidBody>
    </>
  );
}
