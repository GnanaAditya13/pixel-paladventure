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
  
  // Smooth animation frames
  const walkFrame = Math.floor(Date.now() / 80) % 8;
  const attackFrame = Math.floor(Date.now() / 50) % 6;
  const breathe = Math.sin(Date.now() / 300) * 1;
  const runBounce = isWalking ? Math.abs(Math.sin(Date.now() / 100) * 3) : 0;

  // Dynamic leg positions for running
  const legPhase = (Date.now() / 80) % (Math.PI * 2);
  const leftLegRotate = isWalking ? Math.sin(legPhase) * 35 : 0;
  const rightLegRotate = isWalking ? Math.sin(legPhase + Math.PI) * 35 : 0;
  
  // Arm swing for running
  const leftArmRotate = isWalking ? Math.sin(legPhase + Math.PI) * 25 : 0;
  const rightArmRotate = isWalking ? Math.sin(legPhase) * 25 : 0;

  // Attack animation
  const swordSwing = isAttacking ? -90 + (attackFrame / 6) * 180 : 0;

  return (
    <div
      className="absolute"
      style={{
        left: x,
        top: y - runBounce,
        transform: `scaleX(${isFacingRight ? 1 : -1})`,
        transformOrigin: 'center bottom',
        imageRendering: 'pixelated',
        filter: isAttacking ? 'drop-shadow(0 0 8px rgba(251,191,36,0.6))' : 'drop-shadow(3px 3px 0 rgba(0,0,0,0.5))',
      }}
    >
      {/* Health bar */}
      <div 
        className="absolute -top-8 left-1/2 w-16 h-4 overflow-hidden"
        style={{ 
          transform: `translateX(-50%) scaleX(${isFacingRight ? 1 : -1})`,
          border: '3px solid #1a1a1a',
          backgroundColor: '#2a0a0a',
          boxShadow: 'inset 2px 2px 0 #000',
          borderRadius: '2px',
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
            boxShadow: 'inset 0 2px 0 rgba(255,255,255,0.4)',
          }}
        />
      </div>

      {/* Dan the Man inspired hero */}
      <svg 
        width="64" 
        height="72" 
        viewBox="0 0 64 72" 
        style={{ 
          transform: isJumping ? 'scaleY(1.05) scaleX(0.95)' : '',
        }}
      >
        {/* === CAPE === */}
        <g style={{ transform: `translateY(${breathe}px)` }}>
          <path 
            d={isWalking 
              ? `M16,26 Q8,45 ${12 + walkFrame},${ 62 + (walkFrame % 2) * 3} Q32,58 ${52 - walkFrame},${62 + ((walkFrame + 1) % 2) * 3} Q56,45 48,26 Z`
              : "M16,26 L10,64 Q32,60 54,64 L48,26 Z"
            }
            fill="url(#capeGradient)"
          />
          <path d="M18,28 L12,60 Q28,56 28,56" fill="#991b1b" opacity="0.4"/>
        </g>

        {/* === HAIR/HEAD === */}
        <g style={{ transform: `translateY(${breathe * 0.5}px)` }}>
          {/* Spiky hair - Dan style */}
          <polygon points="16,8 20,2 24,10" fill="#422006"/>
          <polygon points="22,6 28,0 32,8" fill="#422006"/>
          <polygon points="30,6 36,0 40,8" fill="#422006"/>
          <polygon points="38,8 42,2 46,10" fill="#422006"/>
          <rect x="16" y="8" width="32" height="8" fill="#422006" rx="2"/>
          
          {/* Face */}
          <rect x="16" y="14" width="32" height="18" fill="#fcd9b6" rx="3"/>
          <rect x="18" y="16" width="28" height="14" fill="#fde5d0"/>
          
          {/* Determined eyes */}
          <rect x="20" y="18" width="9" height="7" fill="#fff" rx="1"/>
          <rect x="35" y="18" width="9" height="7" fill="#fff" rx="1"/>
          
          {/* Angry eyebrows */}
          <rect x="19" y="15" width="11" height="4" fill="#422006" transform="rotate(8 24 17)"/>
          <rect x="34" y="15" width="11" height="4" fill="#422006" transform="rotate(-8 40 17)"/>
          
          {/* Pupils */}
          <rect x={isWalking ? 25 : 24} y="20" width="4" height="4" fill="#1e3a5f"/>
          <rect x={isWalking ? 40 : 39} y="20" width="4" height="4" fill="#1e3a5f"/>
          {/* Eye shine */}
          <rect x="21" y="19" width="2" height="2" fill="#fff"/>
          <rect x="36" y="19" width="2" height="2" fill="#fff"/>
          
          {/* Mouth */}
          {isAttacking ? (
            <rect x="26" y="28" width="12" height="4" fill="#7c2d12" rx="1"/>
          ) : (
            <rect x="28" y="28" width="8" height="2" fill="#c4957a" rx="1"/>
          )}
        </g>
        
        {/* === BODY === */}
        <g style={{ transform: `translateY(${breathe * 0.3}px)` }}>
          {/* Tank top / shirt */}
          <rect x="14" y="32" width="36" height="20" fill="url(#shirtGradient)" rx="2"/>
          <rect x="16" y="34" width="32" height="16" fill="#2563eb"/>
          
          {/* Muscle definition */}
          <rect x="28" y="36" width="8" height="10" fill="#1d4ed8"/>
          <rect x="30" y="38" width="4" height="6" fill="#3b82f6"/>
          
          {/* Belt */}
          <rect x="14" y="50" width="36" height="6" fill="#78350f"/>
          <rect x="26" y="50" width="12" height="6" fill="#fbbf24"/>
          <rect x="29" y="52" width="6" height="3" fill="#f59e0b"/>
        </g>
        
        {/* === LEFT ARM (Sword arm) === */}
        <g style={{ 
          transform: isAttacking 
            ? `rotate(${swordSwing}deg)`
            : `rotate(${leftArmRotate}deg)`,
          transformOrigin: '10px 38px',
        }}>
          {/* Arm */}
          <rect x="4" y="34" width="12" height="8" fill="#fcd9b6"/>
          <rect x="2" y="42" width="10" height="14" fill="#fcd9b6"/>
          
          {/* Glove */}
          <rect x="0" y="54" width="12" height="8" fill="#3f3f46"/>
          
          {/* SWORD */}
          <rect x="-2" y="58" width="6" height="28" fill="url(#swordGradient)"/>
          <rect x="0" y="60" width="2" height="24" fill="#fff" opacity="0.4"/>
          <polygon points="1,86 -2,86 1,94" fill="#d4d4d4"/>
          {/* Sword hilt */}
          <rect x="-8" y="54" width="18" height="5" fill="#92400e"/>
          <rect x="-2" y="50" width="6" height="6" fill="#fbbf24"/>
          <rect x="-1" y="51" width="4" height="4" fill="#f59e0b"/>
          
          {/* Attack effect */}
          {isAttacking && attackFrame >= 2 && attackFrame <= 4 && (
            <g opacity={attackFrame === 3 ? 1 : 0.6}>
              <path 
                d="M-10,70 Q-30,50 -20,90" 
                stroke="#fbbf24" 
                strokeWidth="5" 
                fill="none"
              />
              <polygon points="-25,60 -20,55 -22,65" fill="#fff"/>
              <polygon points="-30,75 -25,72 -28,82" fill="#fbbf24"/>
            </g>
          )}
        </g>
        
        {/* === RIGHT ARM === */}
        <g style={{ 
          transform: `rotate(${rightArmRotate}deg)`,
          transformOrigin: '54px 38px',
        }}>
          <rect x="48" y="34" width="12" height="8" fill="#fcd9b6"/>
          <rect x="52" y="42" width="10" height="14" fill="#fcd9b6"/>
          {/* Glove */}
          <rect x="52" y="54" width="12" height="8" fill="#3f3f46"/>
        </g>
        
        {/* === LEGS === */}
        <g style={{ 
          transform: `rotate(${leftLegRotate}deg)`,
          transformOrigin: '24px 56px',
        }}>
          <rect x="16" y="56" width="12" height="18" fill="#1e3a5f"/>
          <rect x="14" y="70" width="14" height="8" fill="#78350f"/>
          <rect x="14" y="70" width="14" height="3" fill="#92400e"/>
        </g>
        <g style={{ 
          transform: `rotate(${rightLegRotate}deg)`,
          transformOrigin: '40px 56px',
        }}>
          <rect x="36" y="56" width="12" height="18" fill="#1e3a5f"/>
          <rect x="36" y="70" width="14" height="8" fill="#78350f"/>
          <rect x="36" y="70" width="14" height="3" fill="#92400e"/>
        </g>

        {/* === JUMP EFFECTS === */}
        {isJumping && (
          <g opacity="0.7">
            <ellipse cx="24" cy="78" rx="8" ry="4" fill="#a3a3a3"/>
            <ellipse cx="44" cy="78" rx="8" ry="4" fill="#a3a3a3"/>
            <ellipse cx="34" cy="80" rx="5" ry="2" fill="#737373"/>
          </g>
        )}

        {/* === RUN DUST === */}
        {isWalking && (
          <g opacity={0.4 + (walkFrame % 2) * 0.3}>
            <ellipse cx="20" cy="78" rx={4 + walkFrame % 3} ry="2" fill="#a3a3a3"/>
            <ellipse cx="48" cy="78" rx={3 + (walkFrame + 1) % 3} ry="2" fill="#a3a3a3"/>
          </g>
        )}

        {/* Gradients */}
        <defs>
          <linearGradient id="capeGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#dc2626"/>
            <stop offset="50%" stopColor="#b91c1c"/>
            <stop offset="100%" stopColor="#991b1b"/>
          </linearGradient>
          <linearGradient id="shirtGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#3b82f6"/>
            <stop offset="100%" stopColor="#1d4ed8"/>
          </linearGradient>
          <linearGradient id="swordGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#a3a3a3"/>
            <stop offset="30%" stopColor="#f5f5f5"/>
            <stop offset="70%" stopColor="#e5e5e5"/>
            <stop offset="100%" stopColor="#a3a3a3"/>
          </linearGradient>
        </defs>
      </svg>

      {/* Name tag */}
      <div 
        className="absolute -bottom-5 left-1/2 text-xs font-pixel text-primary whitespace-nowrap"
        style={{ 
          transform: `translateX(-50%) scaleX(${isFacingRight ? 1 : -1})`,
          textShadow: '1px 1px 0 #000, -1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000',
          fontSize: '10px',
        }}
      >
        HERO
      </div>
    </div>
  );
};

PixelPlayer.displayName = 'PixelPlayer';
