'use client';

import { useEffect } from 'react';
import { useGameStore } from '@/lib/gameStore';

export default function GracePeriod() {
  const { graceTimeRemaining, matchStatus, decrementGraceTime, localPlayerId, players } = useGameStore();
  
  useEffect(() => {
    if (matchStatus !== 'grace-period') return;
    
    const interval = setInterval(() => {
      decrementGraceTime();
    }, 1000);
    
    return () => clearInterval(interval);
  }, [matchStatus, decrementGraceTime]);
  
  const localPlayer = players.find(p => p.id === localPlayerId);
  
  if (matchStatus !== 'grace-period') return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/50 pointer-events-none">
      <div className="bg-white rounded-lg p-8 text-center">
        <h2 className="text-4xl font-bold mb-4">
          {localPlayer?.role === 'hider' ? 'Hide Now!' : 'Wait...'}
        </h2>
        <p className="text-6xl font-bold text-blue-600 mb-2">
          {graceTimeRemaining}
        </p>
        <p className="text-gray-600">
          {localPlayer?.role === 'hider' 
            ? 'Find a hiding spot!' 
            : 'Seeker released in...'
          }
        </p>
      </div>
    </div>
  );
}
