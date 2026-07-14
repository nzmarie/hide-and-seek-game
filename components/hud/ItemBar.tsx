'use client';

import { useGameStore } from '@/lib/gameStore';
import {
  playItemPickup,
  playSmokeBomb,
  playFreezeTrap,
  playTeleport,
} from '@/lib/audioManager';

// Spawn points the teleport can drop you to
const TELEPORT_SPAWNS: [number, number, number][] = [
  [8, 2, 8],
  [-8, 2, 8],
  [8, 2, -8],
  [-8, 2, -8],
  [0, 2, 12],
];

export default function ItemBar() {
  const {
    purchasedItems,
    items,
    matchStatus,
    activateEffect,
    updatePlayerPosition,
    localPlayerId,
  } = useGameStore();

  if (matchStatus !== 'playing') return null;

  const purchasedItemDetails = purchasedItems
    .map(id => items.find(item => item.id === id))
    .filter(Boolean);

  const handleItemUse = (itemId: string) => {
    switch (itemId) {
      case 'invisibility':
        activateEffect('invisibility', 5000);
        playItemPickup();
        break;
      case 'speed':
        activateEffect('speedBoost', 8000);
        playItemPickup();
        break;
      case 'flashlight':
        activateEffect('flashlight', 15000);
        playItemPickup();
        break;
      case 'xray':
        activateEffect('xrayVision', 5000);
        playItemPickup();
        break;
      case 'noise-cancel':
        activateEffect('noiseCanceller', 10000);
        playItemPickup();
        break;
      case 'smoke':
        activateEffect('invisibility', 3000); // brief cover
        playSmokeBomb();
        break;
      case 'freeze':
        // Freeze is a placed trap; activate effect token for visual feedback
        activateEffect('speedBoost', 0); // placeholder — server would apply to seeker
        playFreezeTrap();
        break;
      case 'teleport': {
        const spawn = TELEPORT_SPAWNS[Math.floor(Math.random() * TELEPORT_SPAWNS.length)];
        updatePlayerPosition(localPlayerId, spawn);
        playTeleport();
        break;
      }
      default:
        playItemPickup();
    }
  };

  return (
    <div className="fixed bottom-8 left-1/2 -translate-x-1/2 flex gap-3">
      {purchasedItemDetails.map((item, index) => (
        <div
          key={item!.id}
          title={item!.name}
          className="bg-gray-800/90 text-white px-4 py-3 rounded-lg shadow-lg flex flex-col items-center min-w-[80px] cursor-pointer hover:bg-gray-700/90 active:scale-95 transition select-none"
          onClick={() => handleItemUse(item!.id)}
        >
          <span className="text-2xl mb-1">{getItemEmoji(item!.id)}</span>
          <span className="text-xs text-center leading-tight">{item!.name}</span>
          <span className="text-xs text-gray-400 mt-1">[{index + 1}]</span>
        </div>
      ))}

      {purchasedItemDetails.length === 0 && (
        <div className="bg-gray-800/90 text-gray-500 px-6 py-3 rounded-lg text-sm">
          No items — buy in shop before next game
        </div>
      )}
    </div>
  );
}

function getItemEmoji(itemId: string): string {
  const map: Record<string, string> = {
    box: '📦',
    disguise: '🎭',
    decoy: '👤',
    smoke: '💨',
    freeze: '❄️',
    'noise-cancel': '🔇',
    invisibility: '👻',
    radar: '📡',
    speed: '⚡',
    flashlight: '🔦',
    trap: '🪤',
    xray: '👓',
    teleport: '🌀',
    'time-add': '⏱️',
    'time-reduce': '⏳',
  };
  return map[itemId] ?? '❓';
}
