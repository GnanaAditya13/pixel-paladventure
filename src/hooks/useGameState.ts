import { useState, useCallback } from 'react';
import { GameState, Player } from '@/types/game';

const DEFAULT_PLAYER: Player = {
  id: '',
  username: '',
  level: 1,
  coins: 0,
  health: 100,
  maxHealth: 100,
  energy: 100,
  maxEnergy: 100,
  unlockedLevels: [1],
  completedLevels: [],
  highScores: {},
};

const DEFAULT_GAME_STATE: GameState = {
  currentLevel: 1,
  currentWorld: 1,
  isPaused: false,
  isPlaying: false,
  score: 0,
  lives: 3,
  coinsCollected: 0,
  enemiesDefeated: 0,
};

export const useGameState = () => {
  const [player, setPlayer] = useState<Player>(DEFAULT_PLAYER);
  const [gameState, setGameState] = useState<GameState>(DEFAULT_GAME_STATE);

  const login = useCallback((username: string) => {
    // Load from localStorage or create new player
    const savedPlayer = localStorage.getItem(`player_${username}`);
    if (savedPlayer) {
      setPlayer(JSON.parse(savedPlayer));
    } else {
      const newPlayer: Player = {
        ...DEFAULT_PLAYER,
        id: crypto.randomUUID(),
        username,
      };
      setPlayer(newPlayer);
      localStorage.setItem(`player_${username}`, JSON.stringify(newPlayer));
    }
  }, []);

  const logout = useCallback(() => {
    setPlayer(DEFAULT_PLAYER);
    setGameState(DEFAULT_GAME_STATE);
  }, []);

  const saveProgress = useCallback(() => {
    if (player.username) {
      localStorage.setItem(`player_${player.username}`, JSON.stringify(player));
    }
  }, [player]);

  const unlockLevel = useCallback((levelId: number) => {
    setPlayer(prev => {
      if (prev.unlockedLevels.includes(levelId)) return prev;
      const updated = {
        ...prev,
        unlockedLevels: [...prev.unlockedLevels, levelId],
      };
      localStorage.setItem(`player_${prev.username}`, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const completeLevel = useCallback((levelId: number, score: number) => {
    setPlayer(prev => {
      const updated = {
        ...prev,
        completedLevels: prev.completedLevels.includes(levelId) 
          ? prev.completedLevels 
          : [...prev.completedLevels, levelId],
        highScores: {
          ...prev.highScores,
          [levelId]: Math.max(prev.highScores[levelId] || 0, score),
        },
      };
      // Unlock next level
      if (!updated.unlockedLevels.includes(levelId + 1) && levelId < 30) {
        updated.unlockedLevels = [...updated.unlockedLevels, levelId + 1];
      }
      localStorage.setItem(`player_${prev.username}`, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const addCoins = useCallback((amount: number) => {
    setPlayer(prev => {
      const updated = { ...prev, coins: prev.coins + amount };
      localStorage.setItem(`player_${prev.username}`, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const startLevel = useCallback((levelId: number) => {
    const world = Math.ceil(levelId / 10);
    setGameState({
      ...DEFAULT_GAME_STATE,
      currentLevel: levelId,
      currentWorld: world,
      isPlaying: true,
    });
  }, []);

  const pauseGame = useCallback(() => {
    setGameState(prev => ({ ...prev, isPaused: !prev.isPaused }));
  }, []);

  const endGame = useCallback(() => {
    setGameState(prev => ({ ...prev, isPlaying: false }));
  }, []);

  const updateScore = useCallback((score: number) => {
    setGameState(prev => ({ ...prev, score: prev.score + score }));
  }, []);

  const collectCoin = useCallback(() => {
    setGameState(prev => ({ 
      ...prev, 
      coinsCollected: prev.coinsCollected + 1,
      score: prev.score + 100,
    }));
  }, []);

  const defeatEnemy = useCallback(() => {
    setGameState(prev => ({ 
      ...prev, 
      enemiesDefeated: prev.enemiesDefeated + 1,
      score: prev.score + 250,
    }));
  }, []);

  return {
    player,
    gameState,
    login,
    logout,
    saveProgress,
    unlockLevel,
    completeLevel,
    addCoins,
    startLevel,
    pauseGame,
    endGame,
    updateScore,
    collectCoin,
    defeatEnemy,
    isLoggedIn: !!player.username,
  };
};
