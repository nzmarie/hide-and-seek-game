'use client';

import { useState } from 'react';
import { useGameStore } from '@/lib/gameStore';
import type { Role } from '@/lib/gameStore';
import { playItemPickup } from '@/lib/audioManager';

interface ShopModalProps {
  isOpen: boolean;
  onClose: () => void;
  playerRole: Role;
  /** When true (lobby phase), show both hider and seeker tabs */
  showBothRoles?: boolean;
}

type RoleTab = 'hider' | 'seeker';
type CurrencyTab = 'coin' | 'robux';

export default function ShopModal({ isOpen, onClose, playerRole, showBothRoles }: ShopModalProps) {
  const defaultRole: RoleTab = playerRole === 'seeker' ? 'seeker' : 'hider';
  const [currencyTab, setCurrencyTab] = useState<CurrencyTab>('coin');
  const [roleTab, setRoleTab] = useState<RoleTab>(defaultRole);

  const {
    coins,
    items,
    purchaseItem,
    timeAddSlotClaimed,
    timeReduceSlotClaimed,
    claimTimeSlot,
  } = useGameStore();

  if (!isOpen) return null;

  // In lobby (showBothRoles), player can browse both sides before role is known
  const activeRole: RoleTab = showBothRoles ? roleTab : defaultRole;
  const roleItems = items.filter(i => i.role === activeRole && i.type === currencyTab);

  const handlePurchase = (itemId: string) => {
    if (itemId === 'time-add') {
      if (timeAddSlotClaimed) { alert('Someone already claimed the +1 Minute slot!'); return; }
      if (!claimTimeSlot('add')) return;
    }
    if (itemId === 'time-reduce') {
      if (timeReduceSlotClaimed) { alert('Someone already claimed the Time Reduction slot!'); return; }
      if (!claimTimeSlot('reduce')) return;
    }
    purchaseItem(itemId);
    playItemPickup();
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl max-w-2xl w-full max-h-[85vh] flex flex-col overflow-hidden">

        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-5 text-white flex-shrink-0">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold">Shop</h2>
              {showBothRoles
                ? <p className="text-blue-100 text-sm">Browse items for both roles</p>
                : <p className="text-blue-100 text-sm">{activeRole === 'seeker' ? '🔍 Seeker Items' : '🙈 Hider Items'}</p>
              }
            </div>
            <div className="text-right">
              <div className="text-xs text-blue-100">Coins</div>
              <div className="text-2xl font-bold">🪙 {coins}</div>
            </div>
          </div>
        </div>

        {/* Role tabs — only in lobby */}
        {showBothRoles && (
          <div className="flex border-b bg-gray-50 flex-shrink-0">
            {(['hider', 'seeker'] as RoleTab[]).map(r => (
              <button
                key={r}
                onClick={() => setRoleTab(r)}
                className={`flex-1 py-3 font-semibold text-sm transition ${
                  roleTab === r
                    ? r === 'hider'
                      ? 'bg-blue-50 text-blue-700 border-b-2 border-blue-600'
                      : 'bg-red-50 text-red-700 border-b-2 border-red-600'
                    : 'text-gray-500 hover:bg-gray-100'
                }`}
              >
                {r === 'hider' ? '🙈 Hider' : '🔍 Seeker'}
              </button>
            ))}
          </div>
        )}

        {/* Currency tabs */}
        <div className="flex border-b flex-shrink-0">
          <button
            onClick={() => setCurrencyTab('coin')}
            className={`flex-1 py-3 font-semibold text-sm transition ${
              currencyTab === 'coin'
                ? 'bg-yellow-50 text-yellow-700 border-b-2 border-yellow-500'
                : 'text-gray-500 hover:bg-gray-50'
            }`}
          >
            🪙 Coin Shop
          </button>
          <button
            onClick={() => setCurrencyTab('robux')}
            className={`flex-1 py-3 font-semibold text-sm transition ${
              currencyTab === 'robux'
                ? 'bg-purple-50 text-purple-700 border-b-2 border-purple-600'
                : 'text-gray-500 hover:bg-gray-50'
            }`}
          >
            💎 Robux Shop
          </button>
        </div>

        {/* Items grid */}
        <div className="p-5 overflow-y-auto flex-1">
          {roleItems.length === 0 ? (
            <div className="text-center text-gray-400 py-12">No items in this category</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {roleItems.map(item => {
                const isTimeSlot = item.id === 'time-add' || item.id === 'time-reduce';
                const slotClaimed =
                  (item.id === 'time-add' && timeAddSlotClaimed) ||
                  (item.id === 'time-reduce' && timeReduceSlotClaimed);
                const canAfford = coins >= item.cost;
                const disabled = item.isPurchased || slotClaimed || !canAfford;

                return (
                  <div
                    key={item.id}
                    className={`border rounded-lg p-4 transition ${
                      disabled
                        ? 'bg-gray-50 border-gray-200 opacity-60'
                        : 'bg-white border-gray-200 hover:border-blue-400 hover:shadow-md'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-bold">{item.name}</h3>
                      <span className="text-xl">{getItemEmoji(item.id)}</span>
                    </div>

                    <p className="text-xs text-gray-500 mb-3 leading-relaxed">
                      {getItemDescription(item.id)}
                    </p>

                    {isTimeSlot && (
                      <p className="text-xs text-orange-600 font-semibold mb-2">
                        ⚠️ Match-wide slot — only 1 buyer allowed
                      </p>
                    )}

                    <div className="flex justify-between items-center">
                      <span className="font-bold">
                        {currencyTab === 'coin' ? '🪙' : '💎'} {item.cost}
                      </span>
                      <button
                        onClick={() => handlePurchase(item.id)}
                        disabled={disabled}
                        className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition ${
                          disabled
                            ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                            : 'bg-blue-600 text-white hover:bg-blue-700 active:scale-95'
                        }`}
                      >
                        {item.isPurchased
                          ? '✓ Owned'
                          : slotClaimed
                          ? 'Claimed'
                          : !canAfford
                          ? 'Too expensive'
                          : 'Buy'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t p-4 bg-gray-50 flex justify-end flex-shrink-0">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700 font-semibold transition"
          >
            Done Shopping
          </button>
        </div>
      </div>
    </div>
  );
}

function getItemEmoji(id: string): string {
  const m: Record<string, string> = {
    box: '📦', disguise: '🎭', decoy: '👤', smoke: '💨', freeze: '❄️',
    'noise-cancel': '🔇', invisibility: '👻', radar: '📡', speed: '⚡',
    flashlight: '🔦', trap: '🪤', xray: '👓', 'time-add': '⏱️',
    'time-reduce': '⏳', teleport: '🌀',
  };
  return m[id] ?? '❓';
}

function getItemDescription(id: string): string {
  const d: Record<string, string> = {
    box: 'Place a box to hide inside during the match',
    disguise: 'Blend into the environment with camouflage clothing',
    decoy: 'Plant a fake player silhouette to mislead the seeker',
    smoke: 'Release a smoke cloud — brief cover and blinds nearby seeker',
    freeze: 'Place a trap that slows the seeker when triggered',
    'noise-cancel': 'Suppress your footstep sounds for 10 seconds',
    invisibility: 'Become invisible for 5 seconds',
    radar: 'Reveal the rough room location of a random hider for 2 seconds',
    speed: 'Move 50% faster for 8 seconds',
    flashlight: 'Illuminate dark areas for 15 seconds',
    trap: 'Place a device that alerts you when a hider walks near it',
    xray: 'See player outlines through walls for 5 seconds',
    'time-add': 'Add 1 extra minute to the match timer (match-wide, 1 buyer only)',
    'time-reduce': 'Remove 1 minute from the match timer (match-wide, 1 buyer only)',
    teleport: 'Instantly teleport to a random room — escape when cornered',
  };
  return d[id] ?? 'Mystery item';
}
