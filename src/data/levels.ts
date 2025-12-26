import { World, Level, Platform, EnemyType } from '@/types/game';

// Helper to create a basic level structure with reachable platforms
const createLevel = (
  id: number,
  world: number,
  name: string,
  description: string,
  difficulty: 1 | 2 | 3 | 4 | 5,
  enemyTypes: EnemyType[],
  coinCount: number
): Level => {
  const platforms: Platform[] = [];
  const worldTheme = world === 1 ? 'grass' : world === 2 ? 'desert' : 'crystal';
  
  // Ground platform
  platforms.push({
    x: 0,
    y: 520,
    width: 1200,
    height: 80,
    type: worldTheme as Platform['type'],
  });
  
  // Generate reachable stepped platforms (max jump height ~100px)
  const platformCount = 3 + difficulty;
  const maxJumpHeight = 80; // Platforms must be reachable with a jump
  let currentY = 480; // Start near ground
  
  for (let i = 0; i < platformCount; i++) {
    const xPos = 120 + (i * (900 / platformCount));
    // Each platform is at most maxJumpHeight higher than ground or previous stepping stone
    const stepHeight = Math.min(maxJumpHeight, 40 + (i * 20));
    currentY = 520 - stepHeight - (i * 40);
    currentY = Math.max(200, currentY); // Don't go too high
    
    const isMoving = difficulty > 3 && Math.random() > 0.6;
    const platformWidth = 120 - (difficulty * 10); // Smaller platforms = harder
    
    platforms.push({
      x: xPos,
      y: currentY,
      width: Math.max(60, platformWidth),
      height: 24,
      type: worldTheme as Platform['type'],
      isMoving,
      moveRange: isMoving ? 30 + difficulty * 10 : undefined,
      moveSpeed: isMoving ? 20 + difficulty * 10 : undefined,
    });
    
    // Add intermediate stepping platforms for higher ones
    if (currentY < 350 && i > 0) {
      platforms.push({
        x: xPos - 80,
        y: currentY + 60,
        width: 70,
        height: 20,
        type: worldTheme as Platform['type'],
      });
    }
  }
  
  // Generate enemies with progressive stats
  const baseHealth = 20 + (world - 1) * 20;
  const baseDamage = 5 + (world - 1) * 5 + difficulty * 2;
  
  const enemies = enemyTypes.map((type, index) => ({
    type,
    position: { x: 250 + index * 180, y: 480 },
    width: type === 'boss' ? 80 : 48,
    height: type === 'boss' ? 80 : 56,
    health: type === 'boss' ? 150 + difficulty * 50 : baseHealth + difficulty * 10,
    maxHealth: type === 'boss' ? 150 + difficulty * 50 : baseHealth + difficulty * 10,
    damage: type === 'boss' ? baseDamage * 3 : baseDamage,
    isFacingRight: Math.random() > 0.5,
    isAttacking: false,
    patrolStart: 150 + index * 180,
    patrolEnd: 350 + index * 180,
    detectionRange: 120 + difficulty * 20,
    attackRange: 40 + difficulty * 5,
  }));
  
  // Generate coins on reachable platforms
  const coins = platforms.slice(1).flatMap((platform, i) => {
    const coinsOnPlatform = Math.min(3, Math.ceil(coinCount / platformCount));
    return Array.from({ length: coinsOnPlatform }, (_, j) => ({
      position: { 
        x: platform.x + 20 + (j * 30), 
        y: platform.y - 30 
      },
      value: 10 + world * 5,
    }));
  }).slice(0, coinCount);
  
  return {
    id,
    world,
    name,
    description,
    difficulty,
    platforms,
    enemies,
    coins,
    startPosition: { x: 50, y: 450 },
    endPosition: { x: 1100, y: 480 },
    background: `world-${world}-bg`,
    requiredCoins: Math.floor(coinCount * 0.4),
    timeLimit: 180 - difficulty * 15,
  };
};

// World 1: Green Forest
const world1Levels: Level[] = [
  createLevel(1, 1, "Forest Entrance", "Begin your adventure in the peaceful forest", 1, ['slime'], 8),
  createLevel(2, 1, "Mushroom Grove", "Navigate through the mushroom patches", 1, ['slime', 'slime'], 10),
  createLevel(3, 1, "Treeline Path", "Follow the ancient treeline", 2, ['slime', 'goblin'], 12),
  createLevel(4, 1, "River Crossing", "Cross the dangerous river", 2, ['goblin', 'goblin'], 12),
  createLevel(5, 1, "Hidden Cave", "Discover secrets in the cave", 2, ['bat', 'bat', 'slime'], 15),
  createLevel(6, 1, "Cliff Edge", "Climb the treacherous cliffs", 3, ['goblin', 'bat', 'goblin'], 15),
  createLevel(7, 1, "Ancient Ruins", "Explore the forest ruins", 3, ['skeleton', 'skeleton'], 18),
  createLevel(8, 1, "Spider Nest", "Brave the spider-infested area", 3, ['spider', 'spider', 'spider'], 18),
  createLevel(9, 1, "Dark Woods", "The forest grows darker...", 4, ['skeleton', 'spider', 'bat', 'goblin'], 20),
  createLevel(10, 1, "Forest Guardian", "Defeat the forest boss!", 5, ['boss'], 25),
];

