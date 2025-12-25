import React, { useState, forwardRef } from 'react';
import { Player } from '@/types/game';

interface MainMenuProps {
  player: Player;
  onSoloMode: () => void;
  onMultiplayerMode: () => void;
  onLogout: () => void;
}

export const MainMenu = forwardRef<HTMLDivElement, MainMenuProps>(({
  player,
  onSoloMode,
  onMultiplayerMode,
  onLogout,
}, ref) => {
  const [showStory, setShowStory] = useState(false);

  const completedCount = player.completedLevels.length;
  const totalLevels = 30;
  const progressPercentage = (completedCount / totalLevels) * 100;

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated background */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Floating particles */}
        {Array.from({ length: 30 }).map((_, i) => (
          <div
            key={i}
            className="absolute w-2 h-2 rounded-full animate-float"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              backgroundColor: i % 3 === 0 ? 'hsl(var(--primary))' : i % 3 === 1 ? 'hsl(var(--secondary))' : 'hsl(var(--accent))',
              opacity: 0.3,
              animationDelay: `${Math.random() * 3}s`,
              animationDuration: `${3 + Math.random() * 2}s`,
            }}
          />
        ))}
      </div>

      {/* Scanlines */}
      <div className="absolute inset-0 scanlines pointer-events-none" />

      <div className="pixel-panel p-8 w-full max-w-lg z-10 animate-pixel-fade">
        {/* Player info */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 pixel-border flex items-center justify-center bg-muted">
              <svg width="32" height="32" viewBox="0 0 40 48">
                <rect x="12" y="4" width="16" height="10" fill="#3d2314" />
                <rect x="12" y="12" width="16" height="12" fill="#f4c89a" />
                <rect x="14" y="16" width="4" height="4" fill="#2d1810" />
                <rect x="22" y="16" width="4" height="4" fill="#2d1810" />
                <rect x="10" y="24" width="20" height="14" fill="#2563eb" />
              </svg>
            </div>
            <div>
              <h2 className="text-sm font-pixel text-foreground">{player.username}</h2>
              <p className="text-xs font-retro text-muted-foreground">Level {player.level} Hero</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <svg width="16" height="16" viewBox="0 0 16 16" className="animate-coin-spin">
              <circle cx="8" cy="8" r="7" fill="#fbbf24" />
              <circle cx="8" cy="8" r="5" fill="#f59e0b" />
              <text x="8" y="11" textAnchor="middle" fill="#92400e" fontSize="8" fontWeight="bold">$</text>
            </svg>
            <span className="text-sm font-pixel text-coin">{player.coins}</span>
          </div>
        </div>

        {/* Progress bar */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-retro text-muted-foreground">Progress</span>
            <span className="text-xs font-pixel text-primary">{completedCount}/{totalLevels}</span>
          </div>
          <div className="w-full h-3 bg-muted rounded-sm overflow-hidden border-2 border-border">
            <div 
              className="h-full bg-gradient-to-r from-primary to-primary/70 transition-all duration-500"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        </div>

        {/* Title */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-pixel text-primary text-shadow-pixel mb-2">
            MAIN MENU
          </h1>
          <p className="text-sm font-retro text-muted-foreground">
            Choose your adventure mode
          </p>
        </div>

        {/* Menu buttons */}
        <div className="space-y-4">
          <button
            onClick={onSoloMode}
            className="pixel-button w-full text-primary-foreground flex items-center justify-center gap-3"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z"/>
            </svg>
            SOLO MODE
          </button>

          <button
            onClick={onMultiplayerMode}
            className="pixel-button-secondary w-full text-secondary-foreground flex items-center justify-center gap-3"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
              <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/>
            </svg>
            MULTIPLAYER
          </button>

          <button
            onClick={() => setShowStory(true)}
            className="pixel-panel w-full py-3 text-center font-pixel text-sm text-foreground hover:bg-muted transition-colors"
          >
            📖 STORY
          </button>

          <button
            onClick={onLogout}
            className="pixel-button-danger w-full text-destructive-foreground text-sm"
          >
            LOGOUT
          </button>
        </div>

        {/* Quick stats */}
        <div className="mt-6 grid grid-cols-3 gap-2">
          <div className="pixel-panel p-2 text-center">
            <div className="text-lg font-pixel text-primary">{completedCount}</div>
            <div className="text-[10px] font-retro text-muted-foreground">Completed</div>
          </div>
          <div className="pixel-panel p-2 text-center">
            <div className="text-lg font-pixel text-secondary">{player.unlockedLevels.length}</div>
            <div className="text-[10px] font-retro text-muted-foreground">Unlocked</div>
          </div>
          <div className="pixel-panel p-2 text-center">
            <div className="text-lg font-pixel text-accent">
              {Object.values(player.highScores).reduce((a, b) => a + b, 0)}
            </div>
            <div className="text-[10px] font-retro text-muted-foreground">Total Score</div>
          </div>
        </div>
      </div>

      {/* Story modal */}
      {showStory && (
        <div className="fixed inset-0 bg-background/90 flex items-center justify-center z-50 p-4">
          <div className="pixel-panel p-6 max-w-md w-full max-h-[80vh] overflow-y-auto animate-pixel-fade">
            <h2 className="text-xl font-pixel text-primary mb-4 text-center">THE STORY</h2>
            
            <div className="space-y-4 text-sm font-retro text-foreground">
              <p>
                <span className="text-secondary font-pixel">Chapter 1:</span> You are a young hero chosen by destiny. 
                With your loyal dog companion by your side, you must travel across three mystical lands to defeat 
                the Dark Lord and save the kingdom.
              </p>
              
              <p>
                <span className="text-secondary font-pixel">Chapter 2:</span> Having conquered the forest, 
                the scorching Desert Wasteland awaits. Ancient pharaohs have risen from their tombs, 
                cursed by dark magic.
              </p>
              
              <p>
                <span className="text-secondary font-pixel">Chapter 3:</span> The Crystal Caverns hold 
                the key to defeating the Dark Lord. Navigate treacherous underground paths and face 
                your greatest fears.
              </p>
            </div>

            <button
              onClick={() => setShowStory(false)}
              className="pixel-button w-full mt-6"
            >
              CLOSE
            </button>
          </div>
        </div>
      )}
    </div>
  );
});

MainMenu.displayName = 'MainMenu';
