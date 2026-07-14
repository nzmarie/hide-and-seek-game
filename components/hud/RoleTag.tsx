'use client';

import { useGameStore } from '@/lib/gameStore';

export default function RoleTag() {
  const { localPlayerId, players, matchStatus } = useGameStore();
  
  if (matchStatus === 'lobby') return null;
  
  const localPlayer = players.find(p => p.id === localPlayerId);
  if (!localPlayer || !localPlayer.role) return null;

  return (
    <div className="fixed top-8 left-8">
      <div className={`px-6 py-3 rounded-lg text-white text-xl font-bold shadow-lg ${
        localPlayer.role === 'seeker' 
          ? 'bg-red-600' 
          : 'bg-blue-600'
      }`}>
        {localPlayer.role === 'seeker' ? '🔍 SEEKER' : '🙈 HIDER'}
      </div>
    </div>
  );
}
