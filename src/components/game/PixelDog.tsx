import React, { memo } from 'react';

interface PixelDogProps {
  x: number;
  y: number;
  isFacingRight: boolean;
  state: 'idle' | 'following' | 'collecting' | 'attacking' | 'protecting';
  scale?: number;
}

export const PixelDog = memo(({
  x,
  y,
  isFacingRight,
  state,
  scale = 1,
}: PixelDogProps) => {
  const getAnimationClass = () => {
    switch (state) {
      case 'following':
        return 'animate-walk';
      case 'attacking':
        return 'animate-bounce-small';
      case 'collecting':
        return 'animate-bounce-small';
      case 'protecting':
        return '';
      default:
        return '';
    }
  };

  const getStateColor = () => {
    switch (state) {
      case 'attacking':
        return '#ef4444';
      case 'collecting':
        return '#fbbf24';
      case 'protecting':
        return '#3b82f6';
      default:
        return '#22c55e';
    }
  };

  return (
    <div
      className={`absolute transition-all duration-75 ${getAnimationClass()}`}
      style={{
        left: x,
        top: y,
        transform: `scaleX(${isFacingRight ? 1 : -1}) scale(${scale})`,
        transformOrigin: 'center bottom',
      }}
    >
      {/* AI State indicator */}
      <div 
        className="absolute -top-2 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full animate-pulse"
        style={{ backgroundColor: getStateColor() }}
      />
      
      {/* Dog sprite */}
      <svg width="36" height="28" viewBox="0 0 36 28" className="drop-shadow-lg">
        {/* Body */}
        <rect x="8" y="12" width="20" height="10" fill="#c4a574" />
        <rect x="10" y="14" width="16" height="6" fill="#d4b584" />
        
        {/* Head */}
        <rect x="24" y="6" width="12" height="12" fill="#c4a574" />
        <rect x="26" y="8" width="8" height="8" fill="#d4b584" />
        
        {/* Ears */}
        <rect x="24" y="2" width="4" height="6" fill="#a08050" />
        <rect x="32" y="2" width="4" height="6" fill="#a08050" />
        
        {/* Eyes */}
        <rect x="28" y="10" width="3" height="3" fill="#2d1810" />
        <rect x="29" y="11" width="1" height="1" fill="#ffffff" />
        
        {/* Nose */}
        <rect x="32" y="14" width="4" height="3" fill="#4a3520" />
        
        {/* Mouth */}
        <rect x="30" y="16" width="4" height="1" fill="#8a6548" />
        
        {/* Tail */}
        <g className={state !== 'idle' ? 'animate-bounce-small' : ''}>
          <rect x="2" y="10" width="8" height="4" fill="#c4a574" />
          <rect x="0" y="8" width="4" height="4" fill="#a08050" />
        </g>
        
        {/* Front Legs */}
        <g className={state === 'following' || state === 'attacking' ? 'animate-walk' : ''}>
          <rect x="22" y="20" width="4" height="8" fill="#b09060" />
          <rect x="22" y="26" width="5" height="2" fill="#8a6548" />
        </g>
        
        <g className={state === 'following' || state === 'attacking' ? '' : ''} 
           style={{ animationDelay: '0.1s' }}>
          <rect x="26" y="20" width="4" height="8" fill="#b09060" />
          <rect x="25" y="26" width="5" height="2" fill="#8a6548" />
        </g>
        
        {/* Back Legs */}
        <g className={state === 'following' ? '' : ''}>
          <rect x="10" y="20" width="4" height="8" fill="#b09060" />
          <rect x="10" y="26" width="5" height="2" fill="#8a6548" />
        </g>
        
        <g>
          <rect x="14" y="20" width="4" height="8" fill="#b09060" />
          <rect x="13" y="26" width="5" height="2" fill="#8a6548" />
        </g>
        
        {/* Collar */}
        <rect x="24" y="16" width="4" height="2" fill="#ef4444" />
        <rect x="25" y="17" width="2" height="1" fill="#fbbf24" />
      </svg>
      
      {/* Bark effect when attacking */}
      {state === 'attacking' && (
        <div className="absolute -right-6 top-2 text-xs font-pixel text-foreground animate-bounce-small">
          WOOF!
        </div>
      )}
      
      {/* Coin sparkle when collecting */}
      {state === 'collecting' && (
        <div className="absolute -top-4 left-1/2 -translate-x-1/2">
          <svg width="12" height="12" viewBox="0 0 12 12" className="animate-coin-spin">
            <circle cx="6" cy="6" r="5" fill="#fbbf24" />
            <text x="6" y="8" textAnchor="middle" fill="#b45309" fontSize="6" fontWeight="bold">$</text>
          </svg>
        </div>
      )}
    </div>
  );
});

PixelDog.displayName = 'PixelDog';
