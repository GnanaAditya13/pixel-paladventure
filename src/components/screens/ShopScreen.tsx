import React, { useState } from 'react';
import { Player, ShopItem } from '@/types/game';
import { SHOP_ITEMS, getItemsByType } from '@/data/shopItems';
import { toast } from 'sonner';

interface ShopScreenProps {
  player: Player;
  onPurchase: (item: ShopItem) => void;
  onBack: () => void;
}

export const ShopScreen: React.FC<ShopScreenProps> = ({ player, onPurchase, onBack }) => {
  const [selectedCategory, setSelectedCategory] = useState<ShopItem['type']>('weapon');
  const [selectedItem, setSelectedItem] = useState<ShopItem | null>(null);

  const categories: { type: ShopItem['type']; label: string; icon: string }[] = [
    { type: 'weapon', label: 'Weapons', icon: '⚔️' },
    { type: 'armor', label: 'Armor', icon: '🛡️' },
    { type: 'consumable', label: 'Items', icon: '🧪' },
    { type: 'upgrade', label: 'Upgrades', icon: '⬆️' },
    { type: 'special', label: 'Skills', icon: '✨' },
  ];

  const items = getItemsByType(selectedCategory);

  const handlePurchase = (item: ShopItem) => {
    if (player.coins < item.price) {
      toast.error('Not enough coins!');
      return;
    }

    if (player.ownedItems.includes(item.id) && item.type !== 'consumable') {
      toast.error('Already owned!');
      return;
    }

    onPurchase(item);
    toast.success(`Purchased ${item.name}!`);
  };

  const isOwned = (item: ShopItem) => 
    player.ownedItems.includes(item.id) && item.type !== 'consumable';

  const canAfford = (item: ShopItem) => player.coins >= item.price;

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background/95 to-primary/10 p-4">
      {/* Header */}
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <button onClick={onBack} className="pixel-button text-sm px-4 py-2">
            ← BACK
          </button>
          <h1 className="text-2xl font-pixel text-primary text-shadow-pixel">SHOP</h1>
          <div className="pixel-panel px-4 py-2 flex items-center gap-2">
            <span className="text-xl animate-coin-spin">🪙</span>
            <span className="text-lg font-pixel text-coin">{player.coins}</span>
          </div>
        </div>

        {/* Category tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {categories.map(cat => (
            <button
              key={cat.type}
              onClick={() => setSelectedCategory(cat.type)}
              className={`pixel-panel px-4 py-2 flex items-center gap-2 transition-all ${
                selectedCategory === cat.type ? 'border-primary glow-green scale-105' : 'hover:scale-105'
              }`}
            >
              <span className="text-lg">{cat.icon}</span>
              <span className="text-xs font-pixel">{cat.label}</span>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Items grid */}
          <div className="md:col-span-2 grid grid-cols-2 sm:grid-cols-3 gap-4">
            {items.map(item => (
              <button
                key={item.id}
                onClick={() => setSelectedItem(item)}
                className={`pixel-panel p-4 text-left transition-all hover:scale-105 ${
                  selectedItem?.id === item.id ? 'border-primary glow-green' : ''
                } ${isOwned(item) ? 'opacity-60' : ''}`}
              >
                <div className="text-3xl mb-2">{item.icon}</div>
                <div className="text-sm font-pixel text-foreground truncate">{item.name}</div>
                <div className="flex items-center gap-1 mt-2">
                  <span className="text-xs">🪙</span>
                  <span className={`text-xs font-pixel ${canAfford(item) ? 'text-coin' : 'text-destructive'}`}>
                    {item.price}
                  </span>
                </div>
                {isOwned(item) && (
                  <div className="text-[10px] font-pixel text-primary mt-1">OWNED</div>
                )}
              </button>
            ))}
          </div>

          {/* Item details */}
          <div className="pixel-panel p-6">
            {selectedItem ? (
              <>
                <div className="text-center mb-4">
                  <div className="text-5xl mb-3">{selectedItem.icon}</div>
                  <h2 className="text-lg font-pixel text-foreground">{selectedItem.name}</h2>
                  <p className="text-sm font-retro text-muted-foreground mt-2">
                    {selectedItem.description}
                  </p>
                </div>

                <div className="pixel-panel p-3 mb-4 bg-muted/50">
                  <div className="text-xs font-retro text-muted-foreground mb-1">Effect</div>
                  {selectedItem.effect.stat && (
                    <div className="text-sm font-pixel text-primary">
                      +{selectedItem.effect.value} {selectedItem.effect.stat.toUpperCase()}
                    </div>
                  )}
                  {selectedItem.effect.specialAbility && (
                    <div className="text-sm font-pixel text-secondary">
                      🌟 {selectedItem.effect.specialAbility.toUpperCase()}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">🪙</span>
                    <span className={`text-xl font-pixel ${canAfford(selectedItem) ? 'text-coin' : 'text-destructive'}`}>
                      {selectedItem.price}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => handlePurchase(selectedItem)}
                  disabled={!canAfford(selectedItem) || isOwned(selectedItem)}
                  className={`w-full ${
                    isOwned(selectedItem)
                      ? 'pixel-panel text-muted-foreground cursor-not-allowed'
                      : canAfford(selectedItem)
                      ? 'pixel-button'
                      : 'pixel-button-danger cursor-not-allowed'
                  }`}
                >
                  {isOwned(selectedItem) ? 'OWNED' : canAfford(selectedItem) ? 'PURCHASE' : 'NEED MORE COINS'}
                </button>
              </>
            ) : (
              <div className="text-center text-muted-foreground font-retro">
                <div className="text-4xl mb-4">🛒</div>
                <p>Select an item to view details</p>
              </div>
            )}
          </div>
        </div>

        {/* Owned items preview */}
        <div className="mt-8 pixel-panel p-4">
          <h3 className="text-sm font-pixel text-foreground mb-3">Your Equipment</h3>
          <div className="flex flex-wrap gap-2">
            {player.ownedItems.length > 0 ? (
              player.ownedItems.map(itemId => {
                const item = SHOP_ITEMS.find(i => i.id === itemId);
                return item ? (
                  <div key={itemId} className="pixel-panel p-2 text-center" title={item.name}>
                    <span className="text-xl">{item.icon}</span>
                  </div>
                ) : null;
              })
            ) : (
              <p className="text-sm font-retro text-muted-foreground">No items owned yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
