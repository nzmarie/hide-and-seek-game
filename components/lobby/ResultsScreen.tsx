'use client';

import { useGameStore } from '@/lib/gameStore';

interface ResultsScreenProps {
  onPlayAgain: () => void;
}

export default function ResultsScreen({ onPlayAgain }: ResultsScreenProps) {
  const { players, localPlayerId, timeRemaining, addCoins, resetMatch } = useGameStore();
  
  const localPlayer = players.find(p => p.id === localPlayerId);
  const hiders = players.filter(p => p.role === 'hider');
  const foundHiders = hiders.filter(p => p.isFound);
  
  // Determine winner
  const seekerWon = foundHiders.length === hiders.length;
  const didLocalPlayerWin = 
    (localPlayer?.role === 'seeker' && seekerWon) ||
    (localPlayer?.role === 'hider' && !seekerWon);
  
  // Award coins
  const coinsEarned = didLocalPlayerWin ? 50 : 25;

  const handlePlayAgain = () => {
    addCoins(coinsEarned);
    resetMatch();
    onPlayAgain();
  };

  return (
    <div className="fixed inset-0 bg-black/80 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-2xl p-8 max-w-2xl w-full">
        {/* Winner Announcement */}
        <div className="text-center mb-8">
          <h1 className={`text-6xl font-bold mb-4 ${
            didLocalPlayerWin ? 'text-green-600' : 'text-red-600'
          }`}>
            {didLocalPlayerWin ? '🎉 You Won!' : '😔 You Lost'}
          </h1>
          <p className="text-2xl text-gray-700">
            {seekerWon ? 'Seeker found all hiders!' : 'Hiders survived!'}
          </p>
        </div>

        {/* Stats */}
        <div className="bg-gray-50 rounded-lg p-6 mb-6">
          <h2 className="font-bold text-xl mb-4">Match Stats</h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white rounded-lg p-4">
              <div className="text-sm text-gray-600">Time Remaining</div>
              <div className="text-2xl font-bold">
                {Math.floor(timeRemaining / 60)}:{(timeRemaining % 60).toString().padStart(2, '0')}
              </div>
            </div>
            <div className="bg-white rounded-lg p-4">
              <div className="text-sm text-gray-600">Hiders Found</div>
              <div className="text-2xl font-bold">
                {foundHiders.length} / {hiders.length}
              </div>
            </div>
          </div>
        </div>

        {/* Player List */}
        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <h3 className="font-bold mb-3">Players</h3>
          <div className="space-y-2">
            {players.map(player => (
              <div 
                key={player.id}
                className={`flex items-center gap-3 p-3 rounded-lg ${
                  player.id === localPlayerId ? 'bg-blue-100' : 'bg-white'
                }`}
              >
                <div className={`px-3 py-1 rounded-full text-sm font-semibold ${
                  player.role === 'seeker' 
                    ? 'bg-red-100 text-red-700' 
                    : 'bg-blue-100 text-blue-700'
                }`}>
                  {player.role === 'seeker' ? '🔍' : '🙈'}
                </div>
                <div className="flex-1 font-semibold">
                  {player.name}
                  {player.id === localPlayerId && ' (You)'}
                </div>
                {player.role === 'hider' && (
                  <div className={`text-sm ${
                    player.isFound ? 'text-red-600' : 'text-green-600'
                  }`}>
                    {player.isFound ? 'Found' : 'Survived'}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Rewards */}
        <div className="bg-gradient-to-r from-yellow-400 to-orange-400 rounded-lg p-4 mb-6 text-center">
          <div className="text-white font-bold text-lg mb-1">
            {didLocalPlayerWin ? 'Victory Bonus!' : 'Participation Reward'}
          </div>
          <div className="text-4xl font-bold text-white">
            +{coinsEarned} 🪙
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-4">
          <button
            onClick={handlePlayAgain}
            className="flex-1 bg-green-600 text-white py-4 rounded-lg font-bold text-lg hover:bg-green-700 transition"
          >
            Play Again
          </button>
        </div>
      </div>
    </div>
  );
}
