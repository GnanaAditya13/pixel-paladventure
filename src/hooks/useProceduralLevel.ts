import { useCallback, useRef } from 'react';
import { Platform, Enemy, Coin as CoinType, EnemyType, Position } from '@/types/game';

interface ProceduralChunk {
  platforms: Platform[];
  enemies: Enemy[];
  coins: CoinType[];
  startX: number;
  endX: number;
}

const CHUNK_WIDTH = 800;
const GROUND_Y = 520;

const ENEMY_CONFIGS: Record<EnemyType, { health: number; damage: number; speed: number; attackSpeed: number; projectileType?: string }> = {
  slime: { health: 60, damage: 15, speed: 80, attackSpeed: 1.5, projectileType: 'acid' },
  skeleton: { health: 80, damage: 20, speed: 100, attackSpeed: 1.2, projectileType: 'bone' },
  goblin: { health: 70, damage: 18, speed: 120, attackSpeed: 1.0, projectileType: 'arrow' },
  bat: { health: 40, damage: 12, speed: 150, attackSpeed: 0.8 },
  spider: { health: 55, damage: 22, speed: 90, attackSpeed: 1.3, projectileType: 'web' },
  scorpion: { health: 90, damage: 25, speed: 70, attackSpeed: 1.8, projectileType: 'venom' },
  mummy: { health: 100, damage: 20, speed: 60, attackSpeed: 2.0, projectileType: 'curse' },
  ghost: { health: 50, damage: 18, speed: 130, attackSpeed: 0.9, projectileType: 'soul' },
  demon: { health: 120, damage: 30, speed: 110, attackSpeed: 1.1, projectileType: 'fireball' },
  boss: { health: 500, damage: 40, speed: 60, attackSpeed: 2.5, projectileType: 'mega' },
};

const WORLD_ENEMIES: Record<number, EnemyType[]> = {
  1: ['slime', 'goblin', 'skeleton', 'bat', 'spider'],
  2: ['scorpion', 'mummy', 'ghost', 'skeleton'],
  3: ['demon', 'ghost', 'spider', 'mummy'],
};

const WORLD_PLATFORMS: Record<number, Platform['type'][]> = {
  1: ['grass', 'dirt', 'stone'],
  2: ['desert', 'stone', 'dirt'],
  3: ['crystal', 'lava', 'stone'],
};

