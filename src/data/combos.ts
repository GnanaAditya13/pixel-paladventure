import { ComboDefinition, ComboMove } from '@/types/game';

export const COMBO_DEFINITIONS: ComboDefinition[] = [
  {
    id: 'quick_slash',
    name: 'Quick Slash',
    sequence: ['light', 'light'],
    damage: 20,
    effect: 'none',
    animation: 'slash',
  },
  {
    id: 'power_combo',
    name: 'Power Combo',
    sequence: ['light', 'light', 'heavy'],
    damage: 45,
    effect: 'knockback',
    animation: 'powerSlash',
  },
  {
    id: 'rising_fury',
    name: 'Rising Fury',
    sequence: ['light', 'jump', 'light'],
    damage: 35,
    effect: 'none',
    animation: 'uppercut',
  },
  {
    id: 'ground_pound',
    name: 'Ground Pound',
    sequence: ['jump', 'heavy'],
    damage: 50,
    effect: 'stun',
    animation: 'groundPound',
  },
  {
    id: 'triple_strike',
    name: 'Triple Strike',
    sequence: ['light', 'light', 'light'],
    damage: 30,
    effect: 'none',
    animation: 'tripleSlash',
  },
  {
    id: 'uppercut_slam',
    name: 'Uppercut Slam',
    sequence: ['uppercut', 'heavy'],
    damage: 60,
    effect: 'knockback',
    animation: 'uppercutSlam',
  },
  {
    id: 'sweep_combo',
    name: 'Sweep Combo',
    sequence: ['sweep', 'light', 'heavy'],
    damage: 55,
    effect: 'stun',
    animation: 'sweepCombo',
  },
  {
    id: 'devastator',
    name: 'Devastator',
    sequence: ['light', 'light', 'light', 'heavy'],
    damage: 80,
    effect: 'knockback',
    animation: 'devastator',
  },
  {
    id: 'inferno_strike',
    name: 'Inferno Strike',
    sequence: ['heavy', 'heavy', 'special'],
    damage: 100,
    effect: 'burn',
    animation: 'infernoStrike',
  },
  {
    id: 'freeze_slash',
    name: 'Freeze Slash',
    sequence: ['light', 'special'],
    damage: 40,
    effect: 'freeze',
    animation: 'freezeSlash',
  },
];

export const checkCombo = (moves: ComboMove[]): ComboDefinition | null => {
  // Check from longest to shortest combo
  const sortedCombos = [...COMBO_DEFINITIONS].sort(
    (a, b) => b.sequence.length - a.sequence.length
  );

  for (const combo of sortedCombos) {
    if (moves.length >= combo.sequence.length) {
      const recentMoves = moves.slice(-combo.sequence.length);
      if (recentMoves.every((move, i) => move === combo.sequence[i])) {
        return combo;
      }
    }
  }

  return null;
};

export const COMBO_DECAY_TIME = 1.5; // seconds before combo resets
export const MAX_COMBO_MULTIPLIER = 5.0;
export const COMBO_MULTIPLIER_INCREMENT = 0.1;
