import React, { useState, useEffect } from 'react';
import { useGameState } from '@/hooks/useGameState';
import { LoginScreen } from '@/components/screens/LoginScreen';
import { MainMenu } from '@/components/screens/MainMenu';
import { LevelSelect } from '@/components/screens/LevelSelect';
import { GameCanvas } from '@/components/game/GameCanvas';
import { MultiplayerLobby } from '@/components/screens/MultiplayerLobby';
import { MultiplayerBattle } from '@/components/game/MultiplayerBattle';
import { toast } from 'sonner';

type Screen = 'login' | 'menu' | 'levelSelect' | 'game' | 'multiplayer' | 'battle';

const Index = () => {
  const [currentScreen, setCurrentScreen] = useState<Screen>('login');
  const [selectedLevel, setSelectedLevel] = useState<number | null>(null);
  const [battleRoomId, setBattleRoomId] = useState<string | null>(null);
  const [isHostPlayer, setIsHostPlayer] = useState(false);
  const [gameKey, setGameKey] = useState(0); // Key to force remount GameCanvas
  
  const {
    player,
    login,
    logout,
    completeLevel,
    addCoins,
    isLoggedIn,
  } = useGameState();

  const handleLogin = (username: string) => {
    login(username);
    setCurrentScreen('menu');
  };

  const handleLogout = () => {
    logout();
    setCurrentScreen('login');
  };

  const handleSelectLevel = (levelId: number) => {
    setSelectedLevel(levelId);
    setGameKey(prev => prev + 1); // Force new game instance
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
      setGameKey(prev => prev + 1); // Force remount with new level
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

  return (
    <div className="min-h-screen bg-background">
      {currentScreen === 'login' && (
        <LoginScreen onLogin={handleLogin} />
      )}
      
      {currentScreen === 'menu' && isLoggedIn && (
        <MainMenu
          player={player}
          onSoloMode={() => setCurrentScreen('levelSelect')}
          onMultiplayerMode={() => setCurrentScreen('multiplayer')}
          onLogout={handleLogout}
        />
      )}
      
      {currentScreen === 'levelSelect' && isLoggedIn && (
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

      {currentScreen === 'multiplayer' && isLoggedIn && (
        <MultiplayerLobby
          player={player}
          onStartBattle={handleStartBattle}
          onBack={() => setCurrentScreen('menu')}
        />
      )}

      {currentScreen === 'battle' && battleRoomId && isLoggedIn && (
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
