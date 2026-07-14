'use client';

import { useEffect } from 'react';
import { useGameStore } from '@/lib/gameStore';

export default function Timer() {
  const { timeRemaining, matchStatus, decrementTime, checkWinCondition } = useGameStore();
  
  useEffect(() => {
    if (matchStatus !== 'playing') return;
    
    const interval = setInterval(() => {
      decrementTime();
      checkWinCondition();
    }, 1000);
    
    return () => clearInterval(interval);
  }, [matchStatus, decrementTime, checkWinCondition]);
  
  const minutes = Math.floor(timeRemaining / 60);
  const seconds = timeRemaining % 60;
  const isLowTime = timeRemaining < 60;
  
  if (matchStatus !== 'playing') return null;

  return (
    <div className={`fixed top-8 left-1/2 -translate-x-1/2 text-6xl font-bold ${
      isLowTime ? 'text-red-500 animate-pulse' : 'text-white'
    } drop-shadow-lg`}>
      {minutes}:{seconds.toString().padStart(2, '0')}
    </div>
  );
}
