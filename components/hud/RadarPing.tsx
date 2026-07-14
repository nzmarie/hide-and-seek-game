'use client';

import { useState, useCallback } from 'react';
import { useGameStore } from '@/lib/gameStore';
import { playNoiseAlert } from '@/lib/audioManager';

/**
 * RadarPing — shows a temporary room-name alert when the seeker uses Radar.
 * The seeker clicks the radar item to trigger a ping.
 */
export default function RadarPing() {
  const [pingMessage, setPingMessage] = useState<string | null>(null);
  const { players, matchStatus, localPlayerId, purchasedItems } = useGameStore();

  const triggerPing = useCallback(() => {
    const hiders = players.filter(p => p.role === 'hider' && !p.isFound);
    if (hiders.length === 0) return;

    // Pick a random hider
    const target = hiders[Math.floor(Math.random() * hiders.length)];
    const roomName = getRoomFromPosition(target.position);

    setPingMessage(`📡 Hider detected near: ${roomName}`);
    playNoiseAlert();

    setTimeout(() => setPingMessage(null), 3000);
  }, [players]);

  const localPlayer = players.find(p => p.id === localPlayerId);

  if (
    matchStatus !== 'playing' ||
    localPlayer?.role !== 'seeker' ||
    !purchasedItems.includes('radar')
  ) return null;

  return (
    <>
      {pingMessage && (
        <div className="fixed top-1/3 left-1/2 -translate-x-1/2 bg-green-900/90 text-green-300 border border-green-500 px-6 py-3 rounded-lg text-lg font-bold shadow-lg animate-bounce">
          {pingMessage}
        </div>
      )}

      <button
        onClick={triggerPing}
        className="fixed bottom-36 right-8 bg-green-700 hover:bg-green-600 text-white px-4 py-3 rounded-lg font-bold shadow-lg transition"
      >
        📡 Ping Radar
      </button>
    </>
  );
}

/** Rough room names based on position quadrant — adjust to match your GLB layout */
function getRoomFromPosition(pos: [number, number, number]): string {
  const [x, , z] = pos;
  if (x > 5 && z > 5) return 'Room A (North-East)';
  if (x < -5 && z > 5) return 'Room B (North-West)';
  if (x > 5 && z < -5) return 'Room C (South-East)';
  if (x < -5 && z < -5) return 'Room D (South-West)';
  if (Math.abs(x) < 5 && Math.abs(z) < 5) return 'Central Hallway';
  return 'Unknown Room';
}