export const useProceduralLevel = (world: number, difficulty: number, isBossLevel: boolean) => {
  const chunksRef = useRef<ProceduralChunk[]>([]);
  const nextChunkX = useRef(0);
  const chunkIdCounter = useRef(0);

  const generatePlatformPattern = useCallback((startX: number, seed: number): Platform[] => {
    const platforms: Platform[] = [];
    const random = (min: number, max: number) => {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      return min + (seed % (max - min + 1));
    };

    const platformTypes = WORLD_PLATFORMS[world] || WORLD_PLATFORMS[1];
    
    // Always add ground with gaps
    const groundSegments = random(2, 4);
    let gx = startX;
    for (let i = 0; i < groundSegments; i++) {
      const segWidth = random(150, 350);
      const gapWidth = random(60, 150);
      platforms.push({
        x: gx,
        y: GROUND_Y,
        width: segWidth,
        height: 80,
        type: platformTypes[0],
      });
      gx += segWidth + gapWidth;
    }

    // Generate random floating platforms at different heights
    const numPlatforms = random(4 + difficulty, 7 + difficulty);
    const usedPositions: { x: number; y: number }[] = [];

    for (let i = 0; i < numPlatforms; i++) {
      let attempts = 0;
      let validPosition = false;
      let px = 0, py = 0;

      while (!validPosition && attempts < 20) {
        px = startX + random(50, CHUNK_WIDTH - 150);
        // Random heights - some low, some mid, some high
        const heightTier = random(0, 2);
        if (heightTier === 0) py = random(400, 470); // Low
        else if (heightTier === 1) py = random(280, 380); // Mid
        else py = random(150, 260); // High

        // Check not overlapping
        validPosition = !usedPositions.some(
          pos => Math.abs(pos.x - px) < 120 && Math.abs(pos.y - py) < 60
        );
        attempts++;
      }

      if (validPosition) {
        usedPositions.push({ x: px, y: py });
        const isMoving = difficulty > 2 && random(0, 100) < 25;
        const width = random(80, 160 - difficulty * 10);
        
        platforms.push({
          x: px,
          y: py,
          width: Math.max(60, width),
          height: 24,
          type: platformTypes[random(0, platformTypes.length - 1)],
          isMoving,
          moveRange: isMoving ? random(40, 100) : undefined,
          moveSpeed: isMoving ? random(30, 60) : undefined,
        });
      }
    }

    // Add stepping stones for reachability
    platforms.sort((a, b) => a.y - b.y);
    for (let i = 1; i < platforms.length; i++) {
      const current = platforms[i];
      const higher = platforms.find(p => p.y < current.y - 100 && Math.abs(p.x - current.x) < 200);
      if (higher && current.y - higher.y > 100) {
        // Add intermediate platform
        platforms.push({
          x: (current.x + higher.x) / 2 + random(-50, 50),
          y: (current.y + higher.y) / 2,
          width: random(60, 90),
          height: 20,
          type: platformTypes[random(0, platformTypes.length - 1)],
        });
      }
    }

    return platforms;
  }, [world, difficulty]);

  const generateEnemies = useCallback((platforms: Platform[], startX: number, seed: number): Enemy[] => {
    const enemies: Enemy[] = [];
    const random = (min: number, max: number) => {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      return min + (seed % (max - min + 1));
    };

    const enemyTypes = WORLD_ENEMIES[world] || WORLD_ENEMIES[1];
    
    if (isBossLevel) {
      // Spawn a massive boss
      const config = ENEMY_CONFIGS.boss;
      enemies.push({
        id: `boss-${chunkIdCounter.current}`,
        type: 'boss',
        position: { x: startX + CHUNK_WIDTH / 2, y: GROUND_Y - 160 },
        velocity: { x: 0, y: 0 },
        width: 160,
        height: 180,
        health: config.health + difficulty * 100,
        maxHealth: config.health + difficulty * 100,
        damage: config.damage + difficulty * 5,
        isAlive: true,
        isFacingRight: false,
        isAttacking: false,
        patrolStart: startX + 100,
        patrolEnd: startX + CHUNK_WIDTH - 100,
        detectionRange: 400,
        attackRange: 150,
        isStunned: false,
        stunTimer: 0,
      });
    } else {
      // Spawn regular enemies on platforms
      const groundPlatforms = platforms.filter(p => p.y >= 400);
      const numEnemies = random(2 + difficulty, 4 + difficulty * 2);

      for (let i = 0; i < numEnemies; i++) {
        const platform = groundPlatforms[random(0, groundPlatforms.length - 1)];
        if (!platform) continue;

        const type = enemyTypes[random(0, enemyTypes.length - 1)];
        const config = ENEMY_CONFIGS[type];
        const healthMultiplier = 1 + (difficulty - 1) * 0.3 + (world - 1) * 0.5;
        const damageMultiplier = 1 + (difficulty - 1) * 0.2 + (world - 1) * 0.3;

        enemies.push({
          id: `enemy-${chunkIdCounter.current}-${i}`,
          type,
          position: { 
            x: platform.x + random(20, Math.max(40, platform.width - 60)), 
            y: platform.y - (type === 'bat' ? 100 : 56) 
          },
          velocity: { x: 0, y: 0 },
          width: 48,
          height: 56,
          health: Math.floor(config.health * healthMultiplier),
          maxHealth: Math.floor(config.health * healthMultiplier),
          damage: Math.floor(config.damage * damageMultiplier),
          isAlive: true,
          isFacingRight: random(0, 1) === 1,
          isAttacking: false,
          patrolStart: platform.x,
          patrolEnd: platform.x + platform.width - 48,
          detectionRange: 180 + difficulty * 20,
          attackRange: 80 + difficulty * 10,
          isStunned: false,
          stunTimer: 0,
        });
      }
    }

    return enemies;
  }, [world, difficulty, isBossLevel]);

  const generateCoins = useCallback((platforms: Platform[], startX: number, seed: number): CoinType[] => {
    const coins: CoinType[] = [];
    const random = (min: number, max: number) => {
      seed = (seed * 1103515245 + 12345) & 0x7fffffff;
      return min + (seed % (max - min + 1));
    };

    const floatingPlatforms = platforms.filter(p => p.y < GROUND_Y);
    
    floatingPlatforms.forEach((platform, pIdx) => {
      const numCoins = random(1, 3);
      for (let i = 0; i < numCoins; i++) {
        coins.push({
          id: `coin-${chunkIdCounter.current}-${pIdx}-${i}`,
          position: {
            x: platform.x + random(10, platform.width - 30),
            y: platform.y - random(30, 50),
          },
          value: 10 + world * 5,
          isCollected: false,
        });
      }
    });

    // Bonus coins in the air
    const bonusCoins = random(2, 4);
    for (let i = 0; i < bonusCoins; i++) {
      coins.push({
        id: `bonus-${chunkIdCounter.current}-${i}`,
        position: {
          x: startX + random(100, CHUNK_WIDTH - 100),
          y: random(100, 300),
        },
        value: 25 + world * 10,
        isCollected: false,
      });
    }

    return coins;
  }, [world]);

  const generateChunk = useCallback((startX: number): ProceduralChunk => {
    const seed = Date.now() + chunkIdCounter.current * 12345;
    chunkIdCounter.current++;

    const platforms = generatePlatformPattern(startX, seed);
    const enemies = generateEnemies(platforms, startX, seed + 1000);
    const coins = generateCoins(platforms, startX, seed + 2000);

    return {
      platforms,
      enemies,
      coins,
      startX,
      endX: startX + CHUNK_WIDTH,
    };
  }, [generatePlatformPattern, generateEnemies, generateCoins]);

  const initializeLevel = useCallback(() => {
    chunksRef.current = [];
    nextChunkX.current = 0;
    chunkIdCounter.current = 0;

    // Generate initial chunks
    for (let i = 0; i < 3; i++) {
      const chunk = generateChunk(nextChunkX.current);
      chunksRef.current.push(chunk);
      nextChunkX.current += CHUNK_WIDTH;
    }

    return chunksRef.current;
  }, [generateChunk]);

  const updateChunks = useCallback((cameraX: number) => {
    // Remove chunks too far behind
    chunksRef.current = chunksRef.current.filter(
      chunk => chunk.endX > cameraX - CHUNK_WIDTH
    );

    // Generate new chunks ahead
    while (nextChunkX.current < cameraX + CHUNK_WIDTH * 3) {
      const chunk = generateChunk(nextChunkX.current);
      chunksRef.current.push(chunk);
      nextChunkX.current += CHUNK_WIDTH;
    }

    return chunksRef.current;
  }, [generateChunk]);

  const getAllElements = useCallback(() => {
    const platforms: Platform[] = [];
    const enemies: Enemy[] = [];
    const coins: CoinType[] = [];

    chunksRef.current.forEach(chunk => {
      platforms.push(...chunk.platforms);
      enemies.push(...chunk.enemies);
      coins.push(...chunk.coins);
    });

    return { platforms, enemies, coins };
  }, []);

  return {
    initializeLevel,
    updateChunks,
    getAllElements,
    chunks: chunksRef.current,
  };
};
