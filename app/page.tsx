'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import LobbyScreen from '@/components/lobby/LobbyScreen';
import ResultsScreen from '@/components/lobby/ResultsScreen';
import Timer from '@/components/hud/Timer';
import RoleTag from '@/components/hud/RoleTag';
import GracePeriod from '@/components/hud/GracePeriod';
import ItemBar from '@/components/hud/ItemBar';
import HidersFound from '@/components/hud/HidersFound';
import ScreenEffects from '@/components/hud/ScreenEffects';
import RadarPing from '@/components/hud/RadarPing';
import { useGameStore } from '@/lib/gameStore';
import { useGameAudio } from '@/lib/useGameAudio';
import { resumeAudio } from '@/lib/audioManager';

// Dynamically import the 3D canvas to avoid SSR issues with Three.js / WebGL
const GameScene = dynamic(() => import('@/components/scene/GameScene'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-screen flex items-center justify-center bg-gray-900">
      <div className="text-center text-white">
        <div className="text-4xl mb-4">🏠</div>
        <div className="text-xl">Loading 3D scene…</div>
      </div>
    </div>
  ),
});

function GameUI() {
  const { matchStatus } = useGameStore();

  // Drives all audio effects reactively
  useGameAudio();

  return (
    <>
      <Timer />
      <RoleTag />
      <GracePeriod />
      <ItemBar />
      <HidersFound />
      <ScreenEffects />
      <RadarPing />

      {matchStatus === 'finished' && <ResultsScreen onPlayAgain={() => window.location.reload()} />}

      {/* Crosshair */}
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-20">
        <div className="w-4 h-4 border-2 border-white rounded-full opacity-60" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-0.5 h-4 bg-white opacity-60" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-0.5 bg-white opacity-60" />
      </div>

      {/* Controls help */}
      {(matchStatus === 'playing' || matchStatus === 'grace-period') && (
        <div className="fixed bottom-4 left-4 bg-black/60 text-white p-3 rounded-lg text-xs leading-relaxed">
          <div className="font-bold mb-1">Controls</div>
          <div>W A S D — Move</div>
          <div>Shift — Run</div>
          <div>Space — Jump</div>
          <div>Mouse — Look</div>
          <div>Click — Lock cursor</div>
          <div>ESC — Release cursor</div>
        </div>
      )}
    </>
  );
}

export default function HomePage() {
  const [gameStarted, setGameStarted] = useState(false);

  const handleStartGame = () => {
    resumeAudio(); // must be triggered by user gesture
    setGameStarted(true);
  };

  return (
    <main className="w-full h-screen overflow-hidden bg-gray-950">
      {!gameStarted ? (
        <LobbyScreen onStartGame={handleStartGame} />
      ) : (
        <>
          <GameScene />
          <GameUI />
        </>
      )}
    </main>
  );
}
