import React, { memo } from 'react';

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
  scale?: number;
}

export const PixelPlayer = memo(({
  x,
  y,
  isFacingRight,
  isWalking,
  isJumping,
  isAttacking,
  health,
  maxHealth,
  scale = 1,
}: PixelPlayerProps) => {
  const getAnimationClass = () => {
    if (isAttacking) return 'animate-attack';
    if (isJumping) return '';
    if (isWalking) return 'animate-walk';
    return '';
  };

  const healthPercentage = (health / maxHealth) * 100;

  return (
    <div
      className="absolute transition-all duration-50"
      style={{
        left: x,
        top: y,
        transform: `scaleX(${isFacingRight ? 1 : -1}) scale(${scale})`,
        transformOrigin: 'center bottom',
      }}
    >
      {/* Health bar above player */}
      <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-10 h-1.5 bg-health-bg border border-border rounded-sm overflow-hidden">
        <div 
          className="h-full bg-gradient-to-r from-red-400 to-red-600 transition-all duration-200"
          style={{ width: `${healthPercentage}%` }}
        />
      </div>

      {/* Character sprite - Dan the Man style */}
      <div className={`relative ${getAnimationClass()}`}>
        {/* Body */}
        <svg width="40" height="48" viewBox="0 0 40 48" className="drop-shadow-lg">
          {/* Hair */}
          <rect x="10" y="2" width="20" height="8" fill="#3d2314" />
          <rect x="8" y="6" width="4" height="6" fill="#3d2314" />
          <rect x="28" y="6" width="4" height="6" fill="#3d2314" />
          
          {/* Head */}
          <rect x="10" y="8" width="20" height="14" fill="#f4c89a" />
          
          {/* Eyes */}
          <rect x="14" y="12" width="4" height="4" fill="#2d1810" />
          <rect x="22" y="12" width="4" height="4" fill="#2d1810" />
          <rect x="15" y="13" width="2" height="2" fill="#ffffff" />
          <rect x="23" y="13" width="2" height="2" fill="#ffffff" />
          
          {/* Eyebrows */}
          <rect x="13" y="10" width="6" height="2" fill="#3d2314" />
          <rect x="21" y="10" width="6" height="2" fill="#3d2314" />
          
          {/* Mouth */}
          <rect x="16" y="18" width="8" height="2" fill="#c47a5a" />
          
          {/* Neck */}
          <rect x="16" y="22" width="8" height="4" fill="#e8b88a" />
          
          {/* Body/Shirt */}
          <rect x="8" y="24" width="24" height="14" fill="#2563eb" />
          <rect x="10" y="26" width="4" height="4" fill="#1d4ed8" />
          <rect x="26" y="26" width="4" height="4" fill="#1d4ed8" />
          
          {/* Belt */}
          <rect x="8" y="36" width="24" height="4" fill="#7c3aed" />
          <rect x="17" y="36" width="6" height="4" fill="#fbbf24" />
          
          {/* Pants */}
          <rect x="10" y="38" width="8" height="10" fill="#1e40af" />
          <rect x="22" y="38" width="8" height="10" fill="#1e40af" />
          
          {/* Left Arm */}
          <g className={isAttacking ? 'origin-right animate-attack' : (isWalking ? 'animate-walk' : '')}>
            <rect x="2" y="24" width="6" height="12" fill="#f4c89a" />
            {/* Fist */}
            <rect x="2" y="34" width="6" height="6" fill="#f4c89a" />
          </g>
          
          {/* Right Arm */}
          <g className={isAttacking ? 'origin-left' : (isWalking ? '' : '')} 
             style={isAttacking ? { transform: 'rotate(-45deg)', transformOrigin: 'left center' } : {}}>
            <rect x="32" y="24" width="6" height="12" fill="#f4c89a" />
            {/* Fist */}
            <rect x="32" y="34" width="6" height="6" fill="#f4c89a" />
          </g>
          
          {/* Shoes */}
          <rect x="8" y="46" width="10" height="4" fill="#7c2d12" />
          <rect x="22" y="46" width="10" height="4" fill="#7c2d12" />
        </svg>
        
        {/* Attack effect */}
        {isAttacking && (
          <div className="absolute -right-4 top-6 w-8 h-8">
            <svg viewBox="0 0 32 32" className="w-full h-full animate-pulse">
              <polygon points="16,0 20,12 32,16 20,20 16,32 12,20 0,16 12,12" fill="#fbbf24" opacity="0.8" />
            </svg>
          </div>
        )}
      </div>
    </div>
  );
});

PixelPlayer.displayName = 'PixelPlayer';
