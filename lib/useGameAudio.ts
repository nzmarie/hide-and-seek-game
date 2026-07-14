'use client';

import { useEffect, useRef } from 'react';
import { useGameStore } from './gameStore';
import {
  resumeAudio,
  startFootsteps,
  stopFootsteps,
  startHeartbeat,
  stopHeartbeat,
  playAmbience,
} from './audioManager';
import { Vector3 } from 'three';

export function useGameAudio() {
  const { matchStatus, players, localPlayerId } = useGameStore();
  const ambienceSrcRef = useRef<AudioBufferSourceNode | null>(null);

  // Start/stop ambience with the match
  useEffect(() => {
    if (matchStatus === 'playing' || matchStatus === 'grace-period') {
      resumeAudio();
      try {
        ambienceSrcRef.current = playAmbience();
      } catch {
        // AudioContext may not be available in SSR/test env
      }
    } else {
      if (ambienceSrcRef.current) {
        try { ambienceSrcRef.current.stop(); } catch { /* already stopped */ }
        ambienceSrcRef.current = null;
      }
      stopFootsteps();
      stopHeartbeat();
    }

    return () => {
      if (ambienceSrcRef.current) {
        try { ambienceSrcRef.current.stop(); } catch { /* already stopped */ }
      }
    };
  }, [matchStatus]);

  // Proximity heartbeat for hiders — pulses faster when seeker is close
  useEffect(() => {
    if (matchStatus !== 'playing') return;

    const localPlayer = players.find(p => p.id === localPlayerId);
    if (localPlayer?.role !== 'hider' || localPlayer.isFound) {
      stopHeartbeat();
      return;
    }

    const seeker = players.find(p => p.role === 'seeker');
    if (!seeker) return;

    const hiderPos = new Vector3(...localPlayer.position);
    const seekerPos = new Vector3(...seeker.position);
    const dist = hiderPos.distanceTo(seekerPos);

    // Start pulsing when seeker is within 15 units, max intensity at 3 units
    const DANGER_RANGE = 15;
    const MAX_INTENSITY_RANGE = 3;

    if (dist < DANGER_RANGE) {
      const factor = Math.max(0, Math.min(1, 1 - (dist - MAX_INTENSITY_RANGE) / (DANGER_RANGE - MAX_INTENSITY_RANGE)));
      startHeartbeat(factor);
    } else {
      stopHeartbeat();
    }
  }, [players, matchStatus, localPlayerId]);
}

/**
 * Hook to drive footstep sounds based on movement.
 * Call inside the PlayerController via a separate component or directly.
 */
export function useFootstepAudio(isMoving: boolean, isRunning: boolean) {
  const { activeEffects, matchStatus } = useGameStore();
  const muted = activeEffects.noiseCanceller;

  useEffect(() => {
    if (matchStatus !== 'playing') {
      stopFootsteps();
      return;
    }

    if (isMoving) {
      startFootsteps(isRunning, muted);
    } else {
      stopFootsteps();
    }

    return () => stopFootsteps();
  }, [isMoving, isRunning, muted, matchStatus]);
}
