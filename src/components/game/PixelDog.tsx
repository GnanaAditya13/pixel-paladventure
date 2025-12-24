import React from 'react';

interface PixelDogProps {
  x: number;
  y: number;
  isFacingRight: boolean;
  state: 'idle' | 'following' | 'collecting' | 'attacking' | 'protecting';
}

export const PixelDog: React.FC<PixelDogProps> = ({
  x,
  y,
  isFacingRight,
  state,
}) => {
  const isMoving = state === 'following' || state === 'attacking' || state === 'collecting';
  const walkFrame = Math.floor(Date.now() / 100) % 4;
  const tailWag = Math.floor(Date.now() / 150) % 2;

  // Leg positions for walk cycle
  const legPositions = [
    { frontL: 0, frontR: 2, backL: 2, backR: 0 },
    { frontL: 2, frontR: 0, backL: 0, backR: 2 },
    { frontL: 0, frontR: -2, backL: -2, backR: 0 },
    { frontL: -2, frontR: 0, backL: 0, backR: -2 },
  ];

  const legs = isMoving ? legPositions[walkFrame] : legPositions[0];
  const bodyBob = isMoving ? (walkFrame % 2 === 0 ? 0 : -1) : 0;

  const getStateColor = () => {
    switch (state) {
      case 'attacking': return '#ef4444';
      case 'collecting': return '#fbbf24';
      case 'protecting': return '#3b82f6';
      default: return '#22c55e';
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
      {/* AI State indicator */}
      <div 
        className="absolute -top-3 left-1/2 w-3 h-3 rounded-full"
        style={{ 
          backgroundColor: getStateColor(),
          transform: 'translateX(-50%)',
          boxShadow: `0 0 6px ${getStateColor()}`,
        }}
      />
      
      {/* Dog SVG - Cute pixel art dog */}
      <svg 
        width="44" 
        height="32" 
        viewBox="0 0 44 32"
        style={{ filter: 'drop-shadow(1px 1px 0px rgba(0,0,0,0.3))' }}
      >
        {/* === TAIL === */}
        <g style={{ 
          transform: `rotate(${tailWag === 0 ? -15 : 15}deg)`,
          transformOrigin: '8px 14px',
        }}>
          <rect x="2" y={10 + bodyBob} width="8" height="4" fill="#c4a574"/>
          <rect x="0" y={8 + bodyBob} width="4" height="4" fill="#b09060"/>
          <rect x="0" y={6 + bodyBob} width="3" height="3" fill="#a08050"/>
        </g>
        
        {/* === BODY === */}
        <rect x="8" y={12 + bodyBob} width="24" height="12" fill="#c4a574"/>
        {/* Body shading */}
        <rect x="8" y={20 + bodyBob} width="24" height="4" fill="#b09060"/>
        {/* Belly */}
        <rect x="14" y={18 + bodyBob} width="12" height="6" fill="#d4c4a4"/>
        
        {/* === BACK LEGS === */}
        {/* Back Left Leg */}
        <g style={{ transform: `translateY(${legs.backL}px)` }}>
          <rect x="10" y="22" width="5" height="8" fill="#b09060"/>
          <rect x="9" y="28" width="7" height="4" fill="#8a6548"/>
        </g>
        {/* Back Right Leg */}
        <g style={{ transform: `translateY(${legs.backR}px)` }}>
          <rect x="17" y="22" width="5" height="8" fill="#c4a574"/>
          <rect x="16" y="28" width="7" height="4" fill="#8a6548"/>
        </g>
        
        {/* === HEAD === */}
        <rect x="28" y={6 + bodyBob} width="14" height="14" fill="#c4a574"/>
        {/* Snout */}
        <rect x="38" y={12 + bodyBob} width="6" height="6" fill="#d4c4a4"/>
        
        {/* === EARS === */}
        <rect x="28" y={2 + bodyBob} width="5" height="8" fill="#a08050"/>
        <rect x="29" y={3 + bodyBob} width="3" height="5" fill="#c4a574"/>
        <rect x="37" y={2 + bodyBob} width="5" height="8" fill="#a08050"/>
        <rect x="38" y={3 + bodyBob} width="3" height="5" fill="#c4a574"/>
        
        {/* === EYES === */}
        <rect x="32" y={9 + bodyBob} width="4" height="4" fill="#fff"/>
        <rect x="33" y={10 + bodyBob} width="2" height="2" fill="#2d1810"/>
        {/* Eye shine */}
        <rect x="33" y={9 + bodyBob} width="1" height="1" fill="#fff"/>
        
        {/* === NOSE === */}
        <rect x="40" y={13 + bodyBob} width="4" height="3" fill="#4a3520"/>
        {/* Nose shine */}
        <rect x="41" y={13 + bodyBob} width="1" height="1" fill="#6b5030"/>
        
        {/* === MOUTH === */}
        <rect x="38" y={17 + bodyBob} width="6" height="1" fill="#8a6548"/>
        {state === 'attacking' && (
          <>
            {/* Open mouth when attacking */}
            <rect x="38" y={17 + bodyBob} width="6" height="3" fill="#8a6548"/>
            <rect x="40" y={18 + bodyBob} width="3" height="2" fill="#ef4444"/>
          </>
        )}
        
        {/* === COLLAR === */}
        <rect x="28" y={18 + bodyBob} width="6" height="3" fill="#ef4444"/>
        <rect x="30" y={19 + bodyBob} width="2" height="2" fill="#fbbf24"/>
        
        {/* === FRONT LEGS === */}
        {/* Front Left Leg */}
        <g style={{ transform: `translateY(${legs.frontL}px)` }}>
          <rect x="26" y="22" width="5" height="8" fill="#b09060"/>
          <rect x="25" y="28" width="7" height="4" fill="#8a6548"/>
        </g>
        {/* Front Right Leg */}
        <g style={{ transform: `translateY(${legs.frontR}px)` }}>
          <rect x="32" y="22" width="5" height="8" fill="#c4a574"/>
          <rect x="31" y="28" width="7" height="4" fill="#8a6548"/>
        </g>

        {/* === STATE EFFECTS === */}
        {state === 'attacking' && (
          <text 
            x="44" 
            y={8 + bodyBob} 
            fill="#fff" 
            fontSize="6" 
            fontFamily="'Press Start 2P'"
            style={{ filter: 'drop-shadow(1px 1px 0px #000)' }}
          >
            !
          </text>
        )}
      </svg>
      
      {/* Bark effect */}
      {state === 'attacking' && (
        <div 
          className="absolute -right-8 top-0 text-xs font-pixel"
          style={{ 
            color: '#fff',
            textShadow: '1px 1px 0 #000',
            animation: 'bounce-small 0.2s infinite',
          }}
        >
          WOOF!
        </div>
      )}
      
      {/* Coin sparkle when collecting */}
      {state === 'collecting' && (
        <div className="absolute -top-4 left-1/2 -translate-x-1/2">
          <svg width="12" height="12" viewBox="0 0 12 12">
            <circle cx="6" cy="6" r="5" fill="#fbbf24" />
            <circle cx="6" cy="6" r="3" fill="#f59e0b" />
            <rect x="5" y="2" width="2" height="2" fill="#fff" opacity="0.6"/>
          </svg>
        </div>
      )}
    </div>
  );
};

PixelDog.displayName = 'PixelDog';
