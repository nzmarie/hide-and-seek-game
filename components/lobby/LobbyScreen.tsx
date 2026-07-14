'use client';

import { useState } from 'react';
import { useGameStore } from '@/lib/gameStore';
import ShopModal from '../shop/ShopModal';

interface LobbyScreenProps {
  onStartGame: () => void;
}

export default function LobbyScreen({ onStartGame }: LobbyScreenProps) {
  const [playerName, setPlayerName] = useState('');
  const [hasJoined, setHasJoined] = useState(false);
  const [showShop, setShowShop] = useState(false);
  
  const { 
    players, 
    setLocalPlayer, 
    assignRoles, 
    setMatchStatus,
    applyTimeModifiers,
    localPlayerId 
  } = useGameStore();

  const handleJoin = () => {
    if (!playerName.trim()) return;
    const playerId = `player-${Date.now()}`;
    setLocalPlayer(playerId, playerName);
    setHasJoined(true);
  };

  const handleStart = () => {
    if (players.length < 2) {
      alert('Need at least 2 players to start!');
      return;
    }
    
    assignRoles();
    applyTimeModifiers();
    setMatchStatus('grace-period');
    onStartGame();
  };

  const localPlayer = players.find(p => p.id === localPlayerId);

  if (!hasJoined) {
    return (
      <div className="fixed inset-0 bg-gradient-to-br from-blue-600 to-purple-700 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-2xl p-8 max-w-md w-full">
          <h1 className="text-4xl font-bold text-center mb-2">Hide & Seek</h1>
          <p className="text-gray-600 text-center mb-6">3D Indoor Game</p>
          
          <input
            type="text"
            placeholder="Enter your name"
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleJoin()}
            className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg mb-4 text-lg focus:outline-none focus:border-blue-500"
            maxLength={20}
          />
          
          <button
            onClick={handleJoin}
            disabled={!playerName.trim()}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-bold text-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition"
          >
            Join Lobby
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="fixed inset-0 bg-gradient-to-br from-blue-600 to-purple-700 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg shadow-2xl p-8 max-w-2xl w-full">
          <h1 className="text-4xl font-bold text-center mb-6">Lobby</h1>
          
          {/* Players List */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <h2 className="font-bold text-lg mb-3">Players ({players.length}/10)</h2>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {players.map((player) => (
                <div 
                  key={player.id}
                  className={`flex items-center gap-3 p-3 rounded-lg ${
                    player.id === localPlayerId ? 'bg-blue-100' : 'bg-white'
                  }`}
                >
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white font-bold">
                    {player.name[0].toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold">
                      {player.name}
                      {player.id === localPlayerId && ' (You)'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Game Info */}
          <div className="bg-blue-50 rounded-lg p-4 mb-6">
            <h3 className="font-bold mb-2">Game Rules</h3>
            <ul className="text-sm space-y-1 text-gray-700">
              <li>• 1 player will be the Seeker, others are Hiders</li>
              <li>• Hiders get 30 seconds to hide before Seeker is released</li>
              <li>• Default match time: 5 minutes</li>
              <li>• Seeker wins by finding all hiders before time runs out</li>
              <li>• Use WASD to move, Mouse to look, Space to jump</li>
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4">
            <button
              onClick={() => setShowShop(true)}
              className="flex-1 bg-purple-600 text-white py-3 rounded-lg font-bold hover:bg-purple-700 transition"
            >
              🛒 Open Shop
            </button>
            
            <button
              onClick={handleStart}
              disabled={players.length < 2}
              className="flex-1 bg-green-600 text-white py-3 rounded-lg font-bold hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition"
            >
              {players.length < 2 ? 'Need 2+ Players' : 'Start Game'}
            </button>
          </div>

          {/* Coin Display */}
          <div className="mt-4 text-center text-gray-600">
            Your Coins: 🪙 {localPlayer?.coins || 0}
          </div>
        </div>
      </div>

      {showShop && (
        <ShopModal
          isOpen={showShop}
          onClose={() => setShowShop(false)}
          playerRole="hider"
          showBothRoles
        />
      )}
    </>
  );
}
