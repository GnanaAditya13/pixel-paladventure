import React, { useState } from 'react';
import { useGameState } from '@/hooks/useGameState';
import { LoginScreen } from '@/components/screens/LoginScreen';
import { MainMenu } from '@/components/screens/MainMenu';
import { LevelSelect } from '@/components/screens/LevelSelect';
import { GameCanvas } from '@/components/game/GameCanvas';

type Screen = 'login' | 'menu' | 'levelSelect' | 'game' | 'multiplayer';

const Index = () => {
  const [currentScreen, setCurrentScreen] = useState<Screen>('login');
  const [selectedLevel, setSelectedLevel] = useState<number | null>(null);
  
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
    setCurrentScreen('game');
  };

  const handleGameComplete = (score: number, coins: number) => {
    if (selectedLevel) {
      completeLevel(selectedLevel, score);
      addCoins(coins);
    }
  };

  const handleExitGame = () => {
    setSelectedLevel(null);
    setCurrentScreen('levelSelect');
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
          levelId={selectedLevel}
          onComplete={handleGameComplete}
          onExit={handleExitGame}
        />
      )}

      {currentScreen === 'multiplayer' && (
        <div className="min-h-screen bg-background flex items-center justify-center">
          <div className="pixel-panel p-8 text-center animate-pixel-fade">
            <h2 className="text-xl font-pixel text-primary mb-4">MULTIPLAYER</h2>
            <p className="text-sm font-retro text-muted-foreground mb-6">Coming soon! Battle your friends online.</p>
            <button onClick={() => setCurrentScreen('menu')} className="pixel-button">BACK</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Index;
