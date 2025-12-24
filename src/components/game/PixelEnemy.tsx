import React, { memo } from 'react';
import { EnemyType } from '@/types/game';

interface PixelEnemyProps {
  x: number;
  y: number;
  type: EnemyType;
  isFacingRight: boolean;
  health: number;
  maxHealth: number;
  isAttacking: boolean;
  scale?: number;
}

const ENEMY_COLORS: Record<EnemyType, { body: string; accent: string; eyes: string }> = {
  slime: { body: '#22c55e', accent: '#16a34a', eyes: '#ffffff' },
  skeleton: { body: '#e5e5e5', accent: '#a3a3a3', eyes: '#ef4444' },
  goblin: { body: '#84cc16', accent: '#65a30d', eyes: '#fbbf24' },
  bat: { body: '#6b21a8', accent: '#581c87', eyes: '#ef4444' },
  spider: { body: '#1c1917', accent: '#44403c', eyes: '#ef4444' },
  scorpion: { body: '#92400e', accent: '#78350f', eyes: '#000000' },
  mummy: { body: '#d4d4d8', accent: '#a1a1aa', eyes: '#fbbf24' },
  ghost: { body: '#c4b5fd', accent: '#a78bfa', eyes: '#3b82f6' },
  demon: { body: '#dc2626', accent: '#991b1b', eyes: '#fbbf24' },
  boss: { body: '#7c3aed', accent: '#5b21b6', eyes: '#ef4444' },
};

