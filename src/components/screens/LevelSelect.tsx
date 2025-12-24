import React, { useState } from 'react';
import { Player } from '@/types/game';
import { WORLDS } from '@/data/levels';

interface LevelSelectProps {
  player: Player;
  onSelectLevel: (levelId: number) => void;
  onBack: () => void;
}

export const LevelSelect: React.FC<LevelSelectProps> = ({ player, onSelectLevel, onBack }) => {
  const [selectedWorld, setSelectedWorld] = useState(1);
  const world = WORLDS.find(w => w.id === selectedWorld)!;

  return (
    <div className={`min-h-screen p-4 relative overflow-hidden bg-gradient-to-b ${world.backgroundGradient}`}>
      <div className="absolute inset-0 scanlines pointer-events-none" />
      
      <div className="max-w-4xl mx-auto z-10 relative">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <button onClick={onBack} className="pixel-button text-sm px-4 py-2">← BACK</button>
          <div className="pixel-panel px-4 py-2 flex items-center gap-2">
            <span className="text-sm font-pixel text-coin">{player.coins}</span>
            <span className="text-xs">🪙</span>
          </div>
        </div>

        {/* World tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {WORLDS.map(w => {
            const isUnlocked = player.completedLevels.length >= w.unlockRequirement;
            return (
              <button
                key={w.id}
                onClick={() => isUnlocked && setSelectedWorld(w.id)}
                className={`pixel-panel px-4 py-2 whitespace-nowrap transition-all ${
                  selectedWorld === w.id ? 'border-primary glow-green' : ''
                } ${!isUnlocked ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105'}`}
                disabled={!isUnlocked}
              >
                <span className="text-xs font-pixel">{isUnlocked ? w.name : '🔒 Locked'}</span>
              </button>
            );
          })}
        </div>

        {/* World title */}
        <div className="text-center mb-6">
          <h1 className="text-2xl font-pixel text-foreground text-shadow-lg">{world.name}</h1>
          <p className="text-sm font-retro text-foreground/80 mt-2">{world.description}</p>
        </div>

        {/* Levels grid */}
        <div className="grid grid-cols-5 gap-4">
          {world.levels.map(level => {
            const isUnlocked = player.unlockedLevels.includes(level.id);
            const isCompleted = player.completedLevels.includes(level.id);
            const highScore = player.highScores[level.id] || 0;

            return (
              <button
                key={level.id}
                onClick={() => isUnlocked && onSelectLevel(level.id)}
                disabled={!isUnlocked}
                className={`level-card p-4 aspect-square flex flex-col items-center justify-center ${
                  isCompleted ? 'completed' : ''
                } ${!isUnlocked ? 'locked' : ''}`}
              >
                <span className="text-2xl font-pixel text-foreground">
                  {isUnlocked ? level.id : '🔒'}
                </span>
                {isCompleted && (
                  <div className="flex gap-0.5 mt-2">
                    {[1, 2, 3].map(star => (
                      <span key={star} className="text-xs">⭐</span>
                    ))}
                  </div>
                )}
                {isUnlocked && !isCompleted && (
                  <span className="text-[10px] font-retro text-muted-foreground mt-1">NEW</span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