// World 2: Desert Wasteland
const world2Levels: Level[] = [
  createLevel(11, 2, "Desert Edge", "Enter the scorching desert", 2, ['scorpion'], 10),
  createLevel(12, 2, "Sand Dunes", "Cross the endless dunes", 2, ['scorpion', 'scorpion'], 12),
  createLevel(13, 2, "Oasis", "Find respite at the oasis", 2, ['mummy'], 12),
  createLevel(14, 2, "Sandstorm", "Navigate through the storm", 3, ['scorpion', 'mummy'], 15),
  createLevel(15, 2, "Ancient Tomb", "Enter the forgotten tomb", 3, ['mummy', 'mummy', 'skeleton'], 15),
  createLevel(16, 2, "Treasure Chamber", "Search for ancient treasure", 3, ['mummy', 'skeleton', 'bat'], 18),
  createLevel(17, 2, "Quicksand Pit", "Avoid the deadly quicksand", 4, ['scorpion', 'scorpion', 'mummy'], 18),
  createLevel(18, 2, "Pharaoh's Hall", "The ancient halls await", 4, ['mummy', 'mummy', 'mummy'], 20),
  createLevel(19, 2, "Cursed Chamber", "Break the ancient curse", 4, ['ghost', 'ghost', 'mummy'], 22),
  createLevel(20, 2, "Desert Pharaoh", "Face the undead ruler!", 5, ['boss'], 28),
];

// World 3: Crystal Caverns
const world3Levels: Level[] = [
  createLevel(21, 3, "Crystal Entrance", "Enter the mystical caverns", 3, ['bat', 'bat'], 12),
  createLevel(22, 3, "Glowing Tunnels", "Follow the glowing crystals", 3, ['ghost', 'bat'], 14),
  createLevel(23, 3, "Underground Lake", "Cross the subterranean waters", 3, ['ghost', 'spider'], 14),
  createLevel(24, 3, "Crystal Bridge", "Navigate the crystal bridge", 4, ['demon', 'ghost'], 16),
  createLevel(25, 3, "Shadow Realm", "Enter the realm of shadows", 4, ['ghost', 'ghost', 'demon'], 18),
  createLevel(26, 3, "Lava Falls", "Beware the molten lava", 4, ['demon', 'demon'], 18),
  createLevel(27, 3, "Obsidian Path", "Walk the dark obsidian", 4, ['demon', 'ghost', 'ghost'], 20),
  createLevel(28, 3, "Final Descent", "Descend to the depths", 5, ['demon', 'demon', 'demon'], 22),
  createLevel(29, 3, "Dragon's Lair", "The dragon awaits...", 5, ['demon', 'ghost', 'demon', 'ghost'], 25),
  createLevel(30, 3, "The Dark Lord", "The ultimate challenge!", 5, ['boss'], 30),
];

export const WORLDS: World[] = [
  {
    id: 1,
    name: "Green Forest",
    theme: "forest",
    description: "A peaceful forest filled with cute but dangerous creatures. Your adventure begins here!",
    levels: world1Levels,
    unlockRequirement: 0,
    backgroundGradient: "from-sky-400 via-sky-300 to-green-200",
    storyChapter: "Chapter 1: The Call to Adventure\n\nYou are a young hero chosen by destiny. With your loyal dog companion by your side, you must travel across three mystical lands to defeat the Dark Lord and save the kingdom. Your journey begins in the peaceful Green Forest...",
  },
  {
    id: 2,
    name: "Desert Wasteland",
    theme: "desert",
    description: "A scorching desert with ancient tombs and deadly creatures lurking in the sand.",
    levels: world2Levels,
    unlockRequirement: 10,
    backgroundGradient: "from-orange-400 via-yellow-300 to-amber-200",
    storyChapter: "Chapter 2: The Ancient Curse\n\nHaving conquered the forest, you now face the scorching Desert Wasteland. Ancient pharaohs have risen from their tombs, cursed by dark magic. Only by defeating them can you proceed to the final realm...",
  },
  {
    id: 3,
    name: "Crystal Caverns",
    theme: "caverns",
    description: "Deep underground caverns filled with mystical crystals and powerful demons.",
    levels: world3Levels,
    unlockRequirement: 20,
    backgroundGradient: "from-purple-900 via-violet-600 to-fuchsia-400",
    storyChapter: "Chapter 3: The Final Battle\n\nThe Crystal Caverns hold the key to defeating the Dark Lord. Navigate through treacherous underground paths, face your greatest fears, and prepare for the ultimate showdown...",
  },
];

export const getAllLevels = (): Level[] => {
  return WORLDS.flatMap(world => world.levels);
};

export const getLevelById = (id: number): Level | undefined => {
  return getAllLevels().find(level => level.id === id);
};

export const getWorldById = (id: number): World | undefined => {
  return WORLDS.find(world => world.id === id);
};

export const getWorldByLevelId = (levelId: number): World | undefined => {
  const worldId = Math.ceil(levelId / 10);
  return getWorldById(worldId);
};
