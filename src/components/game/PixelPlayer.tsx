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
  frame = 0,
}) => {
  const healthPercentage = (health / maxHealth) * 100;
  
  // Determine animation frame based on state
  const walkFrame = Math.floor(Date.now() / 120) % 4;
  const attackFrame = Math.floor(Date.now() / 80) % 3;

  // Body positions for walk cycle
  const legOffsets = [
    { left: 0, right: 0 },
    { left: -2, right: 2 },
    { left: 0, right: 0 },
    { left: 2, right: -2 },
  ];

  const armOffsets = [
    { left: 0, right: 0 },
    { left: 2, right: -2 },
    { left: 0, right: 0 },
    { left: -2, right: 2 },
  ];

  const currentLeg = isWalking ? legOffsets[walkFrame] : legOffsets[0];
  const currentArm = isWalking ? armOffsets[walkFrame] : armOffsets[0];
  const bodyBob = isWalking ? (walkFrame % 2 === 0 ? 0 : -1) : 0;
  const jumpSquash = isJumping ? 'scaleY(1.1) scaleX(0.9)' : '';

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
        className="absolute -top-4 left-1/2 w-12 h-2 border-2 border-black overflow-hidden"
        style={{ 
          transform: `translateX(-50%) scaleX(${isFacingRight ? 1 : -1})`,
          backgroundColor: '#333',
        }}
      >
        <div 
          className="h-full transition-all duration-100"
          style={{ 
            width: `${healthPercentage}%`,
            backgroundColor: healthPercentage > 50 ? '#22c55e' : healthPercentage > 25 ? '#eab308' : '#ef4444',
          }}
        />
      </div>

      {/* Character SVG - Dan the Man inspired pixel art */}
      <svg 
        width="48" 
        height="56" 
        viewBox="0 0 48 56" 
        style={{ 
          transform: jumpSquash,
          filter: 'drop-shadow(2px 2px 0px rgba(0,0,0,0.4))',
        }}
      >
        {/* === HAIR === */}
        <rect x="14" y={4 + bodyBob} width="20" height="4" fill="#4a2c17"/>
        <rect x="12" y={6 + bodyBob} width="4" height="8" fill="#4a2c17"/>
        <rect x="32" y={6 + bodyBob} width="4" height="8" fill="#4a2c17"/>
        <rect x="16" y={2 + bodyBob} width="16" height="4" fill="#5c3a21"/>
        {/* Hair highlight */}
        <rect x="18" y={3 + bodyBob} width="6" height="2" fill="#7a4f2d"/>
        
        {/* === HEAD === */}
        <rect x="14" y={8 + bodyBob} width="20" height="14" fill="#f5d0a9"/>
        {/* Face shadow */}
        <rect x="14" y={18 + bodyBob} width="20" height="4" fill="#e8c199"/>
        
        {/* === EYES === */}
        <rect x="17" y={12 + bodyBob} width="5" height="5" fill="#fff"/>
        <rect x="26" y={12 + bodyBob} width="5" height="5" fill="#fff"/>
        {/* Pupils - they look in movement direction */}
        <rect x={isWalking ? 20 : 19} y={13 + bodyBob} width="2" height="3" fill="#2d1810"/>
        <rect x={isWalking ? 29 : 28} y={13 + bodyBob} width="2" height="3" fill="#2d1810"/>
        {/* Eye shine */}
        <rect x="18" y={12 + bodyBob} width="1" height="1" fill="#fff"/>
        <rect x="27" y={12 + bodyBob} width="1" height="1" fill="#fff"/>
        
        {/* === EYEBROWS === */}
        <rect x="16" y={10 + bodyBob} width="6" height="2" fill="#4a2c17"/>
        <rect x="26" y={10 + bodyBob} width="6" height="2" fill="#4a2c17"/>
        
        {/* === MOUTH === */}
        {isAttacking ? (
          <rect x="20" y={18 + bodyBob} width="8" height="3" fill="#8b4513"/>
        ) : (
          <rect x="21" y={19 + bodyBob} width="6" height="2" fill="#d4956a"/>
        )}
        
        {/* === NECK === */}
        <rect x="20" y={22 + bodyBob} width="8" height="3" fill="#e8c199"/>
        
        {/* === BODY/SHIRT === */}
        <rect x="12" y={24 + bodyBob} width="24" height="14" fill="#2563eb"/>
        {/* Shirt shading */}
        <rect x="12" y={24 + bodyBob} width="4" height="14" fill="#1d4ed8"/>
        <rect x="32" y={24 + bodyBob} width="4" height="14" fill="#1d4ed8"/>
        {/* Shirt highlight */}
        <rect x="20" y={26 + bodyBob} width="8" height="4" fill="#3b82f6"/>
        {/* Collar */}
        <rect x="18" y={24 + bodyBob} width="12" height="2" fill="#1e40af"/>
        
        {/* === BELT === */}
        <rect x="12" y={36 + bodyBob} width="24" height="4" fill="#7c3aed"/>
        {/* Belt buckle */}
        <rect x="20" y={36 + bodyBob} width="8" height="4" fill="#fbbf24"/>
        <rect x="22" y={37 + bodyBob} width="4" height="2" fill="#f59e0b"/>
        
        {/* === LEFT ARM === */}
        <g style={{ transform: `translateY(${currentArm.left}px)` }}>
          {/* Upper arm */}
          <rect x="4" y={26 + bodyBob} width="8" height="4" fill="#2563eb"/>
          {/* Forearm */}
          <rect x="4" y={30 + bodyBob} width="6" height="8" fill="#f5d0a9"/>
          {/* Hand */}
          <rect x="2" y={36 + bodyBob} width="8" height="6" fill="#f5d0a9"/>
          {/* Fingers */}
          <rect x="2" y={40 + bodyBob} width="2" height="3" fill="#e8c199"/>
          <rect x="5" y={40 + bodyBob} width="2" height="3" fill="#e8c199"/>
          {isAttacking && attackFrame > 0 && (
            <>
              {/* Punch effect */}
              <rect x="-4" y={34 + bodyBob} width="6" height="6" fill="#fbbf24" opacity="0.8"/>
            </>
          )}
        </g>
        
        {/* === RIGHT ARM === */}
        <g style={{ 
          transform: isAttacking 
            ? `rotate(${-45 + attackFrame * 30}deg)` 
            : `translateY(${currentArm.right}px)`,
          transformOrigin: '36px 28px',
        }}>
          {/* Upper arm */}
          <rect x="36" y={26 + bodyBob} width="8" height="4" fill="#2563eb"/>
          {/* Forearm */}
          <rect x="38" y={30 + bodyBob} width="6" height="8" fill="#f5d0a9"/>
          {/* Hand/Fist */}
          <rect x="38" y={36 + bodyBob} width="8" height="6" fill="#f5d0a9"/>
          <rect x="40" y={40 + bodyBob} width="2" height="3" fill="#e8c199"/>
          <rect x="43" y={40 + bodyBob} width="2" height="3" fill="#e8c199"/>
        </g>
        
        {/* === LEFT LEG === */}
        <g style={{ transform: `translateY(${currentLeg.left}px)` }}>
          {/* Thigh */}
          <rect x="14" y="38" width="8" height="8" fill="#1e3a5f"/>
          {/* Shin */}
          <rect x="14" y="44" width="8" height="6" fill="#1e3a5f"/>
          {/* Shoe */}
          <rect x="12" y="48" width="12" height="6" fill="#92400e"/>
          <rect x="12" y="48" width="12" height="2" fill="#78350f"/>
          {/* Shoe sole */}
          <rect x="10" y="52" width="14" height="4" fill="#451a03"/>
        </g>
        
        {/* === RIGHT LEG === */}
        <g style={{ transform: `translateY(${currentLeg.right}px)` }}>
          {/* Thigh */}
          <rect x="26" y="38" width="8" height="8" fill="#1e3a5f"/>
          {/* Shin */}
          <rect x="26" y="44" width="8" height="6" fill="#1e3a5f"/>
          {/* Shoe */}
          <rect x="24" y="48" width="12" height="6" fill="#92400e"/>
          <rect x="24" y="48" width="12" height="2" fill="#78350f"/>
          {/* Shoe sole */}
          <rect x="24" y="52" width="14" height="4" fill="#451a03"/>
        </g>

        {/* === ATTACK EFFECT === */}
        {isAttacking && (
          <g>
            <polygon 
              points="48,30 56,26 52,32 58,32 48,38" 
              fill="#fbbf24" 
              opacity={attackFrame === 1 ? 1 : 0.5}
            />
            <polygon 
              points="50,28 54,24 52,30" 
              fill="#fff" 
              opacity="0.8"
            />
          </g>
        )}

        {/* === JUMP DUST === */}
        {isJumping && (
          <g opacity="0.6">
            <ellipse cx="16" cy="56" rx="4" ry="2" fill="#a3a3a3"/>
            <ellipse cx="32" cy="56" rx="4" ry="2" fill="#a3a3a3"/>
          </g>
        )}
      </svg>
    </div>
  );
};

PixelPlayer.displayName = 'PixelPlayer';
