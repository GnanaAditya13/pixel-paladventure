import React, { memo } from 'react';

interface BossEnemyProps {
  x: number;
  y: number;
  health: number;
  maxHealth: number;
  isFacingRight: boolean;
  isAttacking: boolean;
  phase: number; // 1, 2, or 3 based on health
}

export const BossEnemy = memo<BossEnemyProps>(({ x, y, health, maxHealth, isFacingRight, isAttacking, phase }) => {
  const healthPercentage = (health / maxHealth) * 100;
  const glowPulse = Math.sin(Date.now() / 60) * 0.4 + 0.8;
  const breathe = Math.sin(Date.now() / 400) * 3;
  const armSwing = isAttacking ? Math.sin(Date.now() / 50) * 30 : Math.sin(Date.now() / 300) * 5;

  // Phase colors - gets angrier as health drops
  const bodyColor = phase === 1 ? '#7c3aed' : phase === 2 ? '#dc2626' : '#1a1a1a';
  const glowColor = phase === 1 ? 'rgba(124,58,237,0.4)' : phase === 2 ? 'rgba(220,38,38,0.5)' : 'rgba(250,204,21,0.6)';
  const eyeColor = phase === 1 ? '#ef4444' : phase === 2 ? '#fbbf24' : '#22d3ee';

  return (
    <div
      className="absolute"
      style={{
        left: x,
        top: y,
        transform: `scaleX(${isFacingRight ? 1 : -1})`,
        imageRendering: 'pixelated',
      }}
    >
      {/* Massive aura effect */}
      <div
        className="absolute rounded-full animate-pulse"
        style={{
          width: 240,
          height: 240,
          left: -40,
          top: -30,
          background: `radial-gradient(circle, ${glowColor} 0%, transparent 70%)`,
          opacity: glowPulse,
        }}
      />

      {/* Health bar - wider for boss */}
      <div
        className="absolute -top-12 left-1/2 w-40 h-5 overflow-hidden"
        style={{
          transform: `translateX(-50%) scaleX(${isFacingRight ? 1 : -1})`,
          backgroundColor: '#1a1a1a',
          border: '3px solid #000',
          boxShadow: '0 0 10px rgba(0,0,0,0.8)',
        }}
      >
        <div
          className="h-full transition-all duration-300"
          style={{
            width: `${healthPercentage}%`,
            background: phase === 1 
              ? 'linear-gradient(180deg, #a78bfa 0%, #7c3aed 50%, #5b21b6 100%)'
              : phase === 2
              ? 'linear-gradient(180deg, #fca5a5 0%, #dc2626 50%, #991b1b 100%)'
              : 'linear-gradient(180deg, #fde047 0%, #eab308 50%, #a16207 100%)',
            boxShadow: `0 0 8px ${glowColor}`,
          }}
        />
      </div>

      {/* Boss name */}
      <div
        className="absolute -top-20 left-1/2 font-pixel text-lg whitespace-nowrap"
        style={{
          transform: `translateX(-50%) scaleX(${isFacingRight ? 1 : -1})`,
          color: phase === 1 ? '#a78bfa' : phase === 2 ? '#f87171' : '#fde047',
          textShadow: `2px 2px 0 #000, 0 0 20px ${glowColor}`,
        }}
      >
        DARK LORD {phase === 3 && '⚡ ENRAGED ⚡'}
      </div>

      <svg width="160" height="180" viewBox="0 0 160 180">
        {/* Shadow */}
        <ellipse cx="80" cy="175" rx="60" ry="10" fill="rgba(0,0,0,0.6)" />

        {/* Cape flowing behind */}
        <path
          d="M30,90 Q20,140 10,180 L80,160 L150,180 Q140,140 130,90"
          fill="#991b1b"
          style={{ transform: `scaleY(${1 + breathe * 0.01})`, transformOrigin: '80px 90px' }}
        />
        <path d="M30,90 Q25,130 20,170 L70,155" fill="#7f1d1d" />

        {/* Legs */}
        <rect x="50" y="140" width="20" height="35" fill="#4c1d95" />
        <rect x="90" y="140" width="20" height="35" fill="#4c1d95" />
        <rect x="45" y="170" width="30" height="10" fill="#1a1a1a" />
        <rect x="85" y="170" width="30" height="10" fill="#1a1a1a" />

        {/* Body armor */}
        <rect x="40" y="85" width="80" height="60" fill={bodyColor} rx="4" />
        <rect x="50" y="90" width="60" height="50" fill={phase === 1 ? '#8b5cf6' : phase === 2 ? '#ef4444' : '#374151'} />
        
        {/* Chest emblem */}
        <polygon points="80,95 90,115 80,135 70,115" fill="#fbbf24" />
        <polygon points="80,100 85,115 80,128 75,115" fill="#f59e0b" />

        {/* Shoulder pauldrons */}
        <ellipse cx="35" cy="90" rx="20" ry="15" fill="#5b21b6" />
        <ellipse cx="125" cy="90" rx="20" ry="15" fill="#5b21b6" />
        <circle cx="35" cy="90" r="8" fill="#fbbf24" />
        <circle cx="125" cy="90" r="8" fill="#fbbf24" />

        {/* Arms */}
        <g style={{ transform: `rotate(${armSwing}deg)`, transformOrigin: '35px 90px' }}>
          <rect x="15" y="90" width="20" height="50" fill={bodyColor} />
          <rect x="10" y="135" width="28" height="15" fill="#4c1d95" />
          {/* Weapon in left hand */}
          <rect x="18" y="100" width="8" height="80" fill="#1a1a1a" />
          <polygon points="10,100 34,100 22,70" fill="#6b7280" />
        </g>
        <g style={{ transform: `rotate(${-armSwing}deg)`, transformOrigin: '125px 90px' }}>
          <rect x="125" y="90" width="20" height="50" fill={bodyColor} />
          <rect x="122" y="135" width="28" height="15" fill="#4c1d95" />
          {/* Magic orb in right hand */}
          <circle cx="136" cy="145" r="12" fill={eyeColor} style={{ opacity: glowPulse }}>
            <animate attributeName="r" values="10;14;10" dur="0.5s" repeatCount="indefinite" />
          </circle>
        </g>

        {/* Head with helmet */}
        <rect x="50" y="30" width="60" height="60" fill={bodyColor} rx="4" />
        <rect x="55" y="35" width="50" height="50" fill={phase === 1 ? '#8b5cf6' : phase === 2 ? '#ef4444' : '#374151'} />
        
        {/* Helmet horns */}
        <polygon points="45,45 55,70 50,30" fill="#1a1a1a" />
        <polygon points="115,45 105,70 110,30" fill="#1a1a1a" />
        <polygon points="40,35 55,55 48,20" fill="#374151" />
        <polygon points="120,35 105,55 112,20" fill="#374151" />

        {/* Crown on helmet */}
        <polygon points="50,25 60,35 70,20 80,35 90,20 100,35 110,25 110,40 50,40" fill="#fbbf24" />
        <circle cx="80" cy="30" r="5" fill="#ef4444" />
        <rect x="65" y="32" width="4" height="4" fill="#ef4444" />
        <rect x="91" y="32" width="4" height="4" fill="#ef4444" />

        {/* Eyes - more menacing */}
        <rect x="58" y="50" width="18" height="18" fill="#000" />
        <rect x="84" y="50" width="18" height="18" fill="#000" />
        <rect x="62" y="54" width="10" height="10" fill={eyeColor} style={{ opacity: glowPulse }}>
          <animate attributeName="opacity" values="0.8;1;0.8" dur="0.3s" repeatCount="indefinite" />
        </rect>
        <rect x="88" y="54" width="10" height="10" fill={eyeColor} style={{ opacity: glowPulse }}>
          <animate attributeName="opacity" values="1;0.8;1" dur="0.3s" repeatCount="indefinite" />
        </rect>
        <rect x="65" y="57" width="4" height="4" fill="#fff" />
        <rect x="91" y="57" width="4" height="4" fill="#fff" />

        {/* Mouth/visor */}
        <rect x="60" y="72" width="40" height="10" fill="#1a1a1a" />
        <rect x="65" y="74" width="6" height="6" fill="#374151" />
        <rect x="75" y="74" width="6" height="6" fill="#374151" />
        <rect x="85" y="74" width="6" height="6" fill="#374151" />

        {/* Attack effects */}
        {isAttacking && (
          <>
            <circle cx="80" cy="90" r="40" fill="none" stroke={eyeColor} strokeWidth="4" opacity="0.6">
              <animate attributeName="r" values="30;50;30" dur="0.3s" repeatCount="indefinite" />
            </circle>
            <circle cx="80" cy="90" r="55" fill="none" stroke={eyeColor} strokeWidth="2" opacity="0.3">
              <animate attributeName="r" values="45;65;45" dur="0.4s" repeatCount="indefinite" />
            </circle>
          </>
        )}

        {/* Phase 3 flames */}
        {phase === 3 && (
          <>
            <ellipse cx="40" cy="20" rx="10" ry="20" fill="#fbbf24" opacity="0.7">
              <animate attributeName="ry" values="15;25;15" dur="0.2s" repeatCount="indefinite" />
            </ellipse>
            <ellipse cx="120" cy="20" rx="10" ry="20" fill="#fbbf24" opacity="0.7">
              <animate attributeName="ry" values="20;30;20" dur="0.25s" repeatCount="indefinite" />
            </ellipse>
            <ellipse cx="40" cy="15" rx="6" ry="12" fill="#ef4444" />
            <ellipse cx="120" cy="15" rx="6" ry="12" fill="#ef4444" />
          </>
        )}
      </svg>

      {/* Attack warning */}
      {isAttacking && (
        <div
          className="absolute -top-28 left-1/2 font-pixel text-2xl animate-bounce"
          style={{
            transform: `translateX(-50%) scaleX(${isFacingRight ? 1 : -1})`,
            color: '#fbbf24',
            textShadow: '0 0 20px rgba(251,191,36,0.8), 2px 2px 0 #000',
          }}
        >
          ⚠ ATTACK ⚠
        </div>
      )}
    </div>
  );
});

BossEnemy.displayName = 'BossEnemy';
