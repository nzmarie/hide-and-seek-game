'use client';

import { useGameStore } from '@/lib/gameStore';

export default function HidersFound() {
  const { players, matchStatus, localPlayerId } = useGameStore();
  
  const localPlayer = players.find(p => p.id === localPlayerId);
  
  if (matchStatus !== 'playing' || localPlayer?.role !== 'seeker') return null;
  
  const hiders = players.filter(p => p.role === 'hider');
  const foundCount = hiders.filter(p => p.isFound).length;

  return (
    <div className="fixed top-8 right-8 bg-gray-800/90 text-white px-6 py-4 rounded-lg shadow-lg">
      <div className="text-sm text-gray-300 mb-1">Hiders Found</div>
      <div className="text-3xl font-bold">
        {foundCount} / {hiders.length}
      </div>
      <div className="mt-2 space-y-1">
        {hiders.map(hider => (
          <div key={hider.id} className={`text-xs ${hider.isFound ? 'text-green-400' : 'text-gray-400'}`}>
            {hider.isFound ? '✓' : '○'} {hider.name}
          </div>
        ))}
      </div>
    </div>
  );
}
