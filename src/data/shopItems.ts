import { ShopItem } from '@/types/game';

export const SHOP_ITEMS: ShopItem[] = [
  // Weapons
  {
    id: 'iron_sword',
    name: 'Iron Sword',
    description: 'A sturdy iron blade. +10 Attack Power',
    price: 500,
    type: 'weapon',
    effect: { stat: 'attackPower', value: 10 },
    icon: '⚔️',
  },
  {
    id: 'flame_blade',
    name: 'Flame Blade',
    description: 'Burns enemies on hit. +20 Attack Power',
    price: 1200,
    type: 'weapon',
    effect: { stat: 'attackPower', value: 20, specialAbility: 'burn' },
    icon: '🔥',
  },
  {
    id: 'thunder_sword',
    name: 'Thunder Sword',
    description: 'Stuns enemies. +25 Attack Power',
    price: 2000,
    type: 'weapon',
    effect: { stat: 'attackPower', value: 25, specialAbility: 'stun' },
    icon: '⚡',
  },
  {
    id: 'legendary_blade',
    name: 'Legendary Blade',
    description: 'The hero\'s ultimate weapon. +50 Attack Power',
    price: 5000,
    type: 'weapon',
    effect: { stat: 'attackPower', value: 50 },
    icon: '🗡️',
  },

  // Armor
  {
    id: 'leather_armor',
    name: 'Leather Armor',
    description: 'Basic protection. +10 Defense',
    price: 400,
    type: 'armor',
    effect: { stat: 'defense', value: 10 },
    icon: '🛡️',
  },
  {
    id: 'chain_mail',
    name: 'Chain Mail',
    description: 'Linked metal rings. +20 Defense',
    price: 1000,
    type: 'armor',
    effect: { stat: 'defense', value: 20 },
    icon: '🔗',
  },
  {
    id: 'dragon_armor',
    name: 'Dragon Armor',
    description: 'Forged from dragon scales. +40 Defense',
    price: 3000,
    type: 'armor',
    effect: { stat: 'defense', value: 40 },
    icon: '🐉',
  },

  // Consumables
  {
    id: 'health_potion',
    name: 'Health Potion',
    description: 'Restores 50 HP',
    price: 100,
    type: 'consumable',
    effect: { stat: 'health', value: 50 },
    icon: '❤️',
    maxQuantity: 5,
  },
  {
    id: 'super_potion',
    name: 'Super Potion',
    description: 'Fully restores HP',
    price: 300,
    type: 'consumable',
    effect: { stat: 'health', value: 999 },
    icon: '💗',
    maxQuantity: 3,
  },
  {
    id: 'energy_drink',
    name: 'Energy Drink',
    description: 'Fills special meter',
    price: 200,
    type: 'consumable',
    effect: { stat: 'maxHealth', value: 100, specialAbility: 'fillSpecial' },
    icon: '⚡',
    maxQuantity: 3,
  },

  // Upgrades
  {
    id: 'heart_container',
    name: 'Heart Container',
    description: 'Permanently +25 Max HP',
    price: 800,
    type: 'upgrade',
    effect: { stat: 'maxHealth', value: 25 },
    icon: '💖',
  },
  {
    id: 'combo_ring',
    name: 'Combo Ring',
    description: 'Extends combo timer. +0.5x combo multiplier',
    price: 1500,
    type: 'upgrade',
    effect: { stat: 'comboMultiplier', value: 0.5 },
    icon: '💫',
  },
  {
    id: 'speed_boots',
    name: 'Speed Boots',
    description: 'Move faster. +15% speed',
    price: 1200,
    type: 'upgrade',
    effect: { stat: 'speed', value: 15 },
    icon: '👟',
  },

  // Special abilities
  {
    id: 'double_jump',
    name: 'Double Jump',
    description: 'Unlock the ability to jump again mid-air',
    price: 600,
    type: 'special',
    effect: { specialAbility: 'doubleJump' },
    icon: '🦘',
  },
  {
    id: 'dash_attack',
    name: 'Dash Attack',
    description: 'Unlock a quick dash attack',
    price: 1000,
    type: 'special',
    effect: { specialAbility: 'dash' },
    icon: '💨',
  },
  {
    id: 'spin_attack',
    name: 'Spin Attack',
    description: 'Unlock a powerful spin attack',
    price: 1500,
    type: 'special',
    effect: { specialAbility: 'spin' },
    icon: '🌀',
  },
];

export const getItemById = (id: string): ShopItem | undefined => {
  return SHOP_ITEMS.find(item => item.id === id);
};

export const getItemsByType = (type: ShopItem['type']): ShopItem[] => {
  return SHOP_ITEMS.filter(item => item.type === type);
};