export const PixelEnemy = memo(({
  x,
  y,
  type,
  isFacingRight,
  health,
  maxHealth,
  isAttacking,
  scale = 1,
}: PixelEnemyProps) => {
  const colors = ENEMY_COLORS[type];
  const healthPercentage = (health / maxHealth) * 100;
  const isBoss = type === 'boss';
  const size = isBoss ? 80 : 40;

  const renderSlime = () => (
    <svg width={size} height={size} viewBox="0 0 40 40" className="drop-shadow-lg animate-bounce-small">
      <ellipse cx="20" cy="32" rx="18" ry="8" fill={colors.accent} opacity="0.5" />
      <ellipse cx="20" cy="24" rx="16" ry="16" fill={colors.body} />
      <ellipse cx="20" cy="20" rx="12" ry="12" fill={colors.accent} opacity="0.3" />
      <ellipse cx="14" cy="18" rx="4" ry="5" fill={colors.eyes} />
      <ellipse cx="26" cy="18" rx="4" ry="5" fill={colors.eyes} />
      <circle cx="14" cy="19" r="2" fill="#000" />
      <circle cx="26" cy="19" r="2" fill="#000" />
      <ellipse cx="20" cy="28" rx="4" ry="2" fill={colors.accent} />
    </svg>
  );

  const renderSkeleton = () => (
    <svg width={size} height={size} viewBox="0 0 40 48" className="drop-shadow-lg animate-enemy-walk">
      {/* Skull */}
      <rect x="12" y="4" width="16" height="14" fill={colors.body} rx="2" />
      <rect x="14" y="8" width="5" height="5" fill="#000" />
      <rect x="21" y="8" width="5" height="5" fill="#000" />
      <circle cx="16" cy="10" r="1" fill={colors.eyes} />
      <circle cx="23" cy="10" r="1" fill={colors.eyes} />
      <rect x="17" y="14" width="6" height="3" fill="#000" />
      
      {/* Spine */}
      <rect x="18" y="18" width="4" height="12" fill={colors.body} />
      
      {/* Ribs */}
      <rect x="10" y="20" width="20" height="2" fill={colors.body} />
      <rect x="12" y="24" width="16" height="2" fill={colors.body} />
      <rect x="14" y="28" width="12" height="2" fill={colors.body} />
      
      {/* Arms */}
      <rect x="4" y="20" width="6" height="3" fill={colors.body} />
      <rect x="4" y="23" width="3" height="10" fill={colors.accent} />
      <rect x="30" y="20" width="6" height="3" fill={colors.body} />
      <rect x="33" y="23" width="3" height="10" fill={colors.accent} />
      
      {/* Legs */}
      <rect x="14" y="30" width="4" height="14" fill={colors.accent} />
      <rect x="22" y="30" width="4" height="14" fill={colors.accent} />
      <rect x="12" y="42" width="6" height="3" fill={colors.body} />
      <rect x="22" y="42" width="6" height="3" fill={colors.body} />
    </svg>
  );

  const renderGoblin = () => (
    <svg width={size} height={size} viewBox="0 0 40 48" className="drop-shadow-lg animate-enemy-walk">
      {/* Ears */}
      <polygon points="4,16 12,8 12,20" fill={colors.accent} />
      <polygon points="36,16 28,8 28,20" fill={colors.accent} />
      
      {/* Head */}
      <rect x="10" y="8" width="20" height="16" fill={colors.body} rx="3" />
      
      {/* Eyes */}
      <rect x="14" y="12" width="5" height="6" fill={colors.eyes} />
      <rect x="21" y="12" width="5" height="6" fill={colors.eyes} />
      <circle cx="16" cy="15" r="2" fill="#000" />
      <circle cx="23" cy="15" r="2" fill="#000" />
      
      {/* Nose */}
      <ellipse cx="20" cy="18" rx="3" ry="2" fill={colors.accent} />
      
      {/* Mouth */}
      <rect x="14" y="21" width="12" height="2" fill="#000" />
      <rect x="15" y="20" width="2" height="2" fill="#fff" />
      <rect x="23" y="20" width="2" height="2" fill="#fff" />
      
      {/* Body */}
      <rect x="12" y="24" width="16" height="14" fill="#8b5a2b" />
      
      {/* Arms */}
      <rect x="4" y="26" width="8" height="4" fill={colors.body} />
      <rect x="4" y="30" width="4" height="8" fill={colors.body} />
      <rect x="28" y="26" width="8" height="4" fill={colors.body} />
      <rect x="32" y="30" width="4" height="8" fill={colors.body} />
      
      {/* Legs */}
      <rect x="14" y="36" width="5" height="10" fill={colors.body} />
      <rect x="21" y="36" width="5" height="10" fill={colors.body} />
      <rect x="12" y="44" width="7" height="3" fill="#5c4033" />
      <rect x="21" y="44" width="7" height="3" fill="#5c4033" />
    </svg>
  );

  const renderBat = () => (
    <svg width={size} height={size} viewBox="0 0 40 32" className="drop-shadow-lg animate-float">
      {/* Wings */}
      <g className="origin-center animate-bounce-small">
        <path d="M4,20 Q0,10 8,8 L12,12 L10,18 Z" fill={colors.body} />
        <path d="M36,20 Q40,10 32,8 L28,12 L30,18 Z" fill={colors.body} />
      </g>
      
      {/* Body */}
      <ellipse cx="20" cy="18" rx="8" ry="10" fill={colors.body} />
      <ellipse cx="20" cy="16" rx="6" ry="6" fill={colors.accent} />
      
      {/* Ears */}
      <polygon points="14,6 16,12 12,10" fill={colors.body} />
      <polygon points="26,6 24,12 28,10" fill={colors.body} />
      
      {/* Eyes */}
      <circle cx="16" cy="14" r="3" fill={colors.eyes} />
      <circle cx="24" cy="14" r="3" fill={colors.eyes} />
      <circle cx="16" cy="14" r="1" fill="#000" />
      <circle cx="24" cy="14" r="1" fill="#000" />
      
      {/* Fangs */}
      <polygon points="17,22 18,26 19,22" fill="#fff" />
      <polygon points="21,22 22,26 23,22" fill="#fff" />
    </svg>
  );

  const renderBoss = () => (
    <svg width={size} height={size} viewBox="0 0 80 80" className="drop-shadow-lg">
      {/* Crown */}
      <polygon points="20,10 25,20 30,8 35,20 40,6 45,20 50,8 55,20 60,10 60,25 20,25" fill="#fbbf24" />
      <circle cx="40" cy="18" r="4" fill="#ef4444" />
      
      {/* Head */}
      <rect x="18" y="22" width="44" height="28" fill={colors.body} rx="4" />
      
      {/* Eyes */}
      <rect x="26" y="30" width="10" height="10" fill={colors.eyes} />
      <rect x="44" y="30" width="10" height="10" fill={colors.eyes} />
      <rect x="28" y="32" width="4" height="4" fill="#000" />
      <rect x="46" y="32" width="4" height="4" fill="#000" />
      
      {/* Evil grin */}
      <rect x="28" y="44" width="24" height="4" fill="#000" />
      <polygon points="28,44 32,40 36,44" fill="#fff" />
      <polygon points="44,44 48,40 52,44" fill="#fff" />
      
      {/* Shoulders */}
      <rect x="8" y="48" width="64" height="8" fill={colors.accent} />
      
      {/* Cape */}
      <polygon points="8,56 0,80 20,70 40,80 60,70 80,80 72,56" fill="#dc2626" />
      
      {/* Body */}
      <rect x="20" y="54" width="40" height="20" fill={colors.body} />
      
      {/* Belt */}
      <rect x="20" y="68" width="40" height="4" fill="#fbbf24" />
      <rect x="36" y="66" width="8" height="8" fill="#000" />
      <circle cx="40" cy="70" r="2" fill="#fbbf24" />
      
      {/* Arms */}
      <rect x="4" y="52" width="12" height="20" fill={colors.body} />
      <rect x="64" y="52" width="12" height="20" fill={colors.body} />
      
      {/* Fists */}
      <rect x="2" y="70" width="14" height="8" fill={colors.accent} />
      <rect x="64" y="70" width="14" height="8" fill={colors.accent} />
    </svg>
  );

  const renderEnemy = () => {
    switch (type) {
      case 'slime':
        return renderSlime();
      case 'skeleton':
        return renderSkeleton();
      case 'goblin':
        return renderGoblin();
      case 'bat':
        return renderBat();
      case 'boss':
        return renderBoss();
      default:
        return renderSlime();
    }
  };

  return (
    <div
      className={`absolute transition-all duration-75 ${isAttacking ? 'animate-shake' : ''}`}
      style={{
        left: x,
        top: y,
        transform: `scaleX(${isFacingRight ? 1 : -1}) scale(${scale})`,
        transformOrigin: 'center bottom',
      }}
    >
      {/* Health bar */}
      <div className={`absolute -top-3 left-1/2 -translate-x-1/2 ${isBoss ? 'w-20' : 'w-10'} h-1.5 bg-muted border border-border rounded-sm overflow-hidden`}>
        <div 
          className="h-full bg-gradient-to-r from-red-400 to-red-600 transition-all duration-200"
          style={{ width: `${healthPercentage}%` }}
        />
      </div>
      
      {renderEnemy()}
      
      {/* Attack indicator */}
      {isAttacking && (
        <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-destructive font-pixel text-xs animate-bounce-small">
          !
        </div>
      )}
    </div>
  );
});

PixelEnemy.displayName = 'PixelEnemy';
