import React, { useState, useCallback, useEffect, useRef } from 'react';
import { useGameLoop } from '@/hooks/useGameLoop';
import { useGameInput } from '@/hooks/useGameInput';
import { useComboSystem } from '@/hooks/useComboSystem';
import { getWave } from '@/data/survivalWaves';
import { PixelPlayer } from '../game/PixelPlayer';
import { PixelEnemy } from '../game/PixelEnemy';
import { Platform } from '../game/Platform';
import { Coin } from '../game/Coin';
import { EnemyProjectile } from '../game/EnemyProjectile';
import { GameHUD } from '../game/GameHUD';
import { ComboDisplay } from '../game/ComboDisplay';
import { 
  PlayerCharacter, 
  Enemy, 
  Coin as CoinType,
  Position,
  EnemyType,
  Platform as PlatformType,
} from '@/types/game';


interface SurvivalModeProps {
  onExit: () => void;
  onGameOver: (score: number, wave: number, coins: number) => void;
}

const GRAVITY = 1800;
const PLAYER_SPEED = 280;
const JUMP_FORCE = 580;
const GROUND_Y = 472;
const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 600;

const ARENA_PLATFORMS: PlatformType[] = [
  { x: 0, y: 520, width: 800, height: 80, type: 'stone' },
  { x: 100, y: 400, width: 150, height: 24, type: 'stone' },
  { x: 550, y: 400, width: 150, height: 24, type: 'stone' },
  { x: 300, y: 300, width: 200, height: 24, type: 'stone' },
  { x: 50, y: 220, width: 120, height: 24, type: 'stone' },
  { x: 630, y: 220, width: 120, height: 24, type: 'stone' },
];

interface EnemyProjectileData {
  id: string;
  position: Position;
  velocity: { x: number; y: number };
  damage: number;
  type: string;
  isFacingRight: boolean;
}

