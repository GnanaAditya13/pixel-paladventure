import React from 'react';

interface PixelPlayerProps {
  x: number;
  y: number;
  isFacingRight: boolean;
  isWalking: boolean;
  isJumping: boolean;
  isAttacking: boolean;
  isShooting: boolean;
  health: number;
  maxHealth: number;
  frame?: number;
}

export const PixelPlayer: React.FC<PixelPlayerProps> = ({
  x,
  y,
  isFacingRight,
  isWalking,
  isJumping,
  isAttacking,
  health,
  maxHealth,
}) => {
  const healthPercentage = (health / maxHealth) * 100;
  
  // Animation frames
  const walkFrame = Math.floor(Date.now() / 100) % 4;
  const attackFrame = Math.floor(Date.now() / 60) % 4;
  const breathe = Math.sin(Date.now() / 400) * 0.5;

  // Walk animation offsets
  const legOffsets = [
    { left: 0, right: 0 },
    { left: -3, right: 3 },
    { left: 0, right: 0 },
    { left: 3, right: -3 },
  ];

  const armOffsets = [
    { left: 0, right: 0 },
    { left: 3, right: -3 },
    { left: 0, right: 0 },
    { left: -3, right: 3 },
  ];

  const currentLeg = isWalking ? legOffsets[walkFrame] : legOffsets[0];
  const currentArm = isWalking ? armOffsets[walkFrame] : armOffsets[0];
  const bodyBob = isWalking ? (walkFrame % 2 === 0 ? 0 : -2) : breathe;

  return (
    <div
      className="absolute"
      style={{
        left: x,
        top: y,
        transform: `scaleX(${isFacingRight ? 1 : -1})`,
        transformOrigin: 'center bottom',
        imageRendering: 'pixelated',
      }}
    >
      {/* Health bar with retro styling */}
      <div 
        className="absolute -top-6 left-1/2 w-14 h-3 overflow-hidden"
        style={{ 
          transform: `translateX(-50%) scaleX(${isFacingRight ? 1 : -1})`,
          border: '3px solid #1a1a1a',
          backgroundColor: '#2a0a0a',
          boxShadow: 'inset 2px 2px 0 #000',
        }}
      >
        <div 
          className="h-full transition-all duration-100"
          style={{ 
            width: `${healthPercentage}%`,
            background: healthPercentage > 50 
              ? 'linear-gradient(180deg, #4ade80 0%, #22c55e 50%, #16a34a 100%)'
              : healthPercentage > 25 
              ? 'linear-gradient(180deg, #fcd34d 0%, #eab308 50%, #ca8a04 100%)'
              : 'linear-gradient(180deg, #f87171 0%, #ef4444 50%, #dc2626 100%)',
            boxShadow: 'inset 0 2px 0 rgba(255,255,255,0.3)',
          }}
        />
      </div>

      {/* Classic 16-bit Hero Character */}
      <svg 
        width="56" 
        height="64" 
        viewBox="0 0 56 64" 
        style={{ 
          transform: isJumping ? 'scaleY(1.1) scaleX(0.9)' : '',
          filter: 'drop-shadow(3px 3px 0px rgba(0,0,0,0.5))',
        }}
      >
        {/* === HEROIC CAPE === */}
        <g style={{ transform: `translateY(${bodyBob}px)` }}>
          <path 
            d="M12,28 L8,56 Q14,60 28,58 Q42,60 48,56 L44,28 Z" 
            fill="#dc2626"
            style={{ transform: isWalking ? `skewX(${walkFrame % 2 === 0 ? 2 : -2}deg)` : '' }}
          />
          <path d="M14,30 L10,54 Q16,56 28,54" fill="#b91c1c" opacity="0.6"/>
        </g>

        {/* === HELMET/HAIR === */}
        <g style={{ transform: `translateY(${bodyBob}px)` }}>
          {/* Helmet base */}
          <rect x="12" y="2" width="32" height="6" fill="#71717a"/>
          <rect x="10" y="6" width="36" height="4" fill="#52525b"/>
          {/* Helmet crest */}
          <rect x="24" y="0" width="8" height="4" fill="#dc2626"/>
          <polygon points="24,0 28,-4 32,0" fill="#ef4444"/>
          {/* Helmet shine */}
          <rect x="14" y="4" width="8" height="2" fill="#a1a1aa"/>
        </g>
        
        {/* === HEAD/FACE === */}
        <g style={{ transform: `translateY(${bodyBob}px)` }}>
          <rect x="14" y="10" width="28" height="16" fill="#fcd9b6"/>
          <rect x="14" y="22" width="28" height="4" fill="#f5c99d"/>
          
          {/* Determined eyes */}
          <rect x="17" y="14" width="8" height="6" fill="#fff"/>
          <rect x="31" y="14" width="8" height="6" fill="#fff"/>
          {/* Angry eyebrows */}
          <rect x="16" y="11" width="10" height="3" fill="#3f3f46" transform="rotate(8 21 12)"/>
          <rect x="30" y="11" width="10" height="3" fill="#3f3f46" transform="rotate(-8 35 12)"/>
          {/* Intense pupils */}
          <rect x={isWalking ? 22 : 21} y="15" width="4" height="4" fill="#1e3a5f"/>
          <rect x={isWalking ? 36 : 35} y="15" width="4" height="4" fill="#1e3a5f"/>
          {/* Eye glint */}
          <rect x="18" y="14" width="2" height="2" fill="#fff"/>
          <rect x="32" y="14" width="2" height="2" fill="#fff"/>
          
          {/* Battle scar */}
          <rect x="36" y="16" width="1" height="6" fill="#d4a88c"/>
          
          {/* Mouth - determined expression */}
          {isAttacking ? (
            <rect x="22" y="22" width="12" height="4" fill="#7c2d12"/>
          ) : (
            <>
              <rect x="24" y="23" width="8" height="2" fill="#c4957a"/>
              <rect x="26" y="22" width="4" height="1" fill="#fcd9b6"/>
            </>
          )}
        </g>
        
        {/* === ARMOR CHEST === */}
        <g style={{ transform: `translateY(${bodyBob}px)` }}>
          {/* Armor plate */}
          <rect x="10" y="26" width="36" height="18" fill="#3b82f6"/>
          <rect x="12" y="28" width="32" height="14" fill="#2563eb"/>
          {/* Armor details */}
          <rect x="24" y="28" width="8" height="12" fill="#1d4ed8"/>
          <rect x="26" y="30" width="4" height="8" fill="#60a5fa"/>
          {/* Shoulder pads */}
          <rect x="4" y="26" width="10" height="8" fill="#71717a"/>
          <rect x="6" y="28" width="6" height="4" fill="#a1a1aa"/>
          <rect x="42" y="26" width="10" height="8" fill="#71717a"/>
          <rect x="44" y="28" width="6" height="4" fill="#a1a1aa"/>
          {/* Belt */}
          <rect x="10" y="42" width="36" height="6" fill="#92400e"/>
          <rect x="22" y="42" width="12" height="6" fill="#fbbf24"/>
          <rect x="25" y="44" width="6" height="3" fill="#f59e0b"/>
        </g>
        
        {/* === LEFT ARM (Sword arm) === */}
        <g style={{ 
          transform: isAttacking 
            ? `rotate(${-60 + attackFrame * 40}deg) translateY(${currentArm.left}px)` 
            : `translateY(${currentArm.left}px)`,
          transformOrigin: '8px 32px',
        }}>
          <rect x="0" y="30" width="10" height="6" fill="#3b82f6"/>
          <rect x="-2" y="36" width="8" height="12" fill="#fcd9b6"/>
          {/* Gauntlet */}
          <rect x="-4" y="46" width="10" height="8" fill="#71717a"/>
          <rect x="-2" y="48" width="6" height="4" fill="#a1a1aa"/>
          
          {/* SWORD */}
          <rect x="-6" y="50" width="4" height="18" fill="#e5e5e5"/>
          <rect x="-5" y="52" width="2" height="14" fill="#f5f5f5"/>
          <polygon points="-4,68 -6,68 -5,74" fill="#d4d4d4"/>
          {/* Sword hilt */}
          <rect x="-10" y="46" width="12" height="4" fill="#92400e"/>
          <rect x="-6" y="42" width="4" height="6" fill="#fbbf24"/>
        </g>
        
        {/* === RIGHT ARM (Shield arm) === */}
        <g style={{ transform: `translateY(${currentArm.right}px)` }}>
          <rect x="46" y="30" width="10" height="6" fill="#3b82f6"/>
          <rect x="48" y="36" width="8" height="12" fill="#fcd9b6"/>
          {/* Gauntlet */}
          <rect x="48" y="46" width="10" height="8" fill="#71717a"/>
          <rect x="50" y="48" width="6" height="4" fill="#a1a1aa"/>
          
          {/* SHIELD */}
          <rect x="50" y="32" width="16" height="20" fill="#1e40af" rx="2"/>
          <rect x="52" y="34" width="12" height="16" fill="#2563eb"/>
          <rect x="56" y="38" width="4" height="8" fill="#fbbf24"/>
          <rect x="54" y="42" width="8" height="4" fill="#fbbf24"/>
        </g>
        
        {/* === LEGS === */}
        <g style={{ transform: `translateY(${currentLeg.left}px)` }}>
          <rect x="14" y="48" width="10" height="10" fill="#1e3a5f"/>
          <rect x="12" y="56" width="12" height="8" fill="#78350f"/>
          <rect x="12" y="56" width="12" height="3" fill="#92400e"/>
        </g>
        <g style={{ transform: `translateY(${currentLeg.right}px)` }}>
          <rect x="32" y="48" width="10" height="10" fill="#1e3a5f"/>
          <rect x="32" y="56" width="12" height="8" fill="#78350f"/>
          <rect x="32" y="56" width="12" height="3" fill="#92400e"/>
        </g>

        {/* === ATTACK EFFECT === */}
        {isAttacking && (
          <g>
            {/* Sword swing arc */}
            <path 
              d="M-10,40 Q-30,20 -20,60" 
              stroke="#fbbf24" 
              strokeWidth="4" 
              fill="none"
              opacity={attackFrame === 2 ? 1 : 0.5}
            />
            {/* Impact sparks */}
            <polygon 
              points="-25,35 -20,30 -22,38" 
              fill="#fff" 
              opacity={attackFrame === 2 ? 1 : 0}
            />
            <polygon 
              points="-30,45 -25,42 -28,50" 
              fill="#fbbf24" 
              opacity={attackFrame === 2 ? 1 : 0}
            />
          </g>
        )}

        {/* === JUMP DUST === */}
        {isJumping && (
          <g opacity="0.7">
            <ellipse cx="18" cy="66" rx="6" ry="3" fill="#a3a3a3"/>
            <ellipse cx="38" cy="66" rx="6" ry="3" fill="#a3a3a3"/>
            <ellipse cx="28" cy="68" rx="4" ry="2" fill="#737373"/>
          </g>
        )}
      </svg>

      {/* Hero name tag for classic RPG feel */}
      <div 
        className="absolute -bottom-4 left-1/2 text-xs font-pixel text-primary whitespace-nowrap"
        style={{ 
          transform: `translateX(-50%) scaleX(${isFacingRight ? 1 : -1})`,
          textShadow: '1px 1px 0 #000, -1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000',
        }}
      >
        HERO
      </div>
    </div>
  );
};

PixelPlayer.displayName = 'PixelPlayer';