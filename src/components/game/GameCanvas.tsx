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
}

const GRAVITY = 1200;
const PLAYER_SPEED = 180;
const JUMP_FORCE = 450;
const GROUND_Y = 472;

export const GameCanvas: React.FC<GameCanvasProps> = ({
  levelId,
  onComplete,
  onExit,
}) => {
  const canvasRef = useRef<HTMLDivElement>(null);
  const [level, setLevel] = useState<Level | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [victory, setVictory] = useState(false);
  const [score, setScore] = useState(0);
  const [coinsCollected, setCoinsCollected] = useState(0);
  const [lives, setLives] = useState(3);

  const [player, setPlayer] = useState<PlayerCharacter>({
    position: { x: 50, y: GROUND_Y },
    velocity: { x: 0, y: 0 },
    width: 40,
    height: 48,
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

  const [dog, setDog] = useState<DogCompanion>({
    position: { x: 90, y: GROUND_Y + 20 },
    velocity: { x: 0, y: 0 },
    width: 36,
    height: 28,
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

  const [enemies, setEnemies] = useState<Enemy[]>([]);
  const [coins, setCoins] = useState<CoinType[]>([]);
  const { input, resetInput } = useGameInput();

  // Initialize level
  useEffect(() => {
    const levelData = getLevelById(levelId);
    if (levelData) {
      setLevel(levelData);
      setPlayer(prev => ({
        ...prev,
        position: { ...levelData.startPosition },
      }));
      setEnemies(levelData.enemies.map((e, i) => ({
        ...e,
        id: `enemy-${i}`,
        velocity: { x: 0, y: 0 },
        isAlive: true,
      })));
      setCoins(levelData.coins.map((c, i) => ({
        ...c,
        id: `coin-${i}`,
        isCollected: false,
      })));
    }
  }, [levelId]);

  // Check collision
  const checkCollision = useCallback((
    pos1: Position, w1: number, h1: number,
    pos2: Position, w2: number, h2: number
  ) => {
    return (
      pos1.x < pos2.x + w2 &&
      pos1.x + w1 > pos2.x &&
      pos1.y < pos2.y + h2 &&
      pos1.y + h1 > pos2.y
    );
  }, []);

  // Check platform collision
  const checkPlatformCollision = useCallback((
    pos: Position,
    vel: { x: number; y: number },
    width: number,
    height: number
  ): { newPos: Position; isGrounded: boolean } => {
    if (!level) return { newPos: pos, isGrounded: false };

    let newPos = { ...pos };
    let isGrounded = false;

    for (const platform of level.platforms) {
      const onPlatform = 
        newPos.x + width > platform.x &&
        newPos.x < platform.x + platform.width &&
        newPos.y + height >= platform.y &&
        newPos.y + height <= platform.y + 20 &&
        vel.y >= 0;

      if (onPlatform) {
        newPos.y = platform.y - height;
        isGrounded = true;
        break;
      }
    }

    return { newPos, isGrounded };
  }, [level]);

  // Game loop
  const gameLoop = useCallback((deltaTime: number) => {
    if (isPaused || gameOver || victory || !level) return;

    // Update player
    setPlayer(prev => {
      let newVelX = 0;
      let newVelY = prev.velocity.y + GRAVITY * deltaTime;
      let isWalking = false;
      let isFacingRight = prev.isFacingRight;

      // Horizontal movement
      if (input.left) {
        newVelX = -PLAYER_SPEED;
        isFacingRight = false;
        isWalking = true;
      }
      if (input.right) {
        newVelX = PLAYER_SPEED;
        isFacingRight = true;
        isWalking = true;
      }

      // Jump - smooth and responsive
      let isJumping = prev.isJumping;
      let hasDoubleJumped = prev.hasDoubleJumped;
      
      if (input.jump) {
        if (prev.isGrounded) {
          newVelY = -JUMP_FORCE;
          isJumping = true;
        } else if (prev.canDoubleJump && !prev.hasDoubleJumped) {
          newVelY = -JUMP_FORCE * 0.85;
          hasDoubleJumped = true;
        }
      }

      // Update position
      let newX = prev.position.x + newVelX * deltaTime;
      let newY = prev.position.y + newVelY * deltaTime;

      // Clamp to bounds
      newX = Math.max(0, Math.min(newX, 1160));
      newY = Math.min(newY, GROUND_Y);

      // Check platform collision
      const { newPos, isGrounded } = checkPlatformCollision(
        { x: newX, y: newY },
        { x: newVelX, y: newVelY },
        prev.width,
        prev.height
      );

      if (isGrounded) {
        newVelY = 0;
        isJumping = false;
        hasDoubleJumped = false;
      }

      // Attack cooldown
      let attackCooldown = Math.max(0, prev.attackCooldown - deltaTime);
      let isAttacking = false;

      if (input.attack && attackCooldown <= 0) {
        isAttacking = true;
        attackCooldown = 0.4;
      }

      return {
        ...prev,
        position: newPos,
        velocity: { x: newVelX, y: newVelY },
        isGrounded,
        isFacingRight,
        isWalking: isWalking && isGrounded,
        isJumping,
        hasDoubleJumped,
        isAttacking,
        attackCooldown,
      };
    });

    // Update dog AI
    setDog(prev => {
      const targetX = player.position.x + (player.isFacingRight ? -50 : 50);
      const distToPlayer = Math.abs(prev.position.x - targetX);
      
      let newVelX = 0;
      let state: DogCompanion['state'] = 'idle';
      
      if (distToPlayer > 30) {
        newVelX = (targetX - prev.position.x) > 0 ? PLAYER_SPEED * 0.8 : -PLAYER_SPEED * 0.8;
        state = 'following';
      }

      // Check for nearby coins
      const nearestCoin = coins.find(c => 
        !c.isCollected && 
        Math.abs(c.position.x - prev.position.x) < 100 &&
        Math.abs(c.position.y - prev.position.y) < 50
      );
      
      if (nearestCoin) {
        state = 'collecting';
        newVelX = (nearestCoin.position.x - prev.position.x) > 0 ? PLAYER_SPEED : -PLAYER_SPEED;
      }

      const newX = prev.position.x + newVelX * deltaTime;

      return {
        ...prev,
        position: { x: Math.max(0, Math.min(newX, 1160)), y: GROUND_Y + 20 },
        velocity: { x: newVelX, y: 0 },
        isFacingRight: newVelX >= 0,
        isWalking: Math.abs(newVelX) > 0,
        state,
      };
    });

    // Update enemies
    setEnemies(prev => prev.map(enemy => {
      if (!enemy.isAlive) return enemy;

      let newX = enemy.position.x;
      let isFacingRight = enemy.isFacingRight;

      // Simple patrol AI
      if (enemy.position.x <= enemy.patrolStart) {
        isFacingRight = true;
      } else if (enemy.position.x >= enemy.patrolEnd) {
        isFacingRight = false;
      }

      newX += (isFacingRight ? 60 : -60) * deltaTime;

      // Check for player attack collision
      if (player.isAttacking) {
        const attackRange = player.isFacingRight 
          ? { x: player.position.x + player.width, y: player.position.y, w: 30, h: player.height }
          : { x: player.position.x - 30, y: player.position.y, w: 30, h: player.height };

        if (checkCollision(
          { x: attackRange.x, y: attackRange.y },
          attackRange.w,
          attackRange.h,
          enemy.position,
          enemy.width,
          enemy.height
        )) {
          const newHealth = enemy.health - 25;
          if (newHealth <= 0) {
            setScore(s => s + 250);
            return { ...enemy, isAlive: false };
          }
          return { ...enemy, health: newHealth };
        }
      }

      return {
        ...enemy,
        position: { x: newX, y: enemy.position.y },
        isFacingRight,
      };
    }));

    // Collect coins
    setCoins(prev => prev.map(coin => {
      if (coin.isCollected) return coin;

      const playerCollides = checkCollision(
        player.position,
        player.width,
        player.height,
        coin.position,
        24,
        24
      );

      const dogCollides = checkCollision(
        dog.position,
        dog.width,
        dog.height,
        coin.position,
        24,
        24
      );

      if (playerCollides || dogCollides) {
        setScore(s => s + coin.value * 10);
        setCoinsCollected(c => c + 1);
        return { ...coin, isCollected: true };
      }

      return coin;
    }));

    // Check enemy collision with player
    enemies.forEach(enemy => {
      if (!enemy.isAlive) return;
      
      if (checkCollision(
        player.position,
        player.width,
        player.height,
        enemy.position,
        enemy.width,
        enemy.height
      )) {
        setPlayer(prev => {
          const newHealth = prev.health - 10 * deltaTime;
          if (newHealth <= 0) {
            setLives(l => {
              if (l <= 1) {
                setGameOver(true);
              }
              return l - 1;
            });
            return { ...prev, health: prev.maxHealth, position: level.startPosition };
          }
          return { ...prev, health: newHealth };
        });
      }
    });

    // Check victory condition
    const endDist = Math.sqrt(
      Math.pow(player.position.x - level.endPosition.x, 2) +
      Math.pow(player.position.y - level.endPosition.y, 2)
    );
    
    if (endDist < 50 && coinsCollected >= level.requiredCoins) {
      setVictory(true);
      onComplete(score, coinsCollected);
    }
  }, [
    isPaused, gameOver, victory, level, input, player, dog, coins, enemies,
    checkCollision, checkPlatformCollision, coinsCollected, score, onComplete
  ]);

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

  return (
    <div 
      ref={canvasRef}
      className={`relative w-full h-full overflow-hidden ${getWorldBackground()}`}
      style={{ minHeight: '600px' }}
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
      {coins.map(coin => (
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
      {enemies.filter(e => e.isAlive).map(enemy => (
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
        isJumping={player.isJumping}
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
        <div className="absolute inset-0 bg-background/90 flex items-center justify-center z-50">
          <div className="pixel-panel p-8 text-center animate-pixel-fade">
            <h2 className="text-3xl font-pixel text-destructive mb-4">GAME OVER</h2>
            <p className="text-lg font-retro text-muted-foreground mb-6">Score: {score}</p>
            <button onClick={onExit} className="pixel-button">
              BACK TO MENU
            </button>
          </div>
        </div>
      )}

      {/* Victory */}
      {victory && (
        <div className="absolute inset-0 bg-background/90 flex items-center justify-center z-50">
          <div className="pixel-panel p-8 text-center animate-pixel-fade">
            <h2 className="text-3xl font-pixel text-primary mb-4">VICTORY!</h2>
            <div className="space-y-2 mb-6">
              <p className="text-lg font-retro text-foreground">Score: {score}</p>
              <p className="text-lg font-retro text-coin">Coins: {coinsCollected}</p>
            </div>
            <button onClick={onExit} className="pixel-button">
              CONTINUE
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
