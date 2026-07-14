import { create } from 'zustand';

export type Role = 'seeker' | 'hider' | null;
export type MatchStatus = 'lobby' | 'grace-period' | 'playing' | 'finished';

export interface Player {
  id: string;
  name: string;
  role: Role;
  position: [number, number, number];
  isFound: boolean;
  coins: number;
}

export interface Item {
  id: string;
  name: string;
  type: 'coin' | 'robux';
  role: 'hider' | 'seeker';
  cost: number;
  isPurchased: boolean;
}

export interface GameState {
  // Player state
  localPlayerId: string;
  players: Player[];
  
  // Match state
  matchStatus: MatchStatus;
  timeRemaining: number; // in seconds
  defaultMatchTime: number; // base time before modifiers
  graceTimeRemaining: number;
  
  // Shop state
  coins: number;
  items: Item[];
  purchasedItems: string[]; // IDs of items purchased this match
  
  // Time modifier slots (only one player can buy each)
  timeAddSlotClaimed: boolean;
  timeReduceSlotClaimed: boolean;
  
  // Active effects
  activeEffects: {
    invisibility: boolean;
    speedBoost: boolean;
    xrayVision: boolean;
    flashlight: boolean;
    noiseCanceller: boolean;
  };
  
  // Actions
  setLocalPlayer: (id: string, name: string) => void;
  addPlayer: (player: Player) => void;
  removePlayer: (id: string) => void;
  assignRoles: () => void;
  setMatchStatus: (status: MatchStatus) => void;
  decrementTime: () => void;
  decrementGraceTime: () => void;
  purchaseItem: (itemId: string) => void;
  claimTimeSlot: (type: 'add' | 'reduce') => boolean;
  applyTimeModifiers: () => void;
  updatePlayerPosition: (id: string, position: [number, number, number]) => void;
  markPlayerFound: (id: string) => void;
  checkWinCondition: () => boolean;
  resetMatch: () => void;
  activateEffect: (effect: keyof GameState['activeEffects'], duration?: number) => void;
  addCoins: (amount: number) => void;
}

