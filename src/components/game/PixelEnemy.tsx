import React from 'react';
import { EnemyType } from '@/types/game';

interface PixelEnemyProps {
  x: number;
  y: number;
  type: EnemyType;
  isFacingRight: boolean;
  health: number;
  maxHealth: number;
  isAttacking: boolean;
}

export const PixelEnemy: React.FC<PixelEnemyProps> = ({
  x,
  y,
  type,
  isFacingRight,
  health,
  maxHealth,
  isAttacking,
}) => {
  const healthPercentage = (health / maxHealth) * 100;
  const isBoss = type === 'boss';
  const size = isBoss ? 80 : 48;
  
  const walkFrame = Math.floor(Date.now() / 150) % 4;
  const bounceFrame = Math.floor(Date.now() / 200) % 2;
  const floatY = Math.sin(Date.now() / 300) * 3;

  const renderSlime = () => (
    <svg width="48" height="40" viewBox="0 0 48 40">
      {/* Shadow */}
      <ellipse cx="24" cy="38" rx="16" ry="4" fill="rgba(0,0,0,0.3)" />
      
      {/* Body - bouncy animation */}
      <g style={{ transform: `translateY(${bounceFrame * 2}px) scaleY(${bounceFrame === 0 ? 1 : 0.9}) scaleX(${bounceFrame === 0 ? 1 : 1.1})`, transformOrigin: '24px 36px' }}>
        {/* Main body */}
        <ellipse cx="24" cy="26" rx="18" ry="14" fill="#22c55e"/>
        <ellipse cx="24" cy="24" rx="14" ry="10" fill="#4ade80"/>
        {/* Highlight */}
        <ellipse cx="18" cy="20" rx="6" ry="4" fill="#86efac" opacity="0.6"/>
        
        {/* Eyes */}
        <ellipse cx="18" cy="22" rx="5" ry="6" fill="#fff"/>
        <ellipse cx="30" cy="22" rx="5" ry="6" fill="#fff"/>
        <circle cx="19" cy="23" r="3" fill="#000"/>
        <circle cx="31" cy="23" r="3" fill="#000"/>
        {/* Eye shine */}
        <circle cx="17" cy="21" r="1" fill="#fff"/>
        <circle cx="29" cy="21" r="1" fill="#fff"/>
        
        {/* Mouth */}
        <ellipse cx="24" cy="32" rx="4" ry="2" fill="#166534"/>
      </g>
    </svg>
  );

  const renderSkeleton = () => {
    const legOffset = walkFrame % 2 === 0 ? 2 : -2;
    return (
      <svg width="48" height="56" viewBox="0 0 48 56">
        {/* Skull */}
        <rect x="14" y="2" width="20" height="16" fill="#e5e5e5" rx="3"/>
        <rect x="16" y="4" width="16" height="12" fill="#f5f5f5"/>
        
        {/* Eye sockets */}
        <rect x="17" y="6" width="6" height="7" fill="#1a1a1a"/>
        <rect x="25" y="6" width="6" height="7" fill="#1a1a1a"/>
        {/* Glowing eyes */}
        <rect x="18" y="7" width="4" height="4" fill="#ef4444"/>
        <rect x="26" y="7" width="4" height="4" fill="#ef4444"/>
        
        {/* Nose hole */}
        <rect x="22" y="12" width="4" height="3" fill="#a3a3a3"/>
        
        {/* Teeth */}
        <rect x="18" y="15" width="12" height="4" fill="#1a1a1a"/>
        <rect x="19" y="15" width="2" height="3" fill="#e5e5e5"/>
        <rect x="22" y="15" width="2" height="3" fill="#e5e5e5"/>
        <rect x="25" y="15" width="2" height="3" fill="#e5e5e5"/>
        <rect x="28" y="15" width="2" height="3" fill="#e5e5e5"/>
        
        {/* Spine */}
        <rect x="22" y="18" width="4" height="16" fill="#d4d4d4"/>
        
        {/* Ribs */}
        <rect x="12" y="20" width="24" height="3" fill="#e5e5e5"/>
        <rect x="14" y="25" width="20" height="3" fill="#e5e5e5"/>
        <rect x="16" y="30" width="16" height="3" fill="#e5e5e5"/>
        
        {/* Arms */}
        <rect x="6" y="20" width="6" height="4" fill="#d4d4d4"/>
        <rect x="4" y="24" width="4" height="12" fill="#a3a3a3"/>
        <rect x="36" y="20" width="6" height="4" fill="#d4d4d4"/>
        <rect x="40" y="24" width="4" height="12" fill="#a3a3a3"/>
        
        {/* Pelvis */}
        <rect x="16" y="34" width="16" height="4" fill="#d4d4d4"/>
        
        {/* Legs with walk animation */}
        <g style={{ transform: `translateX(${legOffset}px)` }}>
          <rect x="16" y="38" width="5" height="14" fill="#a3a3a3"/>
          <rect x="14" y="50" width="8" height="4" fill="#d4d4d4"/>
        </g>
        <g style={{ transform: `translateX(${-legOffset}px)` }}>
          <rect x="27" y="38" width="5" height="14" fill="#a3a3a3"/>
          <rect x="26" y="50" width="8" height="4" fill="#d4d4d4"/>
        </g>
      </svg>
    );
  };

  const renderGoblin = () => {
    const legOffset = walkFrame % 2 === 0 ? 1 : -1;
    return (
      <svg width="48" height="52" viewBox="0 0 48 52">
        {/* Ears */}
        <polygon points="6,16 14,8 14,22" fill="#65a30d"/>
        <polygon points="42,16 34,8 34,22" fill="#65a30d"/>
        
        {/* Head */}
        <rect x="12" y="6" width="24" height="18" fill="#84cc16" rx="4"/>
        <rect x="14" y="8" width="20" height="14" fill="#a3e635"/>
        
        {/* Eyes */}
        <rect x="16" y="10" width="6" height="8" fill="#fbbf24"/>
        <rect x="26" y="10" width="6" height="8" fill="#fbbf24"/>
        <rect x="18" y="12" width="3" height="4" fill="#000"/>
        <rect x="28" y="12" width="3" height="4" fill="#000"/>
        
        {/* Nose */}
        <ellipse cx="24" cy="18" rx="4" ry="3" fill="#65a30d"/>
        
        {/* Mouth with fangs */}
        <rect x="18" y="21" width="12" height="3" fill="#3d5c0d"/>
        <rect x="19" y="20" width="2" height="3" fill="#fff"/>
        <rect x="27" y="20" width="2" height="3" fill="#fff"/>
        
        {/* Body (brown tunic) */}
        <rect x="14" y="24" width="20" height="16" fill="#92400e"/>
        <rect x="16" y="26" width="16" height="12" fill="#a3541a"/>
        
        {/* Belt */}
        <rect x="14" y="36" width="20" height="4" fill="#5c2d0e"/>
        <rect x="21" y="36" width="6" height="4" fill="#fbbf24"/>
        
        {/* Arms */}
        <rect x="6" y="26" width="8" height="5" fill="#84cc16"/>
        <rect x="4" y="31" width="6" height="10" fill="#a3e635"/>
        <rect x="34" y="26" width="8" height="5" fill="#84cc16"/>
        <rect x="38" y="31" width="6" height="10" fill="#a3e635"/>
        
        {/* Legs */}
        <g style={{ transform: `translateX(${legOffset}px)` }}>
          <rect x="16" y="40" width="6" height="10" fill="#84cc16"/>
          <rect x="14" y="48" width="8" height="4" fill="#5c2d0e"/>
        </g>
        <g style={{ transform: `translateX(${-legOffset}px)` }}>
          <rect x="26" y="40" width="6" height="10" fill="#84cc16"/>
          <rect x="26" y="48" width="8" height="4" fill="#5c2d0e"/>
        </g>
      </svg>
    );
  };

  const renderBat = () => (
    <svg width="48" height="36" viewBox="0 0 48 36" style={{ transform: `translateY(${floatY}px)` }}>
      {/* Wings */}
      <g style={{ transform: `scaleY(${bounceFrame === 0 ? 1 : 0.7})`, transformOrigin: '24px 18px' }}>
        <path d="M4,20 Q0,8 10,6 L16,14 L12,20 Z" fill="#6b21a8"/>
        <path d="M44,20 Q48,8 38,6 L32,14 L36,20 Z" fill="#6b21a8"/>
      </g>
      
      {/* Body */}
      <ellipse cx="24" cy="20" rx="10" ry="12" fill="#7c3aed"/>
      <ellipse cx="24" cy="18" rx="7" ry="8" fill="#8b5cf6"/>
      
      {/* Ears */}
      <polygon points="16,6 18,14 14,12" fill="#6b21a8"/>
      <polygon points="32,6 30,14 34,12" fill="#6b21a8"/>
      
      {/* Eyes */}
      <circle cx="20" cy="16" r="4" fill="#ef4444"/>
      <circle cx="28" cy="16" r="4" fill="#ef4444"/>
      <circle cx="20" cy="16" r="2" fill="#000"/>
      <circle cx="28" cy="16" r="2" fill="#000"/>
      
      {/* Fangs */}
      <polygon points="21,24 22,28 23,24" fill="#fff"/>
      <polygon points="25,24 26,28 27,24" fill="#fff"/>
    </svg>
  );

  const renderBoss = () => {
    const crownBob = Math.sin(Date.now() / 400) * 2;
    return (
      <svg width="80" height="80" viewBox="0 0 80 80">
        {/* Crown */}
        <g style={{ transform: `translateY(${crownBob}px)` }}>
          <polygon points="20,8 26,20 32,6 38,20 40,4 42,20 48,6 54,20 60,8 60,24 20,24" fill="#fbbf24"/>
          <circle cx="40" cy="16" r="4" fill="#ef4444"/>
          <rect x="28" y="18" width="3" height="3" fill="#ef4444"/>
          <rect x="49" y="18" width="3" height="3" fill="#ef4444"/>
        </g>
        
        {/* Head */}
        <rect x="18" y="22" width="44" height="30" fill="#7c3aed" rx="4"/>
        <rect x="22" y="26" width="36" height="22" fill="#8b5cf6"/>
        
        {/* Eyes */}
        <rect x="26" y="30" width="12" height="12" fill="#ef4444"/>
        <rect x="42" y="30" width="12" height="12" fill="#ef4444"/>
        <rect x="29" y="33" width="6" height="6" fill="#000"/>
        <rect x="45" y="33" width="6" height="6" fill="#000"/>
        {/* Eye glow */}
        <rect x="30" y="34" width="2" height="2" fill="#fff"/>
        <rect x="46" y="34" width="2" height="2" fill="#fff"/>
        
        {/* Evil grin */}
        <rect x="28" y="46" width="24" height="6" fill="#1a0a2e"/>
        <polygon points="30,44 34,48 32,44" fill="#fff"/>
        <polygon points="38,44 40,48 42,44" fill="#fff"/>
        <polygon points="46,44 48,48 50,44" fill="#fff"/>
        
        {/* Shoulders */}
        <rect x="8" y="50" width="64" height="10" fill="#5b21b6"/>
        
        {/* Cape */}
        <polygon points="8,60 0,80 20,72 40,80 60,72 80,80 72,60" fill="#dc2626"/>
        
        {/* Body */}
        <rect x="20" y="58" width="40" height="18" fill="#7c3aed"/>
        
        {/* Belt */}
        <rect x="20" y="70" width="40" height="6" fill="#fbbf24"/>
        <rect x="36" y="68" width="8" height="10" fill="#1a0a2e"/>
        <circle cx="40" cy="73" r="3" fill="#fbbf24"/>
        
        {/* Arms */}
        <rect x="4" y="54" width="14" height="20" fill="#7c3aed"/>
        <rect x="62" y="54" width="14" height="20" fill="#7c3aed"/>
        {/* Fists */}
        <rect x="2" y="72" width="16" height="8" fill="#5b21b6"/>
        <rect x="62" y="72" width="16" height="8" fill="#5b21b6"/>
        
        {/* Attack indicator */}
        {isAttacking && (
          <g>
            <circle cx="40" cy="40" r="30" fill="none" stroke="#ef4444" strokeWidth="3" opacity="0.5"/>
            <circle cx="40" cy="40" r="25" fill="none" stroke="#fbbf24" strokeWidth="2" opacity="0.3"/>
          </g>
        )}
      </svg>
    );
  };

  const renderEnemy = () => {
    switch (type) {
      case 'slime': return renderSlime();
      case 'skeleton': return renderSkeleton();
      case 'goblin': return renderGoblin();
      case 'bat': return renderBat();
      case 'boss': return renderBoss();
      default: return renderSlime();
    }
  };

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
      {/* Health bar */}
      <div 
        className={`absolute -top-4 left-1/2 ${isBoss ? 'w-20' : 'w-12'} h-2 border-2 border-black overflow-hidden`}
        style={{ 
          transform: `translateX(-50%) scaleX(${isFacingRight ? 1 : -1})`,
          backgroundColor: '#333',
        }}
      >
        <div 
          className="h-full"
          style={{ 
            width: `${healthPercentage}%`,
            backgroundColor: '#ef4444',
            transition: 'width 0.1s',
          }}
        />
      </div>
      
      {renderEnemy()}
      
      {/* Attack indicator */}
      {isAttacking && (
        <div 
          className="absolute -top-8 left-1/2 font-pixel text-destructive"
          style={{ 
            transform: `translateX(-50%) scaleX(${isFacingRight ? 1 : -1})`,
            fontSize: '16px',
            textShadow: '1px 1px 0 #000',
          }}
        >
          !
        </div>
      )}
    </div>
  );
};

PixelEnemy.displayName = 'PixelEnemy';
