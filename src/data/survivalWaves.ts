import { SurvivalWave, EnemyType } from '@/types/game';

const createWave = (
  waveNumber: number,
  enemies: { type: EnemyType; count: number }[],
  spawnInterval: number = 2000,
  bonusCoins: number = 100
): SurvivalWave => ({
  waveNumber,
  enemies,
  spawnInterval,
  bonusCoins,
});

export const SURVIVAL_WAVES: SurvivalWave[] = [
  // Wave 1-5: Easy introduction
  createWave(1, [{ type: 'slime', count: 3 }], 3000, 50),
  createWave(2, [{ type: 'slime', count: 4 }], 2800, 60),
  createWave(3, [{ type: 'slime', count: 3 }, { type: 'goblin', count: 1 }], 2600, 80),
  createWave(4, [{ type: 'goblin', count: 3 }], 2500, 100),
  createWave(5, [{ type: 'slime', count: 4 }, { type: 'goblin', count: 2 }], 2400, 150),

  // Wave 6-10: Medium difficulty
  createWave(6, [{ type: 'skeleton', count: 3 }], 2300, 120),
  createWave(7, [{ type: 'skeleton', count: 4 }, { type: 'bat', count: 2 }], 2200, 140),
  createWave(8, [{ type: 'spider', count: 4 }], 2100, 160),
  createWave(9, [{ type: 'skeleton', count: 3 }, { type: 'spider', count: 3 }], 2000, 180),
  createWave(10, [{ type: 'scorpion', count: 4 }, { type: 'skeleton', count: 2 }], 1900, 250),

  // Wave 11-15: Hard
  createWave(11, [{ type: 'mummy', count: 3 }], 1800, 200),
  createWave(12, [{ type: 'mummy', count: 4 }, { type: 'scorpion', count: 2 }], 1700, 220),
  createWave(13, [{ type: 'ghost', count: 3 }], 1600, 240),
  createWave(14, [{ type: 'ghost', count: 4 }, { type: 'mummy', count: 2 }], 1500, 260),
  createWave(15, [{ type: 'demon', count: 2 }, { type: 'ghost', count: 3 }], 1400, 350),

  // Wave 16-20: Very Hard
  createWave(16, [{ type: 'demon', count: 4 }], 1300, 300),
  createWave(17, [{ type: 'demon', count: 3 }, { type: 'ghost', count: 3 }], 1200, 320),
  createWave(18, [{ type: 'demon', count: 4 }, { type: 'mummy', count: 2 }], 1100, 340),
  createWave(19, [{ type: 'demon', count: 5 }, { type: 'ghost', count: 2 }], 1000, 400),
  createWave(20, [{ type: 'boss', count: 1 }], 0, 1000),

  // Wave 21+: Endless escalation
  createWave(21, [{ type: 'demon', count: 6 }], 1000, 450),
  createWave(22, [{ type: 'demon', count: 4 }, { type: 'ghost', count: 4 }], 900, 500),
  createWave(23, [{ type: 'demon', count: 5 }, { type: 'mummy', count: 3 }], 900, 550),
  createWave(24, [{ type: 'demon', count: 6 }, { type: 'ghost', count: 3 }], 800, 600),
  createWave(25, [{ type: 'boss', count: 1 }, { type: 'demon', count: 2 }], 0, 1500),
];

export const getWave = (waveNumber: number): SurvivalWave => {
  if (waveNumber <= SURVIVAL_WAVES.length) {
    return SURVIVAL_WAVES[waveNumber - 1];
  }

  // Generate endless waves after predefined ones
  const baseWave = SURVIVAL_WAVES[SURVIVAL_WAVES.length - 1];
  const scaleFactor = Math.floor((waveNumber - SURVIVAL_WAVES.length) / 5) + 1;
  
  return {
    waveNumber,
    enemies: [
      { type: 'demon', count: 4 + scaleFactor },
      { type: 'ghost', count: 2 + scaleFactor },
      ...(waveNumber % 5 === 0 ? [{ type: 'boss' as EnemyType, count: 1 }] : []),
    ],
    spawnInterval: Math.max(500, 1000 - scaleFactor * 50),
    bonusCoins: baseWave.bonusCoins + waveNumber * 25,
  };
};
