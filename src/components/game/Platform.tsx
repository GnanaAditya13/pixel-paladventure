import React, { memo } from 'react';
import { Platform as PlatformType } from '@/types/game';

interface PlatformProps {
  platform: PlatformType;
  worldTheme?: 'forest' | 'desert' | 'caverns';
}

const PLATFORM_COLORS = {
  grass: {
    top: '#22c55e',
    topLight: '#4ade80',
    body: '#854d0e',
    bodyDark: '#713f12',
    accent: '#65a30d',
  },
  dirt: {
    top: '#a16207',
    topLight: '#ca8a04',
    body: '#78350f',
    bodyDark: '#451a03',
    accent: '#92400e',
  },
  stone: {
    top: '#6b7280',
    topLight: '#9ca3af',
    body: '#4b5563',
    bodyDark: '#374151',
    accent: '#52525b',
  },
  desert: {
    top: '#fbbf24',
    topLight: '#fcd34d',
    body: '#d97706',
    bodyDark: '#b45309',
    accent: '#f59e0b',
  },
  crystal: {
    top: '#a855f7',
    topLight: '#c084fc',
    body: '#7c3aed',
    bodyDark: '#6d28d9',
    accent: '#8b5cf6',
  },
  lava: {
    top: '#dc2626',
    topLight: '#ef4444',
    body: '#991b1b',
    bodyDark: '#7f1d1d',
    accent: '#b91c1c',
  },
};

export const Platform = memo(({ platform, worldTheme }: PlatformProps) => {
  const colors = PLATFORM_COLORS[platform.type] || PLATFORM_COLORS.grass;
  const isGround = platform.height >= 60;

  return (
    <div
      className="absolute"
      style={{
        left: platform.x,
        top: platform.y,
        width: platform.width,
        height: platform.height,
      }}
    >
      <svg 
        width="100%" 
        height="100%" 
        viewBox={`0 0 ${platform.width} ${platform.height}`}
        preserveAspectRatio="none"
        className="drop-shadow-lg"
      >
        {/* Top grass/surface layer */}
        <rect 
          x="0" 
          y="0" 
          width={platform.width} 
          height={Math.min(8, platform.height / 3)} 
          fill={colors.top}
        />
        
        {/* Highlight on top */}
        <rect 
          x="2" 
          y="2" 
          width={platform.width - 4} 
          height={Math.min(3, platform.height / 6)} 
          fill={colors.topLight}
          opacity="0.6"
        />
        
        {/* Grass tufts for grass platforms */}
        {platform.type === 'grass' && !isGround && (
          <>
            {Array.from({ length: Math.floor(platform.width / 12) }).map((_, i) => (
              <React.Fragment key={i}>
                <rect 
                  x={6 + i * 12} 
                  y="-2" 
                  width="3" 
                  height="4" 
                  fill={colors.accent}
                />
                <rect 
                  x={10 + i * 12} 
                  y="-3" 
                  width="2" 
                  height="5" 
                  fill={colors.top}
                />
              </React.Fragment>
            ))}
          </>
        )}
        
        {/* Main body */}
        <rect 
          x="0" 
          y={Math.min(8, platform.height / 3)} 
          width={platform.width} 
          height={platform.height - Math.min(8, platform.height / 3)} 
          fill={colors.body}
        />
        
        {/* Dirt/stone texture lines */}
        {platform.height > 16 && (
          <>
            {Array.from({ length: Math.floor(platform.height / 10) }).map((_, i) => (
              <rect 
                key={`line-${i}`}
                x={4 + (i % 2) * 8} 
                y={12 + i * 10} 
                width={platform.width * 0.3} 
                height="2" 
                fill={colors.bodyDark}
                opacity="0.5"
              />
            ))}
          </>
        )}
        
        {/* Left edge shadow */}
        <rect 
          x="0" 
          y="0" 
          width="3" 
          height={platform.height} 
          fill={colors.bodyDark}
          opacity="0.3"
        />
        
        {/* Bottom edge highlight */}
        <rect 
          x="0" 
          y={platform.height - 3} 
          width={platform.width} 
          height="3" 
          fill={colors.bodyDark}
        />
        
        {/* Crystal shimmer effect */}
        {platform.type === 'crystal' && (
          <>
            <rect x={platform.width * 0.2} y="4" width="4" height="4" fill="#fff" opacity="0.6" />
            <rect x={platform.width * 0.6} y="6" width="3" height="3" fill="#fff" opacity="0.4" />
            <rect x={platform.width * 0.8} y="3" width="2" height="2" fill="#fff" opacity="0.5" />
          </>
        )}
        
        {/* Lava glow effect */}
        {platform.type === 'lava' && (
          <rect 
            x="0" 
            y="0" 
            width={platform.width} 
            height={platform.height} 
            fill="url(#lavaGlow)"
            opacity="0.3"
          />
        )}
        
        <defs>
          <linearGradient id="lavaGlow" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fbbf24" />
            <stop offset="100%" stopColor="transparent" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
});

Platform.displayName = 'Platform';
