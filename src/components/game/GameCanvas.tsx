import React, { useState, useCallback, useEffect, useRef } from 'react';
import { useGameLoop } from '@/hooks/useGameLoop';
import { useGameInput } from '@/hooks/useGameInput';
import { useProceduralLevel } from '@/hooks/useProceduralLevel';
import { getWorldByLevelId } from '@/data/levels';
import { PixelPlayer } from './PixelPlayer';
import { PixelDog } from './PixelDog';
import { PixelEnemy } from './PixelEnemy';
import { BossEnemy } from './BossEnemy';
import { Platform } from './Platform';
import { Coin } from './Coin';
import { EnemyProjectile } from './EnemyProjectile';
import { GameHUD } from './GameHUD';
import { 
  PlayerCharacter, 
  DogCompanion, 
  Enemy, 
  Coin as CoinType,
  Position,
  Projectile,
} from '@/types/game';

interface GameCanvasProps {
  levelId: number;
  onComplete: (score: number, coins: number) => void;
  onExit: () => void;
  onNextLevel?: () => void;
}

const GRAVITY = 1800;
const PLAYER_SPEED = 280;
const JUMP_FORCE = 580;
const GROUND_Y = 472;
const CANVAS_WIDTH = 1200;
const CANVAS_HEIGHT = 600;

