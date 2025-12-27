import React, { useState, useCallback, useEffect, useRef } from 'react';
import { useGameLoop } from '@/hooks/useGameLoop';
import { useGameInput } from '@/hooks/useGameInput';
import { getLevelById } from '@/data/levels';
import { PixelPlayer } from './PixelPlayer';
import { PixelDog } from './PixelDog';
import { PixelEnemy } from './PixelEnemy';
import { Platform } from './Platform';
import { Coin } from './Coin';
import { GameHUD } from './GameHUD';
import { 
  PlayerCharacter, 
  DogCompanion, 
  Enemy, 
  Coin as CoinType,
  Position,
  Level,
} from '@/types/game';

interface GameCanvasProps {
  levelId: number;
  onComplete: (score: number, coins: number) => void;
  onExit: () => void;
  onNextLevel?: () => void;
}

// Smoother physics constants
const GRAVITY = 1800;
const PLAYER_SPEED = 220;
const JUMP_FORCE = 520;
const GROUND_Y = 472;

export const GameCanvas: React.FC<GameCanvasProps> = ({
  levelId,
  onComplete,
  onExit,
  onNextLevel,
}) => {
  const [level, setLevel] = useState<Level | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [victory, setVictory] = useState(false);
  const [score, setScore] = useState(0);
  const [coinsCollected, setCoinsCollected] = useState(0);
  const [lives, setLives] = useState(3);

  // Use refs for real-time game state to avoid React re-render lag
  const playerRef = useRef<PlayerCharacter>({
    position: { x: 50, y: GROUND_Y },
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
  });

  const dogRef = useRef<DogCompanion>({
    position: { x: 90, y: GROUND_Y + 24 },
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
  const scoreRef = useRef(0);
  const coinsCollectedRef = useRef(0);
  
  // Force re-render for display
  const [, forceUpdate] = useState(0);
  const { input } = useGameInput();
  const inputRef = useRef(input);
  inputRef.current = input;

  // Initialize level
  useEffect(() => {
    const levelData = getLevelById(levelId);
    if (levelData) {
      setLevel(levelData);
      playerRef.current.position = { ...levelData.startPosition };
      playerRef.current.health = 100;
      enemiesRef.current = levelData.enemies.map((e, i) => ({
        ...e,
        id: `enemy-${i}`,
        velocity: { x: 0, y: 0 },
        isAlive: true,
      }));
      coinsRef.current = levelData.coins.map((c, i) => ({
        ...c,
        id: `coin-${i}`,
        isCollected: false,
      }));
      scoreRef.current = 0;
      coinsCollectedRef.current = 0;
      setScore(0);
      setCoinsCollected(0);
    }
  }, [levelId]);

  // Collision check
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

  // Platform collision
  const checkPlatformCollision = (
    pos: Position,
    vel: { x: number; y: number },
    width: number,
    height: number,
    levelData: Level
  ): { newPos: Position; isGrounded: boolean } => {
    let newPos = { ...pos };
    let isGrounded = false;

    for (const platform of levelData.platforms) {
      const onPlatform = 
        newPos.x + width > platform.x &&
        newPos.x < platform.x + platform.width &&
        newPos.y + height >= platform.y &&
        newPos.y + height <= platform.y + 24 &&
        vel.y >= 0;

      if (onPlatform) {
        newPos.y = platform.y - height;
        isGrounded = true;
        break;
      }
    }

    return { newPos, isGrounded };
  };

  // Main game loop - optimized for smooth movement
  const gameLoop = useCallback((deltaTime: number) => {
    if (isPaused || gameOver || victory || !level) return;

    const input = inputRef.current;
    const player = playerRef.current;
    const dog = dogRef.current;

    // === PLAYER PHYSICS ===
    let newVelX = 0;
    let newVelY = player.velocity.y + GRAVITY * deltaTime;

    // Clamp fall speed for smoother landing
    newVelY = Math.min(newVelY, 800);

    // Horizontal movement - instant response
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

    // Jump - responsive with variable height
    if (input.jump) {
      if (player.isGrounded && !player.isJumping) {
        newVelY = -JUMP_FORCE;
        player.isJumping = true;
        player.isGrounded = false;
      } else if (player.canDoubleJump && !player.hasDoubleJumped && !player.isGrounded) {
        newVelY = -JUMP_FORCE * 0.8;
        player.hasDoubleJumped = true;
      }
    }

    // Update position directly
    let newX = player.position.x + newVelX * deltaTime;
    let newY = player.position.y + newVelY * deltaTime;

    // Bounds
    newX = Math.max(0, Math.min(newX, 1152));
    
    // Platform collision
    const { newPos, isGrounded } = checkPlatformCollision(
      { x: newX, y: newY },
      { x: newVelX, y: newVelY },
      player.width,
      player.height,
      level
    );

    if (isGrounded) {
      newVelY = 0;
      player.isJumping = false;
      player.hasDoubleJumped = false;
    }

    player.position = newPos;
    player.velocity = { x: newVelX, y: newVelY };
    player.isGrounded = isGrounded;

    // Attack
    player.attackCooldown = Math.max(0, player.attackCooldown - deltaTime);
    if (input.attack && player.attackCooldown <= 0) {
      player.isAttacking = true;
      player.attackCooldown = 0.35;
    } else if (player.attackCooldown < 0.2) {
      player.isAttacking = false;
    }

    // === DOG AI ===
    const targetX = player.position.x + (player.isFacingRight ? -60 : 60);
    const distToPlayer = Math.abs(dog.position.x - targetX);
    
    let dogVelX = 0;
    dog.state = 'idle';
    
    if (distToPlayer > 40) {
      dogVelX = (targetX - dog.position.x) > 0 ? PLAYER_SPEED * 0.75 : -PLAYER_SPEED * 0.75;
      dog.state = 'following';
    }

    // Check for nearby coins
    const nearestCoin = coinsRef.current.find(c => 
      !c.isCollected && 
      Math.abs(c.position.x - dog.position.x) < 120 &&
      Math.abs(c.position.y - dog.position.y) < 80
    );
    
    if (nearestCoin) {
      dog.state = 'collecting';
      dogVelX = (nearestCoin.position.x - dog.position.x) > 0 ? PLAYER_SPEED * 0.9 : -PLAYER_SPEED * 0.9;
    }

    dog.position.x = Math.max(0, Math.min(dog.position.x + dogVelX * deltaTime, 1156));
    dog.isFacingRight = dogVelX >= 0;
    dog.isWalking = Math.abs(dogVelX) > 10;

    // === ENEMIES ===
    enemiesRef.current.forEach(enemy => {
      if (!enemy.isAlive) return;

      // Patrol
      if (enemy.position.x <= enemy.patrolStart) {
        enemy.isFacingRight = true;
      } else if (enemy.position.x >= enemy.patrolEnd) {
        enemy.isFacingRight = false;
      }

      enemy.position.x += (enemy.isFacingRight ? 50 : -50) * deltaTime;

      // Player attack hits enemy
      if (player.isAttacking && player.attackCooldown > 0.25) {
        const attackX = player.isFacingRight 
          ? player.position.x + player.width
          : player.position.x - 40;

        if (checkCollision(
          { x: attackX, y: player.position.y },
          40,
          player.height,
          enemy.position,
          enemy.width,
          enemy.height
        )) {
          enemy.health -= 30;
          if (enemy.health <= 0) {
            enemy.isAlive = false;
            scoreRef.current += 250;
            setScore(scoreRef.current);
          }
        }
      }

      // Enemy damages player
      if (checkCollision(
        player.position,
        player.width,
        player.height,
        enemy.position,
        enemy.width,
        enemy.height
      )) {
        player.health -= 15 * deltaTime;
        if (player.health <= 0) {
          setLives(l => {
            if (l <= 1) {
              setGameOver(true);
            } else {
              player.position = { ...level.startPosition };
              player.health = 100;
            }
            return l - 1;
          });
        }
      }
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
    const endDist = Math.hypot(
      player.position.x - level.endPosition.x,
      player.position.y - level.endPosition.y
    );
    
    if (endDist < 60 && coinsCollectedRef.current >= level.requiredCoins) {
      setVictory(true);
      onComplete(scoreRef.current, coinsCollectedRef.current);
    }

    // Force re-render for smooth display
    forceUpdate(n => n + 1);
  }, [isPaused, gameOver, victory, level, onComplete]);

  useGameLoop(gameLoop, !isPaused && !gameOver && !victory);

  const getWorldBackground = () => {
    if (!level) return 'world-1-bg';
    switch (level.world) {
      case 1: return 'world-1-bg';
      case 2: return 'world-2-bg';
      case 3: return 'world-3-bg';
      default: return 'world-1-bg';
    }
  };

  if (!level) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-background">
        <div className="font-pixel text-foreground animate-pulse">Loading...</div>
      </div>
    );
  }

  const player = playerRef.current;
  const dog = dogRef.current;

  return (
    <div 
      className={`relative w-full h-full overflow-hidden ${getWorldBackground()}`}
      style={{ minHeight: '600px', imageRendering: 'pixelated' }}
    >
      {/* Scanlines overlay */}
      <div className="absolute inset-0 scanlines pointer-events-none z-40" />

      {/* Game HUD */}
      <GameHUD
        score={score}
        coins={coinsCollected}
        health={player.health}
        maxHealth={player.maxHealth}
        lives={lives}
        level={level.id}
        world={level.world}
        ammo={player.ammo}
        maxAmmo={player.maxAmmo}
        onPause={() => setIsPaused(true)}
      />

      {/* Platforms */}
      {level.platforms.map((platform, i) => (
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

      {/* End flag */}
      <div 
        className="absolute"
        style={{ left: level.endPosition.x, top: level.endPosition.y - 60 }}
      >
        <svg width="40" height="60" viewBox="0 0 40 60">
          <rect x="4" y="0" width="4" height="60" fill="#8b5a2b" />
          <polygon points="8,5 40,15 8,25" fill="#22c55e" className="animate-float" />
          <rect x="10" y="8" width="25" height="14" fill="#16a34a" />
          <text x="22" y="18" textAnchor="middle" fill="#fff" fontSize="8" fontWeight="bold">END</text>
        </svg>
      </div>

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

      {/* Required coins indicator */}
      <div className="absolute bottom-4 left-4 pixel-panel px-3 py-2">
        <span className="text-xs font-retro text-muted-foreground">Required: </span>
        <span className={`text-sm font-pixel ${coinsCollected >= level.requiredCoins ? 'text-primary' : 'text-destructive'}`}>
          {coinsCollected}/{level.requiredCoins}
        </span>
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
            {/* Retro border frame */}
            <div className="relative pixel-panel p-10 border-8 border-destructive">
              {/* Corner decorations */}
              <div className="absolute -top-3 -left-3 w-6 h-6 bg-destructive" />
              <div className="absolute -top-3 -right-3 w-6 h-6 bg-destructive" />
              <div className="absolute -bottom-3 -left-3 w-6 h-6 bg-destructive" />
              <div className="absolute -bottom-3 -right-3 w-6 h-6 bg-destructive" />
              
              {/* Skull icon */}
              <div className="mb-6 flex justify-center">
                <svg width="64" height="64" viewBox="0 0 64 64" className="animate-bounce-small">
                  <ellipse cx="32" cy="32" rx="28" ry="30" fill="#e5e5e5"/>
                  <ellipse cx="20" cy="28" rx="8" ry="10" fill="#1a1a1a"/>
                  <ellipse cx="44" cy="28" rx="8" ry="10" fill="#1a1a1a"/>
                  <polygon points="32,36 28,48 36,48" fill="#1a1a1a"/>
                  <rect x="18" y="50" width="28" height="6" fill="#1a1a1a"/>
                  <rect x="20" y="50" width="4" height="4" fill="#e5e5e5"/>
                  <rect x="26" y="50" width="4" height="4" fill="#e5e5e5"/>
                  <rect x="34" y="50" width="4" height="4" fill="#e5e5e5"/>
                  <rect x="40" y="50" width="4" height="4" fill="#e5e5e5"/>
                </svg>
              </div>
              
              <h2 className="text-4xl font-pixel text-destructive mb-2 animate-pulse" style={{ textShadow: '4px 4px 0 #000' }}>
                GAME OVER
              </h2>
              <div className="text-lg font-pixel text-muted-foreground mb-8">
                You have been defeated!
              </div>
              
              <div className="pixel-panel p-4 mb-8 inline-block">
                <div className="text-2xl font-pixel text-secondary mb-2">SCORE</div>
                <div className="text-4xl font-pixel text-foreground">{score.toLocaleString()}</div>
              </div>
              
              <div className="flex flex-col gap-4">
                <button 
                  onClick={() => window.location.reload()} 
                  className="pixel-button-secondary text-sm py-4 px-8"
                >
                  ⟳ TRY AGAIN
                </button>
                <button onClick={onExit} className="pixel-button-danger text-sm py-3 px-8">
                  ✕ MAIN MENU
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Level Complete Victory Screen */}
      {victory && (
        <div className="absolute inset-0 bg-black/90 flex items-center justify-center z-50">
          <div className="text-center animate-pixel-fade max-w-lg">
            {/* Celebration frame */}
            <div className="relative pixel-panel p-10 border-8 border-primary">
              {/* Corner stars */}
              <div className="absolute -top-4 -left-4 text-3xl animate-bounce-small" style={{ animationDelay: '0ms' }}>⭐</div>
              <div className="absolute -top-4 -right-4 text-3xl animate-bounce-small" style={{ animationDelay: '100ms' }}>⭐</div>
              <div className="absolute -bottom-4 -left-4 text-3xl animate-bounce-small" style={{ animationDelay: '200ms' }}>⭐</div>
              <div className="absolute -bottom-4 -right-4 text-3xl animate-bounce-small" style={{ animationDelay: '300ms' }}>⭐</div>
              
              {/* Trophy icon */}
              <div className="mb-4 flex justify-center">
                <svg width="80" height="80" viewBox="0 0 80 80" className="animate-float">
                  {/* Trophy cup */}
                  <rect x="20" y="8" width="40" height="8" fill="#fbbf24"/>
                  <rect x="16" y="16" width="48" height="32" fill="#fbbf24" rx="4"/>
                  <rect x="20" y="20" width="40" height="24" fill="#f59e0b"/>
                  {/* Handles */}
                  <rect x="4" y="18" width="14" height="6" fill="#fbbf24"/>
                  <rect x="4" y="24" width="6" height="16" fill="#fbbf24"/>
                  <rect x="4" y="38" width="14" height="6" fill="#fbbf24"/>
                  <rect x="62" y="18" width="14" height="6" fill="#fbbf24"/>
                  <rect x="70" y="24" width="6" height="16" fill="#fbbf24"/>
                  <rect x="62" y="38" width="14" height="6" fill="#fbbf24"/>
                  {/* Base */}
                  <rect x="28" y="48" width="24" height="8" fill="#d97706"/>
                  <rect x="24" y="56" width="32" height="6" fill="#b45309"/>
                  <rect x="20" y="62" width="40" height="8" fill="#92400e"/>
                  {/* Star */}
                  <polygon points="40,24 44,34 54,34 46,40 50,52 40,44 30,52 34,40 26,34 36,34" fill="#fff"/>
                </svg>
              </div>
              
              <h2 className="text-3xl font-pixel text-primary mb-2" style={{ textShadow: '4px 4px 0 #000' }}>
                LEVEL COMPLETE!
              </h2>
              <div className="text-xl font-pixel text-secondary mb-6">
                Level {levelId}
              </div>
              
              {/* Stats */}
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
              
              {/* Star rating */}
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
              
              {/* Action buttons */}
              <div className="flex flex-col gap-4">
                {onNextLevel && levelId < 30 && (
                  <button 
                    onClick={onNextLevel} 
                    className="pixel-button text-sm py-4 px-8 flex items-center justify-center gap-3"
                  >
                    NEXT LEVEL →
                  </button>
                )}
                <button 
                  onClick={() => window.location.reload()} 
                  className="pixel-button-secondary text-xs py-3 px-6"
                >
                  ⟳ REPLAY
                </button>
                <button onClick={onExit} className="pixel-button-danger text-xs py-3 px-6">
                  ✕ MAIN MENU
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
