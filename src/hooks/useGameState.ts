import { useState, useCallback, useEffect } from 'react';
import { GameState, Player } from '@/types/game';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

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
  const [isLoading, setIsLoading] = useState(false);

  const syncToDatabase = useCallback(async (updatedPlayer: Player) => {
    if (!updatedPlayer.username) return;
    
    try {
      const { error } = await supabase
        .from('profiles')
        .upsert({
          user_id: updatedPlayer.id,
          username: updatedPlayer.username,
          level: updatedPlayer.level,
          coins: updatedPlayer.coins,
          health: updatedPlayer.health,
          max_health: updatedPlayer.maxHealth,
          energy: updatedPlayer.energy,
          max_energy: updatedPlayer.maxEnergy,
          unlocked_levels: updatedPlayer.unlockedLevels,
          completed_levels: updatedPlayer.completedLevels,
          high_scores: updatedPlayer.highScores,
        }, { onConflict: 'user_id' });

      if (error) {
        console.error('Error syncing to database:', error);
      }
    } catch (err) {
      console.error('Database sync error:', err);
    }
  }, []);

  const login = useCallback(async (username: string) => {
    setIsLoading(true);
    try {
      // Check if player exists in database
      const { data: existingProfile, error: fetchError } = await supabase
        .from('profiles')
        .select('*')
        .eq('username', username)
        .maybeSingle();

      if (fetchError) {
        console.error('Error fetching profile:', fetchError);
      }

      if (existingProfile) {
        // Load from database
        const loadedPlayer: Player = {
          id: existingProfile.user_id,
          username: existingProfile.username,
          level: existingProfile.level,
          coins: existingProfile.coins,
          health: existingProfile.health,
          maxHealth: existingProfile.max_health,
          energy: existingProfile.energy,
          maxEnergy: existingProfile.max_energy,
          unlockedLevels: existingProfile.unlocked_levels || [1],
          completedLevels: existingProfile.completed_levels || [],
          highScores: (existingProfile.high_scores as Record<number, number>) || {},
        };
        setPlayer(loadedPlayer);
        toast.success(`Welcome back, ${username}!`);
      } else {
        // Create new player
        const newPlayer: Player = {
          ...DEFAULT_PLAYER,
          id: crypto.randomUUID(),
          username,
        };
        
        // Save to database
        const { error: insertError } = await supabase
          .from('profiles')
          .insert({
            user_id: newPlayer.id,
            username: newPlayer.username,
            level: newPlayer.level,
            coins: newPlayer.coins,
            health: newPlayer.health,
            max_health: newPlayer.maxHealth,
            energy: newPlayer.energy,
            max_energy: newPlayer.maxEnergy,
            unlocked_levels: newPlayer.unlockedLevels,
            completed_levels: newPlayer.completedLevels,
            high_scores: newPlayer.highScores,
          });

        if (insertError) {
          console.error('Error creating profile:', insertError);
        }
        
        setPlayer(newPlayer);
        toast.success(`Welcome, ${username}! Your adventure begins!`);
      }
    } catch (err) {
      console.error('Login error:', err);
      // Fallback to local storage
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
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    setPlayer(DEFAULT_PLAYER);
    setGameState(DEFAULT_GAME_STATE);
  }, []);

  const saveProgress = useCallback(async () => {
    if (player.username) {
      localStorage.setItem(`player_${player.username}`, JSON.stringify(player));
      await syncToDatabase(player);
    }
  }, [player, syncToDatabase]);

  const unlockLevel = useCallback((levelId: number) => {
    setPlayer(prev => {
      if (prev.unlockedLevels.includes(levelId)) return prev;
      const updated = {
        ...prev,
        unlockedLevels: [...prev.unlockedLevels, levelId],
      };
      localStorage.setItem(`player_${prev.username}`, JSON.stringify(updated));
      syncToDatabase(updated);
      return updated;
    });
  }, [syncToDatabase]);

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
      syncToDatabase(updated);
      return updated;
    });
  }, [syncToDatabase]);

  const addCoins = useCallback((amount: number) => {
    setPlayer(prev => {
      const updated = { ...prev, coins: prev.coins + amount };
      localStorage.setItem(`player_${prev.username}`, JSON.stringify(updated));
      syncToDatabase(updated);
      return updated;
    });
  }, [syncToDatabase]);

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
    isLoading,
  };
};