interface EnemyProjectileData {
  id: string;
  position: Position;
  velocity: { x: number; y: number };
  damage: number;
  type: string;
  isFacingRight: boolean;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({
  levelId,
  onComplete,
  onExit,
  onNextLevel,
}) => {
  const world = getWorldByLevelId(levelId)?.id || 1;
  const difficulty = Math.min(5, Math.ceil(((levelId - 1) % 10) / 2) + 1) as 1 | 2 | 3 | 4 | 5;
  const isBossLevel = levelId % 10 === 0;

  const [isPaused, setIsPaused] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [victory, setVictory] = useState(false);
  const [score, setScore] = useState(0);
  const [coinsCollected, setCoinsCollected] = useState(0);
  const [lives, setLives] = useState(3);
  const [distanceTraveled, setDistanceTraveled] = useState(0);
  const [bossPhase, setBossPhase] = useState(1);

  const cameraX = useRef(0);
  const targetDistance = isBossLevel ? 2000 : 3000 + difficulty * 500;

  const { initializeLevel, updateChunks, getAllElements } = useProceduralLevel(world, difficulty, isBossLevel);

  const playerRef = useRef<PlayerCharacter>({
    position: { x: 100, y: GROUND_Y },
    velocity: { x: 0, y: 0 },
    width: 52,
    height: 64,
    isGrounded: true,
    isFacingRight: true,
    isAttacking: false,
    isShooting: false,
    isJumping: false,
    isWalking: false,
    health: 100,
    maxHealth: 100,
    canDoubleJump: true,
    hasDoubleJumped: false,
    attackCooldown: 0,
    shootCooldown: 0,
    ammo: 10,
    maxAmmo: 10,
    combo: {
      currentCombo: [],
      comboCount: 0,
      comboTimer: 0,
      lastAttackTime: 0,
      specialReady: false,
      specialMeter: 0,
      maxSpecialMeter: 100,
      damageMultiplier: 1.0,
    },
    isPerformingSpecial: false,
    currentAttack: null,
    attackPower: 10,
    defense: 5,
  });

  const dogRef = useRef<DogCompanion>({
    position: { x: 140, y: GROUND_Y + 24 },
    velocity: { x: 0, y: 0 },
    width: 44,
    height: 32,
    isGrounded: true,
    isFacingRight: true,
    isAttacking: false,
    isShooting: false,
    isJumping: false,
    isWalking: false,
    health: 50,
    maxHealth: 50,
    state: 'following',
    targetPosition: null,
    aiMode: 'collector',
    learningProgress: 0,
  });

  const enemiesRef = useRef<Enemy[]>([]);
  const coinsRef = useRef<CoinType[]>([]);
  const projectilesRef = useRef<EnemyProjectileData[]>([]);
  const scoreRef = useRef(0);
  const coinsCollectedRef = useRef(0);
  const enemyAttackTimers = useRef<Map<string, number>>(new Map());
  
  const [, forceUpdate] = useState(0);
  const { input } = useGameInput();
  const inputRef = useRef(input);
  inputRef.current = input;

  // Initialize procedural level
  useEffect(() => {
    initializeLevel();
    const elements = getAllElements();
    enemiesRef.current = elements.enemies;
    coinsRef.current = elements.coins;
    projectilesRef.current = [];
    scoreRef.current = 0;
    coinsCollectedRef.current = 0;
    cameraX.current = 0;
    setScore(0);
    setCoinsCollected(0);
    setDistanceTraveled(0);
    setBossPhase(1);
  }, [levelId, initializeLevel, getAllElements]);

  const checkCollision = (
    pos1: Position, w1: number, h1: number,
    pos2: Position, w2: number, h2: number
  ) => {
    return (
      pos1.x < pos2.x + w2 &&
      pos1.x + w1 > pos2.x &&
      pos1.y < pos2.y + h2 &&
      pos1.y + h1 > pos2.y
    );
  };

  const getEnemyProjectileType = (enemyType: string): string => {
    const types: Record<string, string> = {
      slime: 'acid',
      skeleton: 'bone',
      goblin: 'arrow',
      spider: 'web',
      scorpion: 'venom',
      mummy: 'curse',
      ghost: 'soul',
      demon: 'fireball',
      boss: 'mega',
    };
    return types[enemyType] || 'acid';
  };

  const gameLoop = useCallback((deltaTime: number) => {
    if (isPaused || gameOver || victory) return;

    const input = inputRef.current;
    const player = playerRef.current;
    const dog = dogRef.current;

    // Update chunks based on camera
    updateChunks(cameraX.current);
    const { platforms, enemies: chunkEnemies, coins: chunkCoins } = getAllElements();
    
    // Merge new enemies/coins
    chunkEnemies.forEach(e => {
      if (!enemiesRef.current.find(existing => existing.id === e.id)) {
        enemiesRef.current.push(e);
      }
    });
    chunkCoins.forEach(c => {
      if (!coinsRef.current.find(existing => existing.id === c.id)) {
        coinsRef.current.push(c);
      }
    });

    // === PLAYER PHYSICS ===
    let newVelX = 0;
    let newVelY = player.velocity.y + GRAVITY * deltaTime;
    newVelY = Math.min(newVelY, 800);

    if (input.left) {
      newVelX = -PLAYER_SPEED;
      player.isFacingRight = false;
      player.isWalking = true;
    } else if (input.right) {
      newVelX = PLAYER_SPEED;
      player.isFacingRight = true;
      player.isWalking = true;
    } else {
      player.isWalking = false;
    }

    if (input.jump) {
      if (player.isGrounded && !player.isJumping) {
        newVelY = -JUMP_FORCE;
        player.isJumping = true;
        player.isGrounded = false;
      } else if (player.canDoubleJump && !player.hasDoubleJumped && !player.isGrounded) {
        newVelY = -JUMP_FORCE * 0.85;
        player.hasDoubleJumped = true;
      }
    }

    let newX = player.position.x + newVelX * deltaTime;
    let newY = player.position.y + newVelY * deltaTime;

    // Keep player from going backward
    newX = Math.max(cameraX.current + 50, newX);
    
    // Platform collision
    let isGrounded = false;
    for (const platform of platforms) {
      const onPlatform = 
        newX + player.width > platform.x &&
        newX < platform.x + platform.width &&
        newY + player.height >= platform.y &&
        newY + player.height <= platform.y + 24 &&
        newVelY >= 0;

      if (onPlatform) {
        newY = platform.y - player.height;
        isGrounded = true;
        break;
      }
    }

    // Fall death
    if (newY > CANVAS_HEIGHT + 100) {
      setLives(l => {
        if (l <= 1) {
          setGameOver(true);
        } else {
          player.position = { x: cameraX.current + 100, y: 200 };
          player.velocity = { x: 0, y: 0 };
          player.health = Math.max(50, player.health);
        }
        return l - 1;
      });
      return;
    }

    if (isGrounded) {
      newVelY = 0;
      player.isJumping = false;
      player.hasDoubleJumped = false;
    }

    player.position = { x: newX, y: newY };
    player.velocity = { x: newVelX, y: newVelY };
    player.isGrounded = isGrounded;

    // Update camera to follow player
    const targetCameraX = player.position.x - 200;
    cameraX.current = Math.max(cameraX.current, targetCameraX);
    setDistanceTraveled(Math.floor(cameraX.current));

    // Attack
    player.attackCooldown = Math.max(0, player.attackCooldown - deltaTime);
    if (input.attack && player.attackCooldown <= 0) {
      player.isAttacking = true;
      player.attackCooldown = 0.3;
    } else if (player.attackCooldown < 0.15) {
      player.isAttacking = false;
    }

    // === DOG AI ===
    const targetX = player.position.x + (player.isFacingRight ? -60 : 60);
    const distToPlayer = Math.abs(dog.position.x - targetX);
    
    let dogVelX = 0;
    dog.state = 'idle';
    
    if (distToPlayer > 50) {
      dogVelX = (targetX - dog.position.x) > 0 ? PLAYER_SPEED * 0.8 : -PLAYER_SPEED * 0.8;
      dog.state = 'following';
    }

    const nearestCoin = coinsRef.current.find(c => 
      !c.isCollected && 
      Math.abs(c.position.x - dog.position.x) < 150 &&
      Math.abs(c.position.y - dog.position.y) < 100
    );
    
    if (nearestCoin) {
      dog.state = 'collecting';
      dogVelX = (nearestCoin.position.x - dog.position.x) > 0 ? PLAYER_SPEED : -PLAYER_SPEED;
    }

    dog.position.x = Math.max(cameraX.current, dog.position.x + dogVelX * deltaTime);
    dog.isFacingRight = dogVelX >= 0;
    dog.isWalking = Math.abs(dogVelX) > 10;

    // Dog gravity and platform collision
    dog.velocity.y += GRAVITY * deltaTime;
    dog.velocity.y = Math.min(dog.velocity.y, 600);
    dog.position.y += dog.velocity.y * deltaTime;
    
    for (const platform of platforms) {
      if (
        dog.position.x + dog.width > platform.x &&
        dog.position.x < platform.x + platform.width &&
        dog.position.y + dog.height >= platform.y &&
        dog.position.y + dog.height <= platform.y + 24 &&
        dog.velocity.y >= 0
      ) {
        dog.position.y = platform.y - dog.height;
        dog.velocity.y = 0;
        break;
      }
    }

    // === ENEMY AI WITH COMBAT ===
    enemiesRef.current.forEach(enemy => {
      if (!enemy.isAlive) return;

      // Skip enemies too far from camera
      if (enemy.position.x < cameraX.current - 200 || enemy.position.x > cameraX.current + CANVAS_WIDTH + 200) {
        return;
      }

      const distToPlayer = Math.hypot(
        player.position.x - enemy.position.x,
        player.position.y - enemy.position.y
      );

      const isBoss = enemy.type === 'boss';
      
      // Boss phase management
      if (isBoss) {
        const healthPercent = enemy.health / enemy.maxHealth;
        if (healthPercent <= 0.3) setBossPhase(3);
        else if (healthPercent <= 0.6) setBossPhase(2);
        else setBossPhase(1);
      }

      // Enemy movement - chase player when in detection range
      if (distToPlayer < enemy.detectionRange) {
        const direction = player.position.x > enemy.position.x ? 1 : -1;
        enemy.isFacingRight = direction > 0;
        
        // Move toward player
        const speed = isBoss ? 80 + (3 - bossPhase) * 30 : 60 + difficulty * 15;
        enemy.position.x += direction * speed * deltaTime;
      } else {
        // Patrol
        if (enemy.position.x <= enemy.patrolStart) {
          enemy.isFacingRight = true;
        } else if (enemy.position.x >= enemy.patrolEnd) {
          enemy.isFacingRight = false;
        }
        enemy.position.x += (enemy.isFacingRight ? 1 : -1) * 40 * deltaTime;
      }

      // Enemy attacks - fire projectiles when in range
      if (distToPlayer < enemy.attackRange * 2) {
        const lastAttack = enemyAttackTimers.current.get(enemy.id) || 0;
        const attackCooldown = isBoss ? 1.5 - bossPhase * 0.3 : 2 - difficulty * 0.2;
        
        if (Date.now() - lastAttack > attackCooldown * 1000) {
          enemy.isAttacking = true;
          enemyAttackTimers.current.set(enemy.id, Date.now());
          
          // Fire projectile
          const projSpeed = isBoss ? 350 + bossPhase * 50 : 200 + difficulty * 30;
          const direction = player.position.x > enemy.position.x ? 1 : -1;
          
          projectilesRef.current.push({
            id: `proj-${Date.now()}-${Math.random()}`,
            position: { 
              x: enemy.position.x + (direction > 0 ? enemy.width : 0), 
              y: enemy.position.y + enemy.height / 2 
            },
            velocity: { x: direction * projSpeed, y: 0 },
            damage: enemy.damage,
            type: getEnemyProjectileType(enemy.type),
            isFacingRight: direction > 0,
          });

          // Boss fires multiple projectiles
          if (isBoss && bossPhase >= 2) {
            projectilesRef.current.push({
              id: `proj-${Date.now()}-${Math.random()}-2`,
              position: { 
                x: enemy.position.x + enemy.width / 2, 
                y: enemy.position.y 
              },
              velocity: { x: direction * projSpeed * 0.7, y: -150 },
              damage: enemy.damage * 0.8,
              type: 'mega',
              isFacingRight: direction > 0,
            });
          }
          if (isBoss && bossPhase === 3) {
            projectilesRef.current.push({
              id: `proj-${Date.now()}-${Math.random()}-3`,
              position: { 
                x: enemy.position.x + enemy.width / 2, 
                y: enemy.position.y + enemy.height 
              },
              velocity: { x: direction * projSpeed * 0.7, y: 150 },
              damage: enemy.damage * 0.8,
              type: 'mega',
              isFacingRight: direction > 0,
            });
          }
        } else if (Date.now() - lastAttack > 300) {
          enemy.isAttacking = false;
        }
      }

      // Player attack hits enemy
      if (player.isAttacking && player.attackCooldown > 0.2) {
        const attackX = player.isFacingRight 
          ? player.position.x + player.width
          : player.position.x - 50;

        if (checkCollision(
          { x: attackX, y: player.position.y },
          50,
          player.height,
          enemy.position,
          enemy.width,
          enemy.height
        )) {
          const damage = isBoss ? 15 : 35;
          enemy.health -= damage;
          if (enemy.health <= 0) {
            enemy.isAlive = false;
            scoreRef.current += isBoss ? 5000 : 250 + difficulty * 50;
            setScore(scoreRef.current);
          }
        }
      }

      // Melee contact damage
      if (checkCollision(
        player.position,
        player.width,
        player.height,
        enemy.position,
        enemy.width,
        enemy.height
      )) {
        player.health -= (enemy.damage * 0.5) * deltaTime;
        if (player.health <= 0) {
          setLives(l => {
            if (l <= 1) {
              setGameOver(true);
            } else {
              player.position.x = cameraX.current + 100;
              player.health = 100;
            }
            return l - 1;
          });
        }
      }
    });

    // === UPDATE PROJECTILES ===
    projectilesRef.current = projectilesRef.current.filter(proj => {
      proj.position.x += proj.velocity.x * deltaTime;
      proj.position.y += proj.velocity.y * deltaTime;

      // Remove if off screen
      if (proj.position.x < cameraX.current - 100 || 
          proj.position.x > cameraX.current + CANVAS_WIDTH + 100 ||
          proj.position.y < -100 || proj.position.y > CANVAS_HEIGHT + 100) {
        return false;
      }

      // Check collision with player
      if (checkCollision(
        player.position, player.width, player.height,
        proj.position, 24, 24
      )) {
        player.health -= proj.damage;
        if (player.health <= 0) {
          setLives(l => {
            if (l <= 1) {
              setGameOver(true);
            } else {
              player.health = 100;
            }
            return l - 1;
          });
        }
        return false;
      }

      return true;
    });

    // === COINS ===
    coinsRef.current.forEach(coin => {
      if (coin.isCollected) return;

      const playerCollides = checkCollision(
        player.position, player.width, player.height,
        coin.position, 24, 24
      );

      const dogCollides = checkCollision(
        dog.position, dog.width, dog.height,
        coin.position, 24, 24
      );

      if (playerCollides || dogCollides) {
        coin.isCollected = true;
        scoreRef.current += coin.value * 10;
        coinsCollectedRef.current += 1;
        setScore(scoreRef.current);
        setCoinsCollected(coinsCollectedRef.current);
      }
    });

    // === VICTORY CHECK ===
    const allBossesDead = !enemiesRef.current.some(e => e.type === 'boss' && e.isAlive);
    if (isBossLevel && allBossesDead) {
      setVictory(true);
      onComplete(scoreRef.current, coinsCollectedRef.current);
    } else if (!isBossLevel && cameraX.current >= targetDistance) {
      setVictory(true);
      onComplete(scoreRef.current, coinsCollectedRef.current);
    }

    forceUpdate(n => n + 1);
  }, [isPaused, gameOver, victory, updateChunks, getAllElements, isBossLevel, bossPhase, difficulty, onComplete, targetDistance]);

  useGameLoop(gameLoop, !isPaused && !gameOver && !victory);

  const getWorldBackground = () => {
    switch (world) {
      case 1: return 'world-1-bg';
      case 2: return 'world-2-bg';
      case 3: return 'world-3-bg';
      default: return 'world-1-bg';
    }
  };

  const player = playerRef.current;
  const dog = dogRef.current;
  const { platforms } = getAllElements();

  // Filter visible elements
  const visiblePlatforms = platforms.filter(
    p => p.x + p.width > cameraX.current - 100 && p.x < cameraX.current + CANVAS_WIDTH + 100
  );
  const visibleEnemies = enemiesRef.current.filter(
    e => e.isAlive && e.position.x + e.width > cameraX.current - 100 && e.position.x < cameraX.current + CANVAS_WIDTH + 100
  );
  const visibleCoins = coinsRef.current.filter(
    c => !c.isCollected && c.position.x > cameraX.current - 50 && c.position.x < cameraX.current + CANVAS_WIDTH + 50
  );
  const visibleProjectiles = projectilesRef.current.filter(
    p => p.position.x > cameraX.current - 50 && p.position.x < cameraX.current + CANVAS_WIDTH + 50
  );

  return (
    <div 
      className={`relative w-full h-full overflow-hidden ${getWorldBackground()}`}
      style={{ minHeight: '600px', imageRendering: 'pixelated' }}
    >
      {/* Scrolling game world */}
      <div 
        className="absolute inset-0"
        style={{ 
          transform: `translateX(${-cameraX.current}px)`,
          transition: 'transform 0.05s linear',
        }}
      >
        {/* Platforms */}
        {visiblePlatforms.map((platform, i) => (
          <Platform key={`${platform.x}-${platform.y}-${i}`} platform={platform} />
        ))}

        {/* Coins */}
        {visibleCoins.map(coin => (
          <Coin
            key={coin.id}
            x={coin.position.x}
            y={coin.position.y}
            value={coin.value}
            isCollected={coin.isCollected}
          />
        ))}

        {/* Enemy Projectiles */}
        {visibleProjectiles.map(proj => (
          <EnemyProjectile
            key={proj.id}
            x={proj.position.x}
            y={proj.position.y}
            type={proj.type}
            isFacingRight={proj.isFacingRight}
          />
        ))}

        {/* Enemies */}
        {visibleEnemies.map(enemy => (
          enemy.type === 'boss' ? (
            <BossEnemy
              key={enemy.id}
              x={enemy.position.x}
              y={enemy.position.y}
              health={enemy.health}
              maxHealth={enemy.maxHealth}
              isFacingRight={enemy.isFacingRight}
              isAttacking={enemy.isAttacking}
              phase={bossPhase}
            />
          ) : (
            <PixelEnemy
              key={enemy.id}
              x={enemy.position.x}
              y={enemy.position.y}
              type={enemy.type}
              isFacingRight={enemy.isFacingRight}
              health={enemy.health}
              maxHealth={enemy.maxHealth}
              isAttacking={enemy.isAttacking}
            />
          )
        ))}

        {/* Dog companion */}
        <PixelDog
          x={dog.position.x}
          y={dog.position.y}
          isFacingRight={dog.isFacingRight}
          state={dog.state}
        />

        {/* Player */}
        <PixelPlayer
          x={player.position.x}
          y={player.position.y}
          isFacingRight={player.isFacingRight}
          isWalking={player.isWalking}
          isJumping={!player.isGrounded}
          isAttacking={player.isAttacking}
          isShooting={player.isShooting}
          health={player.health}
          maxHealth={player.maxHealth}
        />
      </div>

      {/* Scanlines overlay */}
      <div className="absolute inset-0 scanlines pointer-events-none z-40" />

      {/* Game HUD */}
      <GameHUD
        score={score}
        coins={coinsCollected}
        health={player.health}
        maxHealth={player.maxHealth}
        lives={lives}
        level={levelId}
        world={world}
        ammo={player.ammo}
        maxAmmo={player.maxAmmo}
        onPause={() => setIsPaused(true)}
      />

      {/* Progress indicator */}
      <div className="absolute bottom-4 left-4 pixel-panel px-3 py-2">
        <span className="text-xs font-retro text-muted-foreground">
          {isBossLevel ? 'BOSS BATTLE' : `Distance: ${distanceTraveled}/${targetDistance}m`}
        </span>
        {!isBossLevel && (
          <div className="w-32 h-2 bg-background/50 mt-1 rounded overflow-hidden">
            <div 
              className="h-full bg-primary transition-all"
              style={{ width: `${Math.min(100, (distanceTraveled / targetDistance) * 100)}%` }}
            />
          </div>
        )}
      </div>

      {/* Controls hint */}
      <div className="absolute bottom-4 right-4 pixel-panel px-3 py-2 text-xs font-retro text-muted-foreground">
        <div>WASD/Arrows: Move</div>
        <div>Space: Jump | J/Z: Attack</div>
      </div>

      {/* Pause menu */}
      {isPaused && (
        <div className="absolute inset-0 bg-background/80 flex items-center justify-center z-50">
          <div className="pixel-panel p-8 text-center animate-pixel-fade">
            <h2 className="text-2xl font-pixel text-foreground mb-6">PAUSED</h2>
            <div className="flex flex-col gap-4">
              <button onClick={() => setIsPaused(false)} className="pixel-button">
                RESUME
              </button>
              <button onClick={onExit} className="pixel-button-danger">
                EXIT
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Game Over */}
      {gameOver && (
        <div className="absolute inset-0 bg-black/95 flex items-center justify-center z-50">
          <div className="text-center animate-pixel-fade">
            <div className="relative pixel-panel p-10 border-8 border-destructive">
              <div className="absolute -top-3 -left-3 w-6 h-6 bg-destructive" />
              <div className="absolute -top-3 -right-3 w-6 h-6 bg-destructive" />
              <div className="absolute -bottom-3 -left-3 w-6 h-6 bg-destructive" />
              <div className="absolute -bottom-3 -right-3 w-6 h-6 bg-destructive" />
              
              <div className="mb-6 flex justify-center">
                <svg width="64" height="64" viewBox="0 0 64 64" className="animate-bounce-small">
                  <ellipse cx="32" cy="32" rx="28" ry="30" fill="#e5e5e5"/>
                  <ellipse cx="20" cy="28" rx="8" ry="10" fill="#1a1a1a"/>
                  <ellipse cx="44" cy="28" rx="8" ry="10" fill="#1a1a1a"/>
                  <polygon points="32,36 28,48 36,48" fill="#1a1a1a"/>
                  <rect x="18" y="50" width="28" height="6" fill="#1a1a1a"/>
                </svg>
              </div>
              
              <h2 className="text-4xl font-pixel text-destructive mb-2 animate-pulse" style={{ textShadow: '4px 4px 0 #000' }}>
                GAME OVER
              </h2>
              <div className="text-lg font-pixel text-muted-foreground mb-8">
                Distance: {distanceTraveled}m
              </div>
              
              <div className="pixel-panel p-4 mb-8 inline-block">
                <div className="text-2xl font-pixel text-secondary mb-2">SCORE</div>
                <div className="text-4xl font-pixel text-foreground">{score.toLocaleString()}</div>
              </div>
              
              <div className="flex flex-col gap-4">
                <button onClick={() => window.location.reload()} className="pixel-button-secondary text-sm py-4 px-8">
                  TRY AGAIN
                </button>
                <button onClick={onExit} className="pixel-button-danger text-sm py-3 px-8">
                  MAIN MENU
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Victory */}
      {victory && (
        <div className="absolute inset-0 bg-black/90 flex items-center justify-center z-50">
          <div className="text-center animate-pixel-fade max-w-lg">
            <div className="relative pixel-panel p-10 border-8 border-primary">
              <div className="absolute -top-4 -left-4 text-3xl animate-bounce-small">⭐</div>
              <div className="absolute -top-4 -right-4 text-3xl animate-bounce-small" style={{ animationDelay: '100ms' }}>⭐</div>
              <div className="absolute -bottom-4 -left-4 text-3xl animate-bounce-small" style={{ animationDelay: '200ms' }}>⭐</div>
              <div className="absolute -bottom-4 -right-4 text-3xl animate-bounce-small" style={{ animationDelay: '300ms' }}>⭐</div>
              
              <div className="mb-4 flex justify-center">
                <svg width="80" height="80" viewBox="0 0 80 80" className="animate-float">
                  <rect x="20" y="8" width="40" height="8" fill="#fbbf24"/>
                  <rect x="16" y="16" width="48" height="32" fill="#fbbf24" rx="4"/>
                  <rect x="20" y="20" width="40" height="24" fill="#f59e0b"/>
                  <rect x="28" y="48" width="24" height="8" fill="#d97706"/>
                  <rect x="24" y="56" width="32" height="6" fill="#b45309"/>
                  <rect x="20" y="62" width="40" height="8" fill="#92400e"/>
                  <polygon points="40,24 44,34 54,34 46,40 50,52 40,44 30,52 34,40 26,34 36,34" fill="#fff"/>
                </svg>
              </div>
              
              <h2 className="text-3xl font-pixel text-primary mb-2" style={{ textShadow: '4px 4px 0 #000' }}>
                {isBossLevel ? 'BOSS DEFEATED!' : 'LEVEL COMPLETE!'}
              </h2>
              <div className="text-xl font-pixel text-secondary mb-6">Level {levelId}</div>
              
              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="pixel-panel p-4">
                  <div className="text-sm font-pixel text-muted-foreground mb-1">SCORE</div>
                  <div className="text-2xl font-pixel text-foreground">{score.toLocaleString()}</div>
                </div>
                <div className="pixel-panel p-4">
                  <div className="text-sm font-pixel text-muted-foreground mb-1">COINS</div>
                  <div className="text-2xl font-pixel text-secondary flex items-center justify-center gap-2">
                    <span className="text-3xl">🪙</span> {coinsCollected}
                  </div>
                </div>
              </div>
              
              <div className="mb-8 flex justify-center gap-2">
                {[1, 2, 3].map((star) => (
                  <span 
                    key={star} 
                    className={`text-4xl ${score >= star * 500 ? 'text-secondary animate-bounce-small' : 'text-muted'}`}
                    style={{ animationDelay: `${star * 100}ms` }}
                  >
                    ★
                  </span>
                ))}
              </div>
              
              <div className="flex flex-col gap-4">
                {onNextLevel && levelId < 30 && (
                  <button onClick={onNextLevel} className="pixel-button text-sm py-4 px-8 flex items-center justify-center gap-3">
                    NEXT LEVEL →
                  </button>
                )}
                <button onClick={() => window.location.reload()} className="pixel-button-secondary text-xs py-3 px-6">
                  REPLAY
                </button>
                <button onClick={onExit} className="pixel-button-danger text-xs py-3 px-6">
                  MAIN MENU
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
