import { useState, useCallback, useEffect } from 'react';
import { GameState, Player } from '@/types/game';
import { supabase } from '@/integrations/supabase/client';
import { User, Session } from '@supabase/supabase-js';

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
  attackPower: 10,
  defense: 5,
  comboMultiplier: 1.0,
  specialMeter: 0,
  maxSpecialMeter: 100,
  ownedItems: [],
  equippedItems: [],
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
  gameMode: 'story',
  waveNumber: 0,
  survivalTime: 0,
};

export const useGameState = () => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [player, setPlayer] = useState<Player>(DEFAULT_PLAYER);
  const [gameState, setGameState] = useState<GameState>(DEFAULT_GAME_STATE);
  const [isLoading, setIsLoading] = useState(true);

  // Listen to auth state changes
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      
      if (session?.user) {
        // Defer profile loading to avoid deadlock
        setTimeout(() => {
          loadProfile(session.user.id);
        }, 0);
      } else {
        setPlayer(DEFAULT_PLAYER);
        setIsLoading(false);
      }
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      
      if (session?.user) {
        loadProfile(session.user.id);
      } else {
        setIsLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const loadProfile = async (userId: string) => {
    setIsLoading(true);
    try {
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      if (error) {
        console.error('Error loading profile:', error);
        setIsLoading(false);
        return;
      }

      if (profile) {
        setPlayer({
          id: profile.id,
          username: profile.username,
          level: profile.level,
          coins: profile.coins,
          health: profile.health,
          maxHealth: profile.max_health,
          energy: profile.energy,
          maxEnergy: profile.max_energy,
          unlockedLevels: profile.unlocked_levels || [1],
          completedLevels: profile.completed_levels || [],
          highScores: (profile.high_scores as Record<number, number>) || {},
          attackPower: DEFAULT_PLAYER.attackPower,
          defense: DEFAULT_PLAYER.defense,
          comboMultiplier: DEFAULT_PLAYER.comboMultiplier,
          specialMeter: DEFAULT_PLAYER.specialMeter,
          maxSpecialMeter: DEFAULT_PLAYER.maxSpecialMeter,
          ownedItems: DEFAULT_PLAYER.ownedItems,
          equippedItems: DEFAULT_PLAYER.equippedItems,
        });
      }
    } catch (err) {
      console.error('Profile load error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const syncToDatabase = useCallback(async (updatedPlayer: Player) => {
    if (!user) return;
    
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          level: updatedPlayer.level,
          coins: updatedPlayer.coins,
          health: updatedPlayer.health,
          max_health: updatedPlayer.maxHealth,
          energy: updatedPlayer.energy,
          max_energy: updatedPlayer.maxEnergy,
          unlocked_levels: updatedPlayer.unlockedLevels,
          completed_levels: updatedPlayer.completedLevels,
          high_scores: updatedPlayer.highScores,
        })
        .eq('id', user.id);

      if (error) {
        console.error('Error syncing to database:', error);
      }
    } catch (err) {
      console.error('Database sync error:', err);
    }
  }, [user]);

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
    setPlayer(DEFAULT_PLAYER);
    setGameState(DEFAULT_GAME_STATE);
  }, []);

  const saveProgress = useCallback(async () => {
    if (user) {
      await syncToDatabase(player);
    }
  }, [player, syncToDatabase, user]);

  const unlockLevel = useCallback((levelId: number) => {
    setPlayer(prev => {
      if (prev.unlockedLevels.includes(levelId)) return prev;
      const updated = {
        ...prev,
        unlockedLevels: [...prev.unlockedLevels, levelId],
      };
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
      syncToDatabase(updated);
      return updated;
    });
  }, [syncToDatabase]);

  const addCoins = useCallback((amount: number) => {
    setPlayer(prev => {
      const updated = { ...prev, coins: prev.coins + amount };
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
    user,
    session,
    player,
    gameState,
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
    isLoggedIn: !!user && !!player.username,
    isLoading,
  };
};
