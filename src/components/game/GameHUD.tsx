import React, { memo } from 'react';

interface GameHUDProps {
  score: number;
  coins: number;
  health: number;
  maxHealth: number;
  lives: number;
  level: number;
  world: number;
  ammo?: number;
  maxAmmo?: number;
  onPause: () => void;
}

export const GameHUD = memo(({
  score,
  coins,
  health,
  maxHealth,
  lives,
  level,
  world,
  ammo = 10,
  maxAmmo = 10,
  onPause,
}: GameHUDProps) => {
  const healthPercentage = (health / maxHealth) * 100;

  return (
    <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-start z-50">
      {/* Left side - Health, Lives, Level */}
      <div className="flex flex-col gap-2">
        {/* Level indicator */}
        <div className="pixel-panel px-3 py-1.5 flex items-center gap-2">
          <span className="text-xs font-pixel text-secondary">W{world}</span>
          <span className="text-sm font-pixel text-foreground">L{level}</span>
        </div>
        
        {/* Health bar */}
        <div className="pixel-panel p-2">
          <div className="flex items-center gap-2 mb-1">
            <svg width="16" height="16" viewBox="0 0 16 16">
              <path 
                d="M8 14s-6-4-6-8c0-2.5 2-4 4-4 1 0 2 .5 2 2 0-1.5 1-2 2-2 2 0 4 1.5 4 4 0 4-6 8-6 8z" 
                fill="hsl(var(--health))"
              />
            </svg>
            <span className="text-xs font-pixel text-muted-foreground">HP</span>
          </div>
          <div className="w-32 h-4 health-bar rounded-sm overflow-hidden">
            <div 
              className="h-full health-fill transition-all duration-300"
              style={{ width: `${healthPercentage}%` }}
            />
          </div>
        </div>
        
        {/* Lives */}
        <div className="pixel-panel px-3 py-1.5 flex items-center gap-2">
          <span className="text-xs text-muted-foreground font-retro">LIVES</span>
          <div className="flex gap-1">
            {Array.from({ length: 3 }).map((_, i) => (
              <svg key={i} width="14" height="14" viewBox="0 0 16 16" opacity={i < lives ? 1 : 0.3}>
                <circle cx="8" cy="8" r="7" fill="#fbbf24" />
                <circle cx="6" cy="6" r="2" fill="#000" />
                <circle cx="10" cy="6" r="2" fill="#000" />
                <ellipse cx="8" cy="10" rx="3" ry="2" fill="#000" />
              </svg>
            ))}
          </div>
        </div>
      </div>
      
      {/* Center - Score */}
      <div className="pixel-panel px-4 py-2 text-center">
        <div className="text-xs text-muted-foreground font-retro mb-1">SCORE</div>
        <div className="text-lg font-pixel text-secondary glow-gold" style={{ textShadow: '0 0 10px hsl(45 100% 50% / 0.5)' }}>
          {score.toLocaleString()}
        </div>
      </div>
      
      {/* Right side - Coins, Ammo, Pause */}
      <div className="flex flex-col gap-2 items-end">
        {/* Pause button */}
        <button 
          onClick={onPause}
          className="pixel-button px-3 py-1.5 text-xs"
        >
          II
        </button>
        
        {/* Coins */}
        <div className="pixel-panel px-3 py-1.5 flex items-center gap-2">
          <svg width="16" height="16" viewBox="0 0 16 16" className="animate-coin-spin">
            <circle cx="8" cy="8" r="7" fill="#fbbf24" />
            <circle cx="8" cy="8" r="5" fill="#f59e0b" />
            <text x="8" y="11" textAnchor="middle" fill="#92400e" fontSize="8" fontWeight="bold">$</text>
          </svg>
          <span className="text-sm font-pixel text-coin">{coins}</span>
        </div>
        
        {/* Ammo */}
        <div className="pixel-panel px-3 py-1.5 flex items-center gap-2">
          <svg width="16" height="12" viewBox="0 0 16 12">
            <rect x="0" y="4" width="12" height="4" fill="#6b7280" />
            <rect x="12" y="2" width="4" height="8" fill="#4b5563" />
            <rect x="1" y="5" width="10" height="2" fill="#9ca3af" />
          </svg>
          <span className="text-xs font-retro text-muted-foreground">{ammo}/{maxAmmo}</span>
        </div>
      </div>
    </div>
  );
});

GameHUD.displayName = 'GameHUD';