export const useGameStore = create<GameState>((set, get) => ({
  // Initial state
  localPlayerId: '',
  players: [],
  matchStatus: 'lobby',
  timeRemaining: 300, // 5 minutes
  defaultMatchTime: 300,
  graceTimeRemaining: 30,
  coins: 100, // starter coins
  items: [
    // Hider coin items
    { id: 'box', name: 'Box', type: 'coin', role: 'hider', cost: 20, isPurchased: false },
    { id: 'disguise', name: 'Disguise', type: 'coin', role: 'hider', cost: 25, isPurchased: false },
    { id: 'decoy', name: 'Decoy', type: 'coin', role: 'hider', cost: 30, isPurchased: false },
    { id: 'smoke', name: 'Smoke Bomb', type: 'coin', role: 'hider', cost: 35, isPurchased: false },
    { id: 'freeze', name: 'Freeze Trap', type: 'coin', role: 'hider', cost: 40, isPurchased: false },
    { id: 'noise-cancel', name: 'Noise Canceller', type: 'coin', role: 'hider', cost: 30, isPurchased: false },
    { id: 'invisibility', name: 'Invisibility Cloak', type: 'coin', role: 'hider', cost: 50, isPurchased: false },
    
    // Seeker coin items
    { id: 'radar', name: 'Radar Ping', type: 'coin', role: 'seeker', cost: 30, isPurchased: false },
    { id: 'speed', name: 'Speed Boost', type: 'coin', role: 'seeker', cost: 25, isPurchased: false },
    { id: 'flashlight', name: 'Flashlight', type: 'coin', role: 'seeker', cost: 20, isPurchased: false },
    { id: 'trap', name: 'Noise Trap', type: 'coin', role: 'seeker', cost: 35, isPurchased: false },
    
    // Robux items
    { id: 'xray', name: 'X-Ray Glasses', type: 'robux', role: 'seeker', cost: 50, isPurchased: false },
    { id: 'time-add', name: '+1 Minute', type: 'robux', role: 'seeker', cost: 100, isPurchased: false },
    { id: 'time-reduce', name: 'Time Reduction', type: 'robux', role: 'hider', cost: 100, isPurchased: false },
    { id: 'teleport', name: 'Teleport Scroll', type: 'robux', role: 'hider', cost: 75, isPurchased: false },
  ],
  purchasedItems: [],
  timeAddSlotClaimed: false,
  timeReduceSlotClaimed: false,
  activeEffects: {
    invisibility: false,
    speedBoost: false,
    xrayVision: false,
    flashlight: false,
    noiseCanceller: false,
  },

  // Actions
  setLocalPlayer: (id, name) => set((state) => {
    const existingPlayer = state.players.find(p => p.id === id);
    if (!existingPlayer) {
      return {
        localPlayerId: id,
        players: [...state.players, {
          id,
          name,
          role: null,
          position: [0, 1.6, 0],
          isFound: false,
          coins: state.coins,
        }]
      };
    }
    return { localPlayerId: id };
  }),

  addPlayer: (player) => set((state) => ({
    players: [...state.players, player]
  })),

  removePlayer: (id) => set((state) => ({
    players: state.players.filter(p => p.id !== id)
  })),

  assignRoles: () => set((state) => {
    if (state.players.length < 2) return state;
    
    const shuffled = [...state.players];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    
    const updatedPlayers = shuffled.map((player, index) => ({
      ...player,
      role: index === 0 ? 'seeker' as Role : 'hider' as Role,
    }));
    
    return { players: updatedPlayers };
  }),

  setMatchStatus: (status) => set({ matchStatus: status }),

  decrementTime: () => set((state) => {
    const newTime = Math.max(0, state.timeRemaining - 1);
    if (newTime === 0) {
      return { timeRemaining: newTime, matchStatus: 'finished' };
    }
    return { timeRemaining: newTime };
  }),

  decrementGraceTime: () => set((state) => {
    const newTime = Math.max(0, state.graceTimeRemaining - 1);
    if (newTime === 0) {
      return { graceTimeRemaining: newTime, matchStatus: 'playing' };
    }
    return { graceTimeRemaining: newTime };
  }),

  purchaseItem: (itemId) => set((state) => {
    const item = state.items.find(i => i.id === itemId);
    if (!item || state.coins < item.cost) return state;
    
    // Check if it's a time slot item
    if (itemId === 'time-add' && state.timeAddSlotClaimed) return state;
    if (itemId === 'time-reduce' && state.timeReduceSlotClaimed) return state;
    
    return {
      coins: state.coins - item.cost,
      purchasedItems: [...state.purchasedItems, itemId],
      items: state.items.map(i => 
        i.id === itemId ? { ...i, isPurchased: true } : i
      ),
    };
  }),

  claimTimeSlot: (type) => {
    const state = get();
    if (type === 'add' && !state.timeAddSlotClaimed) {
      set({ timeAddSlotClaimed: true });
      return true;
    }
    if (type === 'reduce' && !state.timeReduceSlotClaimed) {
      set({ timeReduceSlotClaimed: true });
      return true;
    }
    return false;
  },

  applyTimeModifiers: () => set((state) => {
    let modifiedTime = state.defaultMatchTime;
    
    const hasTimeAdd = state.purchasedItems.includes('time-add');
    const hasTimeReduce = state.purchasedItems.includes('time-reduce');
    
    if (hasTimeAdd && hasTimeReduce) {
      // Both purchased, they cancel out
      modifiedTime = state.defaultMatchTime;
    } else if (hasTimeAdd) {
      modifiedTime += 60; // +1 minute
    } else if (hasTimeReduce) {
      modifiedTime = Math.max(120, modifiedTime - 60); // -1 minute, minimum 2 min
    }
    
    return { timeRemaining: modifiedTime };
  }),

  updatePlayerPosition: (id, position) => set((state) => ({
    players: state.players.map(p => 
      p.id === id ? { ...p, position } : p
    )
  })),

  markPlayerFound: (id) => set((state) => ({
    players: state.players.map(p => 
      p.id === id ? { ...p, isFound: true } : p
    )
  })),

  checkWinCondition: () => {
    const state = get();
    const hiders = state.players.filter(p => p.role === 'hider');
    const foundHiders = hiders.filter(p => p.isFound);
    
    // Seeker wins if all hiders are found
    if (hiders.length > 0 && foundHiders.length === hiders.length) {
      set({ matchStatus: 'finished' });
      return true;
    }
    
    // Hiders win if time runs out
    if (state.timeRemaining === 0) {
      set({ matchStatus: 'finished' });
      return true;
    }
    
    return false;
  },

  resetMatch: () => set((state) => ({
    matchStatus: 'lobby',
    timeRemaining: 300,
    graceTimeRemaining: 30,
    purchasedItems: [],
    timeAddSlotClaimed: false,
    timeReduceSlotClaimed: false,
    activeEffects: {
      invisibility: false,
      speedBoost: false,
      xrayVision: false,
      flashlight: false,
      noiseCanceller: false,
    },
    players: state.players.map(p => ({
      ...p,
      role: null,
      isFound: false,
    })),
    items: state.items.map(i => ({ ...i, isPurchased: false })),
  })),

  activateEffect: (effect, duration = 5000) => {
    set((state) => ({
      activeEffects: { ...state.activeEffects, [effect]: true }
    }));
    
    setTimeout(() => {
      set((state) => ({
        activeEffects: { ...state.activeEffects, [effect]: false }
      }));
    }, duration);
  },

  addCoins: (amount) => set((state) => ({
    coins: state.coins + amount
  })),
}));
