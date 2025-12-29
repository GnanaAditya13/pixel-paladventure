import React from 'react';
import { ComboState } from '@/types/game';

interface ComboDisplayProps {
  comboState: ComboState;
}

export const ComboDisplay: React.FC<ComboDisplayProps> = ({ comboState }) => {
  const { comboCount, damageMultiplier, specialMeter, maxSpecialMeter, specialReady } = comboState;

  if (comboCount < 2 && specialMeter < 20) return null;

  return (
    <div className="absolute top-1/4 right-8 z-30 text-right">
      {/* Combo counter */}
      {comboCount >= 2 && (
        <div className="animate-pulse mb-2">
          <div className="text-4xl font-pixel text-primary" style={{ 
            textShadow: '3px 3px 0 #000, -1px -1px 0 #000',
            animation: 'shake 0.1s infinite',
          }}>
            {comboCount}x
          </div>
          <div className="text-lg font-pixel text-secondary">COMBO!</div>
          <div className="text-sm font-retro text-muted-foreground">
            DMG x{damageMultiplier.toFixed(1)}
          </div>
        </div>
      )}

      {/* Special meter */}
      <div className="pixel-panel p-2 inline-block">
        <div className="text-xs font-retro text-muted-foreground mb-1">SPECIAL</div>
        <div className="w-24 h-4 bg-background/50 rounded overflow-hidden border border-border">
          <div 
            className={`h-full transition-all duration-200 ${
              specialReady 
                ? 'bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 animate-pulse' 
                : 'bg-gradient-to-r from-violet-500 to-purple-600'
            }`}
            style={{ width: `${(specialMeter / maxSpecialMeter) * 100}%` }}
          />
        </div>
        {specialReady && (
          <div className="text-xs font-pixel text-yellow-400 mt-1 animate-bounce">
            PRESS E!
          </div>
        )}
      </div>
    </div>
  );
};
