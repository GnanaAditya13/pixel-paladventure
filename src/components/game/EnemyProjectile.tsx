import React, { memo } from 'react';

interface EnemyProjectileProps {
  x: number;
  y: number;
  type: string;
  isFacingRight: boolean;
}

export const EnemyProjectile = memo<EnemyProjectileProps>(({ x, y, type, isFacingRight }) => {
  const renderProjectile = () => {
    switch (type) {
      case 'acid':
        return (
          <svg width="20" height="20" viewBox="0 0 20 20">
            <circle cx="10" cy="10" r="8" fill="#22c55e" opacity="0.8">
              <animate attributeName="r" values="6;8;6" dur="0.2s" repeatCount="indefinite" />
            </circle>
            <circle cx="10" cy="10" r="4" fill="#4ade80" />
            <circle cx="8" cy="8" r="2" fill="#86efac" />
          </svg>
        );
      case 'bone':
        return (
          <svg width="28" height="12" viewBox="0 0 28 12" style={{ transform: `rotate(${Date.now() / 2 % 360}deg)` }}>
            <ellipse cx="4" cy="6" rx="4" ry="4" fill="#e5e5e5" />
            <ellipse cx="24" cy="6" rx="4" ry="4" fill="#e5e5e5" />
            <rect x="4" y="4" width="20" height="4" fill="#d4d4d4" />
          </svg>
        );
      case 'arrow':
        return (
          <svg width="32" height="8" viewBox="0 0 32 8">
            <rect x="0" y="3" width="24" height="2" fill="#92400e" />
            <polygon points="24,0 32,4 24,8" fill="#6b7280" />
            <rect x="0" y="2" width="4" height="4" fill="#dc2626" />
          </svg>
        );
      case 'web':
        return (
          <svg width="24" height="24" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="10" fill="rgba(255,255,255,0.3)" stroke="#e5e5e5" strokeWidth="1" />
            <line x1="12" y1="2" x2="12" y2="22" stroke="#e5e5e5" strokeWidth="1" />
            <line x1="2" y1="12" x2="22" y2="12" stroke="#e5e5e5" strokeWidth="1" />
            <line x1="4" y1="4" x2="20" y2="20" stroke="#d4d4d4" strokeWidth="1" />
            <line x1="20" y1="4" x2="4" y2="20" stroke="#d4d4d4" strokeWidth="1" />
          </svg>
        );
      case 'venom':
        return (
          <svg width="16" height="16" viewBox="0 0 16 16">
            <circle cx="8" cy="8" r="6" fill="#84cc16">
              <animate attributeName="opacity" values="1;0.6;1" dur="0.15s" repeatCount="indefinite" />
            </circle>
            <circle cx="8" cy="8" r="3" fill="#a3e635" />
            {/* Drips */}
            <ellipse cx="4" cy="14" rx="2" ry="3" fill="#65a30d" opacity="0.7" />
            <ellipse cx="12" cy="13" rx="2" ry="2" fill="#65a30d" opacity="0.6" />
          </svg>
        );
      case 'curse':
        return (
          <svg width="24" height="24" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="10" fill="rgba(34,211,238,0.3)">
              <animate attributeName="r" values="8;10;8" dur="0.3s" repeatCount="indefinite" />
            </circle>
            {/* Ankh symbol */}
            <ellipse cx="12" cy="8" rx="4" ry="5" fill="none" stroke="#22d3ee" strokeWidth="2" />
            <rect x="11" y="12" width="2" height="8" fill="#22d3ee" />
            <rect x="8" y="14" width="8" height="2" fill="#22d3ee" />
          </svg>
        );
      case 'soul':
        return (
          <svg width="20" height="20" viewBox="0 0 20 20" style={{ opacity: 0.8 }}>
            <ellipse cx="10" cy="10" rx="8" ry="10" fill="rgba(200,220,255,0.6)">
              <animate attributeName="ry" values="10;8;10" dur="0.4s" repeatCount="indefinite" />
            </ellipse>
            <ellipse cx="7" cy="8" rx="2" ry="3" fill="#1a1a1a" />
            <ellipse cx="13" cy="8" rx="2" ry="3" fill="#1a1a1a" />
            <ellipse cx="10" cy="14" rx="3" ry="2" fill="#1a1a1a" />
          </svg>
        );
      case 'fireball':
        return (
          <svg width="32" height="24" viewBox="0 0 32 24">
            {/* Fire trail */}
            <ellipse cx="8" cy="12" rx="8" ry="10" fill="#f97316" opacity="0.6">
              <animate attributeName="rx" values="6;10;6" dur="0.1s" repeatCount="indefinite" />
            </ellipse>
            {/* Core */}
            <ellipse cx="18" cy="12" rx="12" ry="10" fill="#ef4444" />
            <ellipse cx="20" cy="12" rx="8" ry="6" fill="#fbbf24" />
            <ellipse cx="22" cy="12" rx="4" ry="3" fill="#fef3c7" />
          </svg>
        );
      case 'mega':
        return (
          <svg width="48" height="48" viewBox="0 0 48 48">
            {/* Massive dark energy ball */}
            <circle cx="24" cy="24" r="22" fill="#7c3aed" opacity="0.5">
              <animate attributeName="r" values="18;22;18" dur="0.2s" repeatCount="indefinite" />
            </circle>
            <circle cx="24" cy="24" r="16" fill="#8b5cf6" />
            <circle cx="24" cy="24" r="10" fill="#a78bfa" />
            <circle cx="24" cy="24" r="5" fill="#c4b5fd" />
            {/* Lightning arcs */}
            <path d="M6,24 L12,20 L8,24 L14,22" stroke="#fbbf24" strokeWidth="2" fill="none">
              <animate attributeName="opacity" values="1;0.3;1" dur="0.1s" repeatCount="indefinite" />
            </path>
            <path d="M42,24 L36,28 L40,24 L34,26" stroke="#fbbf24" strokeWidth="2" fill="none">
              <animate attributeName="opacity" values="0.3;1;0.3" dur="0.1s" repeatCount="indefinite" />
            </path>
          </svg>
        );
      default:
        return (
          <svg width="16" height="16" viewBox="0 0 16 16">
            <circle cx="8" cy="8" r="6" fill="#ef4444" />
          </svg>
        );
    }
  };

  return (
    <div
      className="absolute pointer-events-none"
      style={{
        left: x,
        top: y,
        transform: `scaleX(${isFacingRight ? 1 : -1})`,
        filter: 'drop-shadow(0 0 4px rgba(255,100,100,0.6))',
      }}
    >
      {renderProjectile()}
    </div>
  );
});

EnemyProjectile.displayName = 'EnemyProjectile';
