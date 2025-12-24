import React, { memo } from 'react';

interface CoinProps {
  x: number;
  y: number;
  value?: number;
  isCollected?: boolean;
}

export const Coin = memo(({ x, y, value = 10, isCollected = false }: CoinProps) => {
  if (isCollected) return null;

  return (
    <div
      className="absolute animate-float coin-glow"
      style={{
        left: x,
        top: y,
        width: 24,
        height: 24,
      }}
    >
      <svg 
        width="24" 
        height="24" 
        viewBox="0 0 24 24" 
        className="animate-coin-spin drop-shadow-lg"
        style={{ 
          filter: 'drop-shadow(0 0 4px hsl(45 100% 50% / 0.6))',
        }}
      >
        {/* Outer ring */}
        <circle cx="12" cy="12" r="11" fill="#fbbf24" />
        
        {/* Inner shine */}
        <circle cx="12" cy="12" r="9" fill="#fcd34d" />
        
        {/* Star/dollar mark */}
        <circle cx="12" cy="12" r="7" fill="#f59e0b" />
        
        {/* Dollar sign */}
        <text 
          x="12" 
          y="16" 
          textAnchor="middle" 
          fill="#92400e" 
          fontSize="10" 
          fontWeight="bold"
          fontFamily="'Press Start 2P', cursive"
        >
          $
        </text>
        
        {/* Highlight */}
        <ellipse cx="8" cy="8" rx="3" ry="2" fill="#fef3c7" opacity="0.6" />
      </svg>
      
      {/* Sparkle effects */}
      <div className="absolute -top-1 -right-1 w-2 h-2 bg-coin-glow rounded-full animate-pulse opacity-75" />
      <div className="absolute -bottom-1 -left-1 w-1.5 h-1.5 bg-coin rounded-full animate-pulse opacity-60" style={{ animationDelay: '0.3s' }} />
    </div>
  );
});

Coin.displayName = 'Coin';
