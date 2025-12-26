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

  // Aggressive eye glow effect
  const glowPulse = Math.sin(Date.now() / 100) * 0.3 + 0.7;

  const renderSlime = () => (
    <svg width="48" height="44" viewBox="0 0 48 44">
      {/* Dripping effect */}
      <ellipse cx="12" cy="40" rx="3" ry="4" fill="#15803d" opacity="0.6" />
      <ellipse cx="36" cy="42" rx="2" ry="3" fill="#15803d" opacity="0.5" />
      
      {/* Shadow */}
      <ellipse cx="24" cy="42" rx="18" ry="5" fill="rgba(0,0,0,0.4)" />
      
      {/* Body - toxic appearance */}
      <g style={{ transform: `translateY(${bounceFrame * 3}px) scaleY(${bounceFrame === 0 ? 1 : 0.85}) scaleX(${bounceFrame === 0 ? 1 : 1.15})`, transformOrigin: '24px 38px' }}>
        {/* Main body with toxic pattern */}
        <ellipse cx="24" cy="26" rx="20" ry="16" fill="#15803d"/>
        <ellipse cx="24" cy="24" rx="16" ry="12" fill="#22c55e"/>
        <ellipse cx="20" cy="22" rx="8" ry="6" fill="#4ade80" opacity="0.5"/>
        
        {/* Toxic bubbles */}
        <circle cx="32" cy="28" r="3" fill="#86efac" opacity="0.7" />
        <circle cx="14" cy="30" r="2" fill="#86efac" opacity="0.5" />
        
        {/* Angry eyes */}
        <ellipse cx="17" cy="20" rx="6" ry="7" fill="#fff"/>
        <ellipse cx="31" cy="20" rx="6" ry="7" fill="#fff"/>
        {/* Angry eyebrows */}
        <rect x="12" y="14" width="10" height="3" fill="#15803d" transform="rotate(15 17 15)"/>
        <rect x="26" y="14" width="10" height="3" fill="#15803d" transform="rotate(-15 31 15)"/>
        {/* Pupils with glow */}
        <circle cx="18" cy="21" r="4" fill="#dc2626" style={{ opacity: glowPulse }}/>
        <circle cx="32" cy="21" r="4" fill="#dc2626" style={{ opacity: glowPulse }}/>
        <circle cx="19" cy="20" r="1.5" fill="#fff"/>
        <circle cx="33" cy="20" r="1.5" fill="#fff"/>
        
        {/* Angry mouth with teeth */}
        <path d="M18,32 Q24,38 30,32" fill="#0f5132" stroke="#0a3d24" strokeWidth="1"/>
        <polygon points="20,32 21,35 22,32" fill="#fff"/>
        <polygon points="26,32 27,35 28,32" fill="#fff"/>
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

  const renderSpider = () => {
    const legWiggle = Math.sin(Date.now() / 80) * 5;
    return (
      <svg width="56" height="48" viewBox="0 0 56 48">
        {/* Shadow */}
        <ellipse cx="28" cy="46" rx="20" ry="4" fill="rgba(0,0,0,0.4)" />
        
        {/* Legs - left side */}
        <g style={{ transform: `rotate(${legWiggle}deg)`, transformOrigin: '20px 28px' }}>
          <rect x="2" y="18" width="18" height="3" fill="#1a1a1a" rx="1"/>
          <rect x="0" y="16" width="4" height="8" fill="#2a2a2a"/>
        </g>
        <g style={{ transform: `rotate(${-legWiggle}deg)`, transformOrigin: '20px 28px' }}>
          <rect x="4" y="26" width="16" height="3" fill="#1a1a1a" rx="1"/>
          <rect x="2" y="24" width="4" height="8" fill="#2a2a2a"/>
        </g>
        <g style={{ transform: `rotate(${legWiggle}deg)`, transformOrigin: '20px 28px' }}>
          <rect x="4" y="34" width="16" height="3" fill="#1a1a1a" rx="1"/>
          <rect x="2" y="32" width="4" height="8" fill="#2a2a2a"/>
        </g>
        <g style={{ transform: `rotate(${-legWiggle}deg)`, transformOrigin: '20px 28px' }}>
          <rect x="6" y="40" width="14" height="3" fill="#1a1a1a" rx="1"/>
        </g>
        
        {/* Legs - right side */}
        <g style={{ transform: `rotate(${-legWiggle}deg)`, transformOrigin: '36px 28px' }}>
          <rect x="36" y="18" width="18" height="3" fill="#1a1a1a" rx="1"/>
          <rect x="52" y="16" width="4" height="8" fill="#2a2a2a"/>
        </g>
        <g style={{ transform: `rotate(${legWiggle}deg)`, transformOrigin: '36px 28px' }}>
          <rect x="36" y="26" width="16" height="3" fill="#1a1a1a" rx="1"/>
          <rect x="50" y="24" width="4" height="8" fill="#2a2a2a"/>
        </g>
        <g style={{ transform: `rotate(${-legWiggle}deg)`, transformOrigin: '36px 28px' }}>
          <rect x="36" y="34" width="16" height="3" fill="#1a1a1a" rx="1"/>
          <rect x="50" y="32" width="4" height="8" fill="#2a2a2a"/>
        </g>
        <g style={{ transform: `rotate(${legWiggle}deg)`, transformOrigin: '36px 28px' }}>
          <rect x="36" y="40" width="14" height="3" fill="#1a1a1a" rx="1"/>
        </g>
        
        {/* Body */}
        <ellipse cx="28" cy="32" rx="14" ry="12" fill="#2a2a2a"/>
        <ellipse cx="28" cy="30" rx="10" ry="8" fill="#3a3a3a"/>
        
        {/* Head */}
        <ellipse cx="28" cy="18" rx="10" ry="10" fill="#1a1a1a"/>
        
        {/* Multiple eyes */}
        <circle cx="22" cy="14" r="4" fill="#dc2626" style={{ opacity: glowPulse }}/>
        <circle cx="34" cy="14" r="4" fill="#dc2626" style={{ opacity: glowPulse }}/>
        <circle cx="22" cy="22" r="3" fill="#ef4444" style={{ opacity: glowPulse * 0.8 }}/>
        <circle cx="34" cy="22" r="3" fill="#ef4444" style={{ opacity: glowPulse * 0.8 }}/>
        <circle cx="28" cy="16" r="2" fill="#f87171" style={{ opacity: glowPulse * 0.6 }}/>
        <circle cx="28" cy="20" r="2" fill="#f87171" style={{ opacity: glowPulse * 0.6 }}/>
        
        {/* Fangs */}
        <polygon points="24,26 26,34 28,26" fill="#ef4444"/>
        <polygon points="28,26 30,34 32,26" fill="#ef4444"/>
      </svg>
    );
  };

  const renderScorpion = () => {
    const tailSwing = Math.sin(Date.now() / 150) * 10;
    return (
      <svg width="64" height="52" viewBox="0 0 64 52">
        {/* Shadow */}
        <ellipse cx="32" cy="50" rx="24" ry="4" fill="rgba(0,0,0,0.4)" />
        
        {/* Tail with stinger */}
        <g style={{ transform: `rotate(${tailSwing}deg)`, transformOrigin: '40px 38px' }}>
          <rect x="38" y="8" width="6" height="12" fill="#92400e" rx="2"/>
          <rect x="36" y="16" width="8" height="10" fill="#a3541a" rx="2"/>
          <rect x="34" y="24" width="10" height="8" fill="#b45309" rx="2"/>
          {/* Stinger */}
          <polygon points="39,4 44,4 42,0" fill="#dc2626"/>
          <ellipse cx="41.5" cy="6" rx="3" ry="2" fill="#fbbf24"/>
        </g>
        
        {/* Body segments */}
        <ellipse cx="32" cy="40" rx="16" ry="10" fill="#a3541a"/>
        <ellipse cx="32" cy="38" rx="12" ry="6" fill="#b45309"/>
        
        {/* Head */}
        <ellipse cx="20" cy="40" rx="10" ry="8" fill="#92400e"/>
        
        {/* Pincers */}
        <g style={{ transform: `rotate(${-tailSwing * 0.5}deg)`, transformOrigin: '12px 36px' }}>
          <rect x="4" y="32" width="10" height="4" fill="#7c2d12"/>
          <ellipse cx="4" cy="34" rx="5" ry="4" fill="#92400e"/>
          <ellipse cx="2" cy="32" rx="3" ry="2" fill="#dc2626"/>
        </g>
        <g style={{ transform: `rotate(${tailSwing * 0.5}deg)`, transformOrigin: '12px 44px' }}>
          <rect x="4" y="42" width="10" height="4" fill="#7c2d12"/>
          <ellipse cx="4" cy="44" rx="5" ry="4" fill="#92400e"/>
          <ellipse cx="2" cy="46" rx="3" ry="2" fill="#dc2626"/>
        </g>
        
        {/* Eyes */}
        <circle cx="16" cy="38" r="3" fill="#000"/>
        <circle cx="16" cy="42" r="3" fill="#000"/>
        <circle cx="16" cy="38" r="1.5" fill="#dc2626" style={{ opacity: glowPulse }}/>
        <circle cx="16" cy="42" r="1.5" fill="#dc2626" style={{ opacity: glowPulse }}/>
        
        {/* Legs */}
        <rect x="24" y="46" width="4" height="6" fill="#7c2d12"/>
        <rect x="32" y="46" width="4" height="6" fill="#7c2d12"/>
        <rect x="40" y="46" width="4" height="6" fill="#7c2d12"/>
      </svg>
    );
  };

  const renderMummy = () => {
    const swayOffset = Math.sin(Date.now() / 300) * 2;
    return (
      <svg width="48" height="60" viewBox="0 0 48 60">
        {/* Shadow */}
        <ellipse cx="24" cy="58" rx="14" ry="4" fill="rgba(0,0,0,0.4)" />
        
        {/* Bandage trails */}
        <path d="M8,30 Q4,35 6,42 Q2,48 8,52" stroke="#d4c5a9" strokeWidth="3" fill="none" opacity="0.6"/>
        <path d="M40,28 Q44,34 42,40 Q46,46 40,50" stroke="#d4c5a9" strokeWidth="3" fill="none" opacity="0.6"/>
        
        {/* Body wrapped in bandages */}
        <g style={{ transform: `translateX(${swayOffset}px)` }}>
          {/* Torso */}
          <rect x="14" y="24" width="20" height="24" fill="#c9ba9b"/>
          <rect x="12" y="26" width="24" height="4" fill="#d4c5a9"/>
          <rect x="12" y="34" width="24" height="4" fill="#d4c5a9"/>
          <rect x="12" y="42" width="24" height="4" fill="#d4c5a9"/>
          
          {/* Arms */}
          <rect x="4" y="26" width="10" height="20" fill="#c9ba9b"/>
          <rect x="6" y="28" width="6" height="3" fill="#d4c5a9"/>
          <rect x="6" y="34" width="6" height="3" fill="#d4c5a9"/>
          <rect x="6" y="40" width="6" height="3" fill="#d4c5a9"/>
          
          <rect x="34" y="26" width="10" height="20" fill="#c9ba9b"/>
          <rect x="36" y="28" width="6" height="3" fill="#d4c5a9"/>
          <rect x="36" y="34" width="6" height="3" fill="#d4c5a9"/>
          <rect x="36" y="40" width="6" height="3" fill="#d4c5a9"/>
        </g>
        
        {/* Head */}
        <rect x="12" y="4" width="24" height="22" fill="#c9ba9b" rx="4"/>
        <rect x="10" y="6" width="28" height="3" fill="#d4c5a9"/>
        <rect x="10" y="12" width="28" height="3" fill="#d4c5a9"/>
        <rect x="10" y="18" width="28" height="3" fill="#d4c5a9"/>
        
        {/* Glowing eyes through bandages */}
        <ellipse cx="18" cy="12" rx="4" ry="5" fill="#000"/>
        <ellipse cx="30" cy="12" rx="4" ry="5" fill="#000"/>
        <circle cx="18" cy="12" r="2" fill="#22d3ee" style={{ opacity: glowPulse }}/>
        <circle cx="30" cy="12" r="2" fill="#22d3ee" style={{ opacity: glowPulse }}/>
        
        {/* Legs */}
        <rect x="14" y="48" width="8" height="10" fill="#c9ba9b"/>
        <rect x="26" y="48" width="8" height="10" fill="#c9ba9b"/>
        <rect x="14" y="50" width="8" height="3" fill="#d4c5a9"/>
        <rect x="26" y="50" width="8" height="3" fill="#d4c5a9"/>
      </svg>
    );
  };

  const renderGhost = () => (
    <svg width="48" height="52" viewBox="0 0 48 52" style={{ transform: `translateY(${floatY * 2}px)` }}>
      {/* Ghostly trail */}
      <ellipse cx="24" cy="50" rx="12" ry="4" fill="rgba(255,255,255,0.1)" />
      
      {/* Main body with transparency */}
      <path 
        d="M8,24 Q8,4 24,4 Q40,4 40,24 L40,44 Q36,40 32,44 Q28,40 24,44 Q20,40 16,44 Q12,40 8,44 Z" 
        fill="rgba(200,220,255,0.7)"
        stroke="rgba(150,180,255,0.5)"
        strokeWidth="1"
      />
      
      {/* Inner glow */}
      <ellipse cx="24" cy="24" rx="12" ry="16" fill="rgba(255,255,255,0.3)"/>
      
      {/* Menacing eyes */}
      <ellipse cx="16" cy="20" rx="6" ry="8" fill="#000"/>
      <ellipse cx="32" cy="20" rx="6" ry="8" fill="#000"/>
      <circle cx="16" cy="20" r="3" fill="#dc2626" style={{ opacity: glowPulse }}/>
      <circle cx="32" cy="20" r="3" fill="#dc2626" style={{ opacity: glowPulse }}/>
      
      {/* Angry eyebrows */}
      <rect x="10" y="10" width="12" height="3" fill="rgba(100,120,180,0.8)" transform="rotate(20 16 11)"/>
      <rect x="26" y="10" width="12" height="3" fill="rgba(100,120,180,0.8)" transform="rotate(-20 32 11)"/>
      
      {/* Evil mouth */}
      <path d="M16,32 Q24,40 32,32" fill="none" stroke="#1a1a2e" strokeWidth="3"/>
      <polygon points="18,32 20,36 22,32" fill="#1a1a2e"/>
      <polygon points="26,32 28,36 30,32" fill="#1a1a2e"/>
    </svg>
  );

  const renderDemon = () => {
    const firePulse = Math.sin(Date.now() / 80) * 0.3 + 0.7;
    return (
      <svg width="56" height="64" viewBox="0 0 56 64">
        {/* Fire aura */}
        <ellipse cx="28" cy="32" rx="24" ry="28" fill="rgba(239,68,68,0.2)" style={{ opacity: firePulse }}/>
        
        {/* Shadow */}
        <ellipse cx="28" cy="62" rx="16" ry="4" fill="rgba(0,0,0,0.5)" />
        
        {/* Horns */}
        <polygon points="8,8 12,24 16,20" fill="#7c2d12"/>
        <polygon points="48,8 44,24 40,20" fill="#7c2d12"/>
        <polygon points="6,6 10,10 8,14" fill="#dc2626"/>
        <polygon points="50,6 46,10 48,14" fill="#dc2626"/>
        
        {/* Head */}
        <rect x="12" y="16" width="32" height="24" fill="#991b1b" rx="4"/>
        <rect x="14" y="18" width="28" height="20" fill="#b91c1c"/>
        
        {/* Flaming eyes */}
        <rect x="16" y="22" width="10" height="10" fill="#000"/>
        <rect x="30" y="22" width="10" height="10" fill="#000"/>
        <rect x="18" y="24" width="6" height="6" fill="#fbbf24" style={{ opacity: glowPulse }}/>
        <rect x="32" y="24" width="6" height="6" fill="#fbbf24" style={{ opacity: glowPulse }}/>
        <rect x="20" y="26" width="2" height="2" fill="#fff"/>
        <rect x="34" y="26" width="2" height="2" fill="#fff"/>
        
        {/* Nose */}
        <rect x="26" y="30" width="4" height="4" fill="#7f1d1d"/>
        
        {/* Fanged mouth */}
        <rect x="18" y="36" width="20" height="6" fill="#450a0a"/>
        <polygon points="20,36 22,42 24,36" fill="#fff"/>
        <polygon points="32,36 34,42 36,36" fill="#fff"/>
        
        {/* Body */}
        <rect x="14" y="40" width="28" height="18" fill="#991b1b"/>
        <rect x="16" y="42" width="24" height="14" fill="#b91c1c"/>
        
        {/* Fire pattern on chest */}
        <polygon points="28,44 24,52 28,48 32,52" fill="#f97316" style={{ opacity: firePulse }}/>
        
        {/* Arms with claws */}
        <rect x="2" y="42" width="12" height="14" fill="#991b1b"/>
        <polygon points="0,56 4,52 8,56 4,60" fill="#1a1a1a"/>
        <rect x="42" y="42" width="12" height="14" fill="#991b1b"/>
        <polygon points="48,56 52,52 56,56 52,60" fill="#1a1a1a"/>
        
        {/* Legs */}
        <rect x="16" y="58" width="8" height="6" fill="#7f1d1d"/>
        <rect x="32" y="58" width="8" height="6" fill="#7f1d1d"/>
        
        {/* Hooves */}
        <rect x="14" y="62" width="10" height="4" fill="#1a1a1a" rx="2"/>
        <rect x="32" y="62" width="10" height="4" fill="#1a1a1a" rx="2"/>
      </svg>
    );
  };

  const renderBat = () => (
    <svg width="52" height="40" viewBox="0 0 52 40" style={{ transform: `translateY(${floatY}px)` }}>
      {/* Wings with membrane detail */}
      <g style={{ transform: `scaleY(${bounceFrame === 0 ? 1 : 0.6})`, transformOrigin: '26px 20px' }}>
        {/* Left wing */}
        <path d="M2,22 Q0,8 8,4 L14,8 L10,14 L16,16 L12,22 Z" fill="#4c1d95"/>
        <path d="M4,20 L8,6" stroke="#6b21a8" strokeWidth="1"/>
        <path d="M6,20 L12,10" stroke="#6b21a8" strokeWidth="1"/>
        
        {/* Right wing */}
        <path d="M50,22 Q52,8 44,4 L38,8 L42,14 L36,16 L40,22 Z" fill="#4c1d95"/>
        <path d="M48,20 L44,6" stroke="#6b21a8" strokeWidth="1"/>
        <path d="M46,20 L40,10" stroke="#6b21a8" strokeWidth="1"/>
      </g>
      
      {/* Body */}
      <ellipse cx="26" cy="22" rx="12" ry="14" fill="#5b21b6"/>
      <ellipse cx="26" cy="20" rx="8" ry="10" fill="#6d28d9"/>
      
      {/* Fur texture */}
      <ellipse cx="26" cy="26" rx="6" ry="4" fill="#7c3aed" opacity="0.5"/>
      
      {/* Ears */}
      <polygon points="16,4 20,16 12,12" fill="#4c1d95"/>
      <polygon points="36,4 32,16 40,12" fill="#4c1d95"/>
      <polygon points="17,6 19,12 14,10" fill="#6d28d9"/>
      <polygon points="35,6 33,12 38,10" fill="#6d28d9"/>
      
      {/* Menacing eyes */}
      <ellipse cx="20" cy="18" rx="5" ry="6" fill="#000"/>
      <ellipse cx="32" cy="18" rx="5" ry="6" fill="#000"/>
      <circle cx="20" cy="18" r="3" fill="#dc2626" style={{ opacity: glowPulse }}/>
      <circle cx="32" cy="18" r="3" fill="#dc2626" style={{ opacity: glowPulse }}/>
      <circle cx="21" cy="17" r="1" fill="#fff"/>
      <circle cx="33" cy="17" r="1" fill="#fff"/>
      
      {/* Fangs and mouth */}
      <path d="M20,28 Q26,32 32,28" fill="#2e1065" stroke="#1e1b4b" strokeWidth="1"/>
      <polygon points="22,28 24,34 26,28" fill="#fff"/>
      <polygon points="26,28 28,34 30,28" fill="#fff"/>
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
      case 'spider': return renderSpider();
      case 'scorpion': return renderScorpion();
      case 'mummy': return renderMummy();
      case 'ghost': return renderGhost();
      case 'demon': return renderDemon();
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