export const SurvivalMode: React.FC<SurvivalModeProps> = ({ onExit, onGameOver }) => {
  const [isPaused, setIsPaused] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [waveNumber, setWaveNumber] = useState(1);
  const [waveInProgress, setWaveInProgress] = useState(false);
  const [waveComplete, setWaveComplete] = useState(false);
  const [countdown, setCountdown] = useState(3);
  const [score, setScore] = useState(0);
  const [coinsCollected, setCoinsCollected] = useState(0);
  const [lives, setLives] = useState(3);
  const [enemiesRemaining, setEnemiesRemaining] = useState(0);

  const { comboState, addMove, updateTimer, resetCombo } = useComboSystem();
  
  const playerRef = useRef<PlayerCharacter>({
    position: { x: 400, y: GROUND_Y },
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
    combo: comboState,
    isPerformingSpecial: false,
    currentAttack: null,
    attackPower: 15,
    defense: 5,
  });

  const enemiesRef = useRef<Enemy[]>([]);
  const coinsRef = useRef<CoinType[]>([]);
  const projectilesRef = useRef<EnemyProjectileData[]>([]);
  const spawnTimerRef = useRef<number>(0);
  const enemiesToSpawnRef = useRef<{ type: EnemyType; count: number }[]>([]);

  const [, forceUpdate] = useState(0);
  const { input } = useGameInput();
  const inputRef = useRef(input);
  inputRef.current = input;

  // Start countdown before first wave
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      startWave(1);
    }
  }, [countdown]);

  const startWave = useCallback((wave: number) => {
    const waveData = getWave(wave);
    enemiesToSpawnRef.current = [...waveData.enemies];
    spawnTimerRef.current = 0;
    setWaveNumber(wave);
    setWaveInProgress(true);
    setWaveComplete(false);
    setEnemiesRemaining(waveData.enemies.reduce((acc, e) => acc + e.count, 0));
  }, []);

  const spawnEnemy = useCallback((type: EnemyType) => {
    const side = Math.random() > 0.5 ? 'left' : 'right';
    const spawnX = side === 'left' ? 50 : CANVAS_WIDTH - 50;
    
    const baseStats: Record<EnemyType, { health: number; damage: number }> = {
      slime: { health: 40, damage: 10 },
      skeleton: { health: 60, damage: 15 },
      goblin: { health: 50, damage: 12 },
      bat: { health: 25, damage: 8 },
      spider: { health: 45, damage: 14 },
      scorpion: { health: 70, damage: 18 },
      mummy: { health: 80, damage: 16 },
      ghost: { health: 35, damage: 12 },
      demon: { health: 100, damage: 22 },
      boss: { health: 500, damage: 35 },
    };

    const stats = baseStats[type] || baseStats.slime;
    const scaleFactor = 1 + (waveNumber - 1) * 0.15;

    const enemy: Enemy = {
      id: `enemy-${Date.now()}-${Math.random()}`,
      type,
      position: { x: spawnX, y: type === 'boss' ? 300 : GROUND_Y - 56 },
      velocity: { x: 0, y: 0 },
      width: type === 'boss' ? 120 : 48,
      height: type === 'boss' ? 140 : 56,
      health: Math.floor(stats.health * scaleFactor),
      maxHealth: Math.floor(stats.health * scaleFactor),
      damage: Math.floor(stats.damage * scaleFactor),
      isAlive: true,
      isFacingRight: side === 'left',
      isAttacking: false,
      patrolStart: 0,
      patrolEnd: CANVAS_WIDTH,
      detectionRange: 400,
      attackRange: 100,
      isStunned: false,
      stunTimer: 0,
    };

    enemiesRef.current.push(enemy);
  }, [waveNumber]);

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

  const gameLoop = useCallback((deltaTime: number) => {
    if (isPaused || gameOver || countdown > 0) return;

    const input = inputRef.current;
    const player = playerRef.current;

    // Update combo timer
    updateTimer(deltaTime);

    // === WAVE SPAWNING ===
    if (waveInProgress) {
      spawnTimerRef.current += deltaTime;
      const waveData = getWave(waveNumber);

      if (spawnTimerRef.current >= waveData.spawnInterval / 1000 && enemiesToSpawnRef.current.length > 0) {
        const toSpawn = enemiesToSpawnRef.current[0];
        if (toSpawn.count > 0) {
          spawnEnemy(toSpawn.type);
          toSpawn.count--;
          if (toSpawn.count <= 0) {
            enemiesToSpawnRef.current.shift();
          }
        }
        spawnTimerRef.current = 0;
      }

      // Check wave complete
      const aliveEnemies = enemiesRef.current.filter(e => e.isAlive).length;
      if (enemiesToSpawnRef.current.length === 0 && aliveEnemies === 0) {
        setWaveComplete(true);
        setWaveInProgress(false);
        setScore(prev => prev + getWave(waveNumber).bonusCoins);
        
        // Start next wave after delay
        setTimeout(() => startWave(waveNumber + 1), 3000);
      }
    }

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

    let newX = Math.max(0, Math.min(CANVAS_WIDTH - player.width, player.position.x + newVelX * deltaTime));
    let newY = player.position.y + newVelY * deltaTime;

    // Platform collision
    let isGrounded = false;
    for (const platform of ARENA_PLATFORMS) {
      if (
        newX + player.width > platform.x &&
        newX < platform.x + platform.width &&
        newY + player.height >= platform.y &&
        newY + player.height <= platform.y + 24 &&
        newVelY >= 0
      ) {
        newY = platform.y - player.height;
        isGrounded = true;
        break;
      }
    }

    if (isGrounded) {
      newVelY = 0;
      player.isJumping = false;
      player.hasDoubleJumped = false;
    }

    player.position = { x: newX, y: newY };
    player.velocity = { x: newVelX, y: newVelY };
    player.isGrounded = isGrounded;

    // === ATTACK ===
    player.attackCooldown = Math.max(0, player.attackCooldown - deltaTime);
    
    if (input.attack && player.attackCooldown <= 0) {
      player.isAttacking = true;
      player.attackCooldown = 0.25;
      player.currentAttack = 'light';
      addMove('light');
    } else if (input.heavyAttack && player.attackCooldown <= 0) {
      player.isAttacking = true;
      player.attackCooldown = 0.5;
      player.currentAttack = 'heavy';
      addMove('heavy');
    } else if (player.attackCooldown < 0.1) {
      player.isAttacking = false;
      player.currentAttack = null;
    }

    // === ENEMY AI ===
    enemiesRef.current.forEach(enemy => {
      if (!enemy.isAlive) return;

      // Stunned enemies can't move
      if (enemy.isStunned) {
        enemy.stunTimer -= deltaTime;
        if (enemy.stunTimer <= 0) {
          enemy.isStunned = false;
        }
        return;
      }

      const distToPlayer = Math.hypot(
        player.position.x - enemy.position.x,
        player.position.y - enemy.position.y
      );

      // Move toward player
      const direction = player.position.x > enemy.position.x ? 1 : -1;
      enemy.isFacingRight = direction > 0;
      
      const speed = enemy.type === 'boss' ? 60 : 80;
      enemy.position.x += direction * speed * deltaTime;

      // Keep in bounds
      enemy.position.x = Math.max(0, Math.min(CANVAS_WIDTH - enemy.width, enemy.position.x));

      // Player attack hits enemy
      if (player.isAttacking && player.attackCooldown > 0.15) {
        const attackX = player.isFacingRight 
          ? player.position.x + player.width
          : player.position.x - 60;

        if (checkCollision(
          { x: attackX, y: player.position.y },
          60,
          player.height,
          enemy.position,
          enemy.width,
          enemy.height
        )) {
          const baseDamage = player.currentAttack === 'heavy' ? 25 : 15;
          const comboDamage = baseDamage * comboState.damageMultiplier;
          enemy.health -= comboDamage;
          
          if (enemy.health <= 0) {
            enemy.isAlive = false;
            const points = enemy.type === 'boss' ? 2000 : 100 + waveNumber * 10;
            setScore(prev => prev + Math.floor(points * comboState.damageMultiplier));
            setEnemiesRemaining(prev => prev - 1);

            // Drop coin
            coinsRef.current.push({
              id: `coin-${Date.now()}`,
              position: { ...enemy.position },
              value: enemy.type === 'boss' ? 100 : 20,
              isCollected: false,
            });
          } else if (player.currentAttack === 'heavy') {
            // Heavy attacks stun
            enemy.isStunned = true;
            enemy.stunTimer = 0.5;
          }
        }
      }

      // Enemy attacks player
      if (distToPlayer < enemy.attackRange) {
        player.health -= (enemy.damage * 0.3) * deltaTime;
        if (player.health <= 0) {
          setLives(prev => {
            if (prev <= 1) {
              setGameOver(true);
              onGameOver(score, waveNumber, coinsCollected);
            } else {
              player.health = 100;
              player.position = { x: 400, y: 300 };
            }
            return prev - 1;
          });
        }
      }
    });

    // === COINS ===
    coinsRef.current.forEach(coin => {
      if (coin.isCollected) return;

      if (checkCollision(
        player.position, player.width, player.height,
        coin.position, 24, 24
      )) {
        coin.isCollected = true;
        setScore(prev => prev + coin.value * 5);
        setCoinsCollected(prev => prev + coin.value);
      }
    });

    // Cleanup
    coinsRef.current = coinsRef.current.filter(c => !c.isCollected);
    enemiesRef.current = enemiesRef.current.filter(e => e.isAlive);

    forceUpdate(n => n + 1);
  }, [isPaused, gameOver, countdown, waveInProgress, waveNumber, updateTimer, addMove, spawnEnemy, comboState.damageMultiplier, score, coinsCollected, onGameOver, startWave]);

  useGameLoop(gameLoop, !isPaused && !gameOver && countdown <= 0);

  const player = playerRef.current;

  return (
    <div className="relative w-full h-full overflow-hidden bg-gradient-to-b from-gray-900 via-purple-900 to-gray-900" style={{ minHeight: '600px' }}>
      {/* Arena background */}
      <div className="absolute inset-0 opacity-20">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(139,92,246,0.3),transparent_70%)]" />
      </div>

      {/* Platforms */}
      {ARENA_PLATFORMS.map((platform, i) => (
        <Platform key={i} platform={platform} />
      ))}

      {/* Coins */}
      {coinsRef.current.map(coin => (
        <Coin
          key={coin.id}
          x={coin.position.x}
          y={coin.position.y}
          value={coin.value}
          isCollected={coin.isCollected}
        />
      ))}

      {/* Enemies */}
      {enemiesRef.current.filter(e => e.isAlive).map(enemy => (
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
      ))}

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

      {/* Combo display */}
      <ComboDisplay comboState={comboState} />

      {/* Scanlines */}
      <div className="absolute inset-0 scanlines pointer-events-none z-40" />

      {/* HUD */}
      <GameHUD
        score={score}
        coins={coinsCollected}
        health={player.health}
        maxHealth={player.maxHealth}
        lives={lives}
        level={waveNumber}
        world={0}
        ammo={player.ammo}
        maxAmmo={player.maxAmmo}
        onPause={() => setIsPaused(true)}
      />

      {/* Wave indicator */}
      <div className="absolute top-20 left-1/2 transform -translate-x-1/2 text-center">
        <div className="pixel-panel px-6 py-3">
          <div className="text-xs font-retro text-muted-foreground">WAVE</div>
          <div className="text-2xl font-pixel text-primary">{waveNumber}</div>
          {waveInProgress && (
            <div className="text-xs font-retro text-secondary mt-1">
              Enemies: {enemiesRemaining}
            </div>
          )}
        </div>
      </div>

      {/* Countdown */}
      {countdown > 0 && (
        <div className="absolute inset-0 bg-black/80 flex items-center justify-center z-50">
          <div className="text-center animate-pulse">
            <div className="text-6xl font-pixel text-primary mb-4">{countdown}</div>
            <div className="text-xl font-retro text-foreground">GET READY!</div>
          </div>
        </div>
      )}

      {/* Wave complete */}
      {waveComplete && (
        <div className="absolute inset-0 flex items-center justify-center z-40 pointer-events-none">
          <div className="text-center animate-bounce">
            <div className="text-3xl font-pixel text-primary mb-2">WAVE {waveNumber} COMPLETE!</div>
            <div className="text-lg font-retro text-secondary">Next wave incoming...</div>
          </div>
        </div>
      )}

      {/* Pause menu */}
      {isPaused && (
        <div className="absolute inset-0 bg-background/80 flex items-center justify-center z-50">
          <div className="pixel-panel p-8 text-center">
            <h2 className="text-2xl font-pixel text-foreground mb-6">PAUSED</h2>
            <div className="flex flex-col gap-4">
              <button onClick={() => setIsPaused(false)} className="pixel-button">RESUME</button>
              <button onClick={onExit} className="pixel-button-danger">EXIT</button>
            </div>
          </div>
        </div>
      )}

      {/* Game Over */}
      {gameOver && (
        <div className="absolute inset-0 bg-black/90 flex items-center justify-center z-50">
          <div className="pixel-panel p-8 text-center animate-fade-in">
            <h2 className="text-3xl font-pixel text-destructive mb-4">GAME OVER</h2>
            <div className="space-y-2 mb-6">
              <p className="text-lg font-pixel text-foreground">Wave Reached: {waveNumber}</p>
              <p className="text-xl font-pixel text-secondary">Score: {score.toLocaleString()}</p>
              <p className="text-lg font-pixel text-coin">Coins: {coinsCollected}</p>
            </div>
            <button onClick={onExit} className="pixel-button">RETURN TO MENU</button>
          </div>
        </div>
      )}

      {/* Controls hint */}
      <div className="absolute bottom-4 right-4 pixel-panel px-3 py-2 text-xs font-retro text-muted-foreground">
        <div>WASD: Move | Space: Jump</div>
        <div>J: Light Attack | H: Heavy Attack</div>
      </div>
    </div>
  );
};
