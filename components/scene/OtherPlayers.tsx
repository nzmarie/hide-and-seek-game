'use client';

import { useGameStore } from '@/lib/gameStore';
import { Html } from '@react-three/drei';

export default function OtherPlayers() {
  const { players, localPlayerId } = useGameStore();
  
  const otherPlayers = players.filter(p => p.id !== localPlayerId);

  return (
    <>
      {otherPlayers.map(player => (
        <group key={player.id} position={player.position}>
          {/* Simple capsule representation for other players */}
          <mesh castShadow>
            <capsuleGeometry args={[0.4, 0.8]} />
            <meshStandardMaterial 
              color={player.role === 'seeker' ? '#ff4444' : '#4444ff'}
              opacity={player.isFound ? 0.5 : 1}
              transparent
            />
          </mesh>
          
          {/* Player name tag */}
          <Html position={[0, 2, 0]} center>
            <div className="bg-black/70 text-white px-2 py-1 rounded text-xs whitespace-nowrap">
              {player.name}
              {player.isFound && ' (Found)'}
            </div>
          </Html>
        </group>
      ))}
    </>
  );
}
