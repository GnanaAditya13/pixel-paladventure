import React, { useState } from 'react';
import { Player } from '@/types/game';
import { WORLDS } from '@/data/levels';

interface WorldMapProps {
  player: Player;
  onSelectLevel: (levelId: number) => void;
  onBack: () => void;
}

export const WorldMap: React.FC<WorldMapProps> = ({ player, onSelectLevel, onBack }) => {
  const [hoveredWorld, setHoveredWorld] = useState<number | null>(null);
  const [selectedWorld, setSelectedWorld] = useState<number | null>(null);

  const getWorldProgress = (worldId: number) => {
    const world = WORLDS.find(w => w.id === worldId);
    if (!world) return { completed: 0, total: 0 };
    const completed = world.levels.filter(l => player.completedLevels.includes(l.id)).length;
    return { completed, total: world.levels.length };
  };

  const isWorldUnlocked = (worldId: number) => {
    const world = WORLDS.find(w => w.id === worldId);
    return world ? player.completedLevels.length >= world.unlockRequirement : false;
  };

  const renderWorldNode = (world: typeof WORLDS[0], index: number) => {
    const isUnlocked = isWorldUnlocked(world.id);
    const progress = getWorldProgress(world.id);
    const isCompleted = progress.completed === progress.total;
    const isHovered = hoveredWorld === world.id;
    const isSelected = selectedWorld === world.id;

    const positions = [
      { x: 20, y: 60 },
      { x: 50, y: 30 },
      { x: 80, y: 55 },
    ];

    const pos = positions[index] || positions[0];

    return (
      <g key={world.id}>
        {/* Connection line to next world */}
        {index < WORLDS.length - 1 && (
          <line
            x1={`${pos.x + 5}%`}
            y1={`${pos.y}%`}
            x2={`${positions[index + 1].x - 3}%`}
            y2={`${positions[index + 1].y}%`}
            stroke={isWorldUnlocked(world.id + 1) ? 'hsl(var(--primary))' : 'hsl(var(--muted))'}
            strokeWidth="4"
            strokeDasharray={isWorldUnlocked(world.id + 1) ? '0' : '10,5'}
            className="transition-all duration-500"
          />
        )}

        {/* World node */}
        <g
          className={`cursor-pointer transition-transform duration-300 ${isUnlocked ? 'hover:scale-110' : 'opacity-50'}`}
          style={{ transform: `translate(${pos.x}%, ${pos.y}%)` }}
          onMouseEnter={() => isUnlocked && setHoveredWorld(world.id)}
          onMouseLeave={() => setHoveredWorld(null)}
          onClick={() => isUnlocked && setSelectedWorld(isSelected ? null : world.id)}
        >
          <circle
            cx="0"
            cy="0"
            r="45"
            fill={isCompleted ? 'hsl(var(--primary))' : isUnlocked ? 'hsl(var(--secondary))' : 'hsl(var(--muted))'}
            stroke={isSelected ? 'hsl(var(--accent))' : isHovered ? 'white' : 'hsl(var(--border))'}
            strokeWidth={isSelected || isHovered ? '4' : '2'}
            className="transition-all duration-300"
          />

          {/* World icon */}
          <text
            x="0"
            y="5"
            textAnchor="middle"
            fontSize="28"
            className="pointer-events-none"
          >
            {world.id === 1 ? '🌲' : world.id === 2 ? '🏜️' : '💎'}
          </text>

          {/* Lock icon if not unlocked */}
          {!isUnlocked && (
            <text x="0" y="5" textAnchor="middle" fontSize="24">🔒</text>
          )}

          {/* Stars for completion */}
          {isCompleted && (
            <text x="0" y="-55" textAnchor="middle" fontSize="16">⭐⭐⭐</text>
          )}
        </g>
      </g>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-900 via-blue-800 to-purple-900 relative overflow-hidden">
      {/* Animated stars background */}
      <div className="absolute inset-0">
        {Array.from({ length: 50 }).map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-white rounded-full animate-pulse"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 2}s`,
              opacity: 0.3 + Math.random() * 0.7,
            }}
          />
        ))}
      </div>

      {/* Header */}
      <div className="relative z-10 p-4">
        <div className="flex items-center justify-between mb-4">
          <button onClick={onBack} className="pixel-button text-sm px-4 py-2">
            ← BACK
          </button>
          <h1 className="text-2xl font-pixel text-white text-shadow-pixel">WORLD MAP</h1>
          <div className="pixel-panel px-4 py-2 flex items-center gap-2">
            <span className="animate-coin-spin">🪙</span>
            <span className="text-sm font-pixel text-coin">{player.coins}</span>
          </div>
        </div>
      </div>

      {/* Map SVG */}
      <div className="relative z-10 max-w-4xl mx-auto px-4" style={{ height: 'calc(100vh - 200px)' }}>
        <svg viewBox="-100 -100 400 300" className="w-full h-full">
          {WORLDS.map((world, idx) => renderWorldNode(world, idx))}
        </svg>
      </div>

      {/* World details panel */}
      {selectedWorld && (
        <div className="fixed bottom-4 left-4 right-4 max-w-lg mx-auto z-20 animate-fade-in">
          <div className="pixel-panel p-6">
            {(() => {
              const world = WORLDS.find(w => w.id === selectedWorld)!;
              const progress = getWorldProgress(selectedWorld);
              
              return (
                <>
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-pixel text-foreground">{world.name}</h2>
                    <span className="text-2xl">
                      {world.id === 1 ? '🌲' : world.id === 2 ? '🏜️' : '💎'}
                    </span>
                  </div>
                  
                  <p className="text-sm font-retro text-muted-foreground mb-4">
                    {world.description}
                  </p>

                  {/* Progress bar */}
                  <div className="mb-4">
                    <div className="flex justify-between text-xs font-pixel mb-1">
                      <span className="text-muted-foreground">Progress</span>
                      <span className="text-primary">{progress.completed}/{progress.total}</span>
                    </div>
                    <div className="w-full h-3 bg-muted rounded overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-primary to-secondary transition-all"
                        style={{ width: `${(progress.completed / progress.total) * 100}%` }}
                      />
                    </div>
                  </div>

                  {/* Level buttons */}
                  <div className="grid grid-cols-5 gap-2 mb-4">
                    {world.levels.map(level => {
                      const isUnlocked = player.unlockedLevels.includes(level.id);
                      const isCompleted = player.completedLevels.includes(level.id);
                      const isBoss = level.id % 10 === 0;
                      
                      return (
                        <button
                          key={level.id}
                          onClick={() => isUnlocked && onSelectLevel(level.id)}
                          disabled={!isUnlocked}
                          className={`aspect-square pixel-panel flex items-center justify-center text-sm font-pixel transition-all ${
                            isCompleted ? 'bg-primary/30 border-primary' : 
                            isUnlocked ? 'hover:scale-110 hover:border-secondary' : 
                            'opacity-50 cursor-not-allowed'
                          } ${isBoss ? 'border-destructive' : ''}`}
                        >
                          {isUnlocked ? (
                            isBoss ? '👑' : level.id
                          ) : '🔒'}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    onClick={() => setSelectedWorld(null)}
                    className="pixel-button-secondary w-full text-sm"
                  >
                    CLOSE
                  </button>
                </>
              );
            })()}
          </div>
        </div>
      )}

      {/* World legend */}
      <div className="fixed bottom-4 right-4 pixel-panel p-3 z-10">
        <div className="text-xs font-retro text-muted-foreground space-y-1">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-primary" />
            <span>Completed</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-secondary" />
            <span>Available</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-muted" />
            <span>Locked</span>
          </div>
        </div>
      </div>
    </div>
  );
};
