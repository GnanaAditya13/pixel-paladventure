export interface Player {
  id: string;
  username: string;
  level: number;
  coins: number;
  health: number;
  maxHealth: number;
  energy: number;
  maxEnergy: number;
  unlockedLevels: number[];
  completedLevels: number[];
  highScores: Record<number, number>;
  // Shop upgrades
  attackPower: number;
  defense: number;
  comboMultiplier: number;
  specialMeter: number;
  maxSpecialMeter: number;
  ownedItems: string[];
  equippedItems: string[];
}

export interface GameState {
  currentLevel: number;
  currentWorld: number;
  isPaused: boolean;
  isPlaying: boolean;
  score: number;
  lives: number;
  coinsCollected: number;
  enemiesDefeated: number;
  gameMode: GameMode;
  waveNumber: number;
  survivalTime: number;
}

export type GameMode = 'story' | 'survival' | 'scoreAttack' | 'multiplayer';

export interface Position {
  x: number;
  y: number;
}

export interface Velocity {
  x: number;
  y: number;
}

export interface Character {
  position: Position;
  velocity: Velocity;
  width: number;
  height: number;
  isGrounded: boolean;
  isFacingRight: boolean;
  isAttacking: boolean;
  isShooting: boolean;
  isJumping: boolean;
  isWalking: boolean;
  health: number;
  maxHealth: number;
}

// Combo system
export interface ComboState {
  currentCombo: ComboMove[];
  comboCount: number;
  comboTimer: number;
  lastAttackTime: number;
  specialReady: boolean;
  specialMeter: number;
  maxSpecialMeter: number;
  damageMultiplier: number;
}

export type ComboMove = 'light' | 'heavy' | 'jump' | 'special' | 'uppercut' | 'sweep';

export interface ComboDefinition {
  id: string;
  name: string;
  sequence: ComboMove[];
  damage: number;
  effect: 'knockback' | 'stun' | 'burn' | 'freeze' | 'none';
  animation: string;
}

export interface PlayerCharacter extends Character {
  canDoubleJump: boolean;
  hasDoubleJumped: boolean;
  attackCooldown: number;
  shootCooldown: number;
  ammo: number;
  maxAmmo: number;
  combo: ComboState;
  isPerformingSpecial: boolean;
  currentAttack: ComboMove | null;
  attackPower: number;
  defense: number;
}

export interface DogCompanion extends Character {
  state: 'idle' | 'following' | 'collecting' | 'attacking' | 'protecting';
  targetPosition: Position | null;
  aiMode: 'aggressive' | 'defensive' | 'collector';
  learningProgress: number;
}

export interface Enemy {
  id: string;
  type: EnemyType;
  position: Position;
  velocity: Velocity;
  width: number;
  height: number;
  health: number;
  maxHealth: number;
  damage: number;
  isAlive: boolean;
  isFacingRight: boolean;
  isAttacking: boolean;
  patrolStart: number;
  patrolEnd: number;
  detectionRange: number;
  attackRange: number;
  isStunned: boolean;
  stunTimer: number;
}

export type EnemyType = 
  | 'slime'
  | 'skeleton'
  | 'goblin'
  | 'bat'
  | 'spider'
  | 'scorpion'
  | 'mummy'
  | 'ghost'
  | 'demon'
  | 'boss';

export interface Platform {
  x: number;
  y: number;
  width: number;
  height: number;
  type: 'grass' | 'dirt' | 'stone' | 'desert' | 'crystal' | 'lava';
  isMoving?: boolean;
  moveRange?: number;
  moveSpeed?: number;
}

export interface Coin {
  id: string;
  position: Position;
  value: number;
  isCollected: boolean;
}

export interface Projectile {
  id: string;
  position: Position;
  velocity: Velocity;
  damage: number;
  isPlayerOwned: boolean;
  width: number;
  height: number;
}

export interface Level {
  id: number;
  world: number;
  name: string;
  description: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  platforms: Platform[];
  enemies: Omit<Enemy, 'id' | 'velocity' | 'isAlive' | 'isStunned' | 'stunTimer'>[];
  coins: Omit<Coin, 'id' | 'isCollected'>[];
  startPosition: Position;
  endPosition: Position;
  background: string;
  requiredCoins: number;
  timeLimit?: number;
  hasArena?: boolean;
  hasSecret?: boolean;
}

export interface World {
  id: number;
  name: string;
  theme: string;
  description: string;
  levels: Level[];
  unlockRequirement: number;
  backgroundGradient: string;
  storyChapter: string;
}

export interface MultiplayerRoom {
  id: string;
  hostId: string;
  guestId?: string;
  status: 'waiting' | 'playing' | 'finished';
  hostReady: boolean;
  guestReady: boolean;
  winnerId?: string;
}

export interface GameInput {
  left: boolean;
  right: boolean;
  jump: boolean;
  attack: boolean;
  shoot: boolean;
  heavyAttack: boolean;
  special: boolean;
}

// Shop system
export interface ShopItem {
  id: string;
  name: string;
  description: string;
  price: number;
  type: 'weapon' | 'armor' | 'consumable' | 'upgrade' | 'special';
  effect: ItemEffect;
  icon: string;
  maxQuantity?: number;
}

export interface ItemEffect {
  stat?: 'health' | 'maxHealth' | 'attackPower' | 'defense' | 'speed' | 'comboMultiplier';
  value?: number;
  duration?: number;
  specialAbility?: string;
}

export interface SurvivalWave {
  waveNumber: number;
  enemies: { type: EnemyType; count: number }[];
  spawnInterval: number;
  bonusCoins: number;
}
