'use client';

import { useGameStore } from '@/lib/gameStore';

/**
 * Full-screen CSS overlays that communicate active item effects to the player.
 * Rendered on top of the canvas, pointer-events none so they don't block input.
 */
export default function ScreenEffects() {
  const { activeEffects, matchStatus } = useGameStore();

  if (matchStatus !== 'playing') return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-10">
      {/* X-Ray Glasses — cyan vignette on edges */}
      {activeEffects.xrayVision && (
        <div
          className="absolute inset-0 animate-pulse"
          style={{
            background:
              'radial-gradient(ellipse at center, transparent 55%, rgba(0,255,255,0.25) 100%)',
          }}
        />
      )}

      {/* Freeze Trap hit — ice-blue flash */}
      {/* Note: this overlay is triggered externally via CSS class on a portal */}

      {/* Invisibility Cloak — slight shimmer at edges */}
      {activeEffects.invisibility && (
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at center, transparent 60%, rgba(180,180,255,0.3) 100%)',
            animation: 'shimmer 1s infinite alternate',
          }}
        />
      )}

      {/* Speed Boost — motion blur vignette */}
      {activeEffects.speedBoost && (
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at center, transparent 50%, rgba(255,200,0,0.15) 100%)',
          }}
        />
      )}

      {/* Noise Canceller — subtle mute indicator */}
      {activeEffects.noiseCanceller && (
        <div className="absolute top-24 left-1/2 -translate-x-1/2 bg-black/50 text-white px-4 py-2 rounded-full text-sm">
          🔇 Noise Cancelled
        </div>
      )}
    </div>
  );
}
