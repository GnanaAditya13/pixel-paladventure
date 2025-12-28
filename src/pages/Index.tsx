import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGameState } from '@/hooks/useGameState';
import { MainMenu } from '@/components/screens/MainMenu';
import { LevelSelect } from '@/components/screens/LevelSelect';
import { GameCanvas } from '@/components/game/GameCanvas';
import { MultiplayerLobby } from '@/components/screens/MultiplayerLobby';
import { MultiplayerBattle } from '@/components/game/MultiplayerBattle';
import { toast } from 'sonner';

type Screen = 'menu' | 'levelSelect' | 'game' | 'multiplayer' | 'battle';

const Index = () => {
  const [currentScreen, setCurrentScreen] = useState<Screen>('menu');
  const [selectedLevel, setSelectedLevel] = useState<number | null>(null);
  const [battleRoomId, setBattleRoomId] = useState<string | null>(null);
  const [isHostPlayer, setIsHostPlayer] = useState(false);
  const [gameKey, setGameKey] = useState(0);
  const navigate = useNavigate();
  
  const {
    user,
    player,
    logout,
    completeLevel,
    addCoins,
    isLoggedIn,
    isLoading,
  } = useGameState();

  // Redirect to auth if not logged in
  useEffect(() => {
    if (!isLoading && !user) {
      navigate('/auth');
    }
  }, [user, isLoading, navigate]);

  const handleLogout = async () => {
    await logout();
    navigate('/auth');
  };

  const handleSelectLevel = (levelId: number) => {
    setSelectedLevel(levelId);
    setGameKey(prev => prev + 1);
    setCurrentScreen('game');
  };

  const handleGameComplete = (score: number, coins: number) => {
    if (selectedLevel) {
      completeLevel(selectedLevel, score);
      addCoins(coins);
    }
  };

  const handleNextLevel = () => {
    if (selectedLevel && selectedLevel < 30) {
      const nextLevel = selectedLevel + 1;
      setSelectedLevel(nextLevel);
      setGameKey(prev => prev + 1);
    }
  };

  const handleExitGame = () => {
    setSelectedLevel(null);
    setCurrentScreen('levelSelect');
  };

  const handleStartBattle = (roomId: string, isHost: boolean) => {
    setBattleRoomId(roomId);
    setIsHostPlayer(isHost);
    setCurrentScreen('battle');
  };

  const handleBattleWin = () => {
    toast.success('You won the battle!');
    addCoins(500);
    setBattleRoomId(null);
    setCurrentScreen('multiplayer');
  };

  const handleBattleLose = () => {
    toast.error('You lost the battle!');
    setBattleRoomId(null);
    setCurrentScreen('multiplayer');
  };

  const handleExitBattle = () => {
    setBattleRoomId(null);
    setCurrentScreen('multiplayer');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center animate-pulse">
          <div className="font-pixel text-2xl text-primary mb-4">LOADING...</div>
          <div className="font-retro text-muted-foreground">Preparing your adventure</div>
        </div>
      </div>
    );
  }

  if (!isLoggedIn) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      {currentScreen === 'menu' && (
        <MainMenu
          player={player}
          onSoloMode={() => setCurrentScreen('levelSelect')}
          onMultiplayerMode={() => setCurrentScreen('multiplayer')}
          onLogout={handleLogout}
        />
      )}
      
      {currentScreen === 'levelSelect' && (
        <LevelSelect
          player={player}
          onSelectLevel={handleSelectLevel}
          onBack={() => setCurrentScreen('menu')}
        />
      )}
      
      {currentScreen === 'game' && selectedLevel && (
        <GameCanvas
          key={gameKey}
          levelId={selectedLevel}
          onComplete={handleGameComplete}
          onExit={handleExitGame}
          onNextLevel={handleNextLevel}
        />
      )}

      {currentScreen === 'multiplayer' && (
        <MultiplayerLobby
          player={player}
          onStartBattle={handleStartBattle}
          onBack={() => setCurrentScreen('menu')}
        />
      )}

      {currentScreen === 'battle' && battleRoomId && (
        <MultiplayerBattle
          roomId={battleRoomId}
          player={player}
          isHost={isHostPlayer}
          onExit={handleExitBattle}
          onWin={handleBattleWin}
          onLose={handleBattleLose}
        />
      )}
    </div>
  );
};

export default Index;
