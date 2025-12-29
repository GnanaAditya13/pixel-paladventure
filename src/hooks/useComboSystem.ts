import { useState, useCallback, useRef } from 'react';
import { ComboState, ComboMove, ComboDefinition } from '@/types/game';
import { checkCombo, COMBO_DECAY_TIME, MAX_COMBO_MULTIPLIER, COMBO_MULTIPLIER_INCREMENT } from '@/data/combos';

const INITIAL_COMBO_STATE: ComboState = {
  currentCombo: [],
  comboCount: 0,
  comboTimer: 0,
  lastAttackTime: 0,
  specialReady: false,
  specialMeter: 0,
  maxSpecialMeter: 100,
  damageMultiplier: 1.0,
};

export const useComboSystem = () => {
  const [comboState, setComboState] = useState<ComboState>(INITIAL_COMBO_STATE);
  const lastHitRef = useRef<number>(0);

  const addMove = useCallback((move: ComboMove): ComboDefinition | null => {
    const now = Date.now();
    const timeSinceLastHit = (now - lastHitRef.current) / 1000;
    lastHitRef.current = now;

    let newCombo: ComboMove[];
    let newCount: number;
    let newMultiplier: number;

    // Check if combo should reset
    if (timeSinceLastHit > COMBO_DECAY_TIME) {
      newCombo = [move];
      newCount = 1;
      newMultiplier = 1.0;
    } else {
      newCombo = [...comboState.currentCombo, move];
      newCount = comboState.comboCount + 1;
      newMultiplier = Math.min(
        MAX_COMBO_MULTIPLIER,
        comboState.damageMultiplier + COMBO_MULTIPLIER_INCREMENT
      );
    }

    // Check for combo match
    const matchedCombo = checkCombo(newCombo);

    // Build special meter
    const specialGain = matchedCombo ? 15 : 5;
    const newSpecialMeter = Math.min(
      comboState.maxSpecialMeter,
      comboState.specialMeter + specialGain
    );

    setComboState({
      currentCombo: newCombo.slice(-6), // Keep last 6 moves
      comboCount: newCount,
      comboTimer: COMBO_DECAY_TIME,
      lastAttackTime: now,
      specialReady: newSpecialMeter >= comboState.maxSpecialMeter,
      specialMeter: newSpecialMeter,
      maxSpecialMeter: comboState.maxSpecialMeter,
      damageMultiplier: newMultiplier,
    });

    return matchedCombo;
  }, [comboState]);

  const useSpecial = useCallback((): boolean => {
    if (comboState.specialMeter >= comboState.maxSpecialMeter) {
      setComboState(prev => ({
        ...prev,
        specialMeter: 0,
        specialReady: false,
      }));
      return true;
    }
    return false;
  }, [comboState.specialMeter, comboState.maxSpecialMeter]);

  const updateTimer = useCallback((deltaTime: number) => {
    setComboState(prev => {
      if (prev.comboTimer <= 0) return prev;
      
      const newTimer = prev.comboTimer - deltaTime;
      if (newTimer <= 0) {
        return {
          ...prev,
          currentCombo: [],
          comboCount: 0,
          comboTimer: 0,
          damageMultiplier: 1.0,
        };
      }
      return { ...prev, comboTimer: newTimer };
    });
  }, []);

  const resetCombo = useCallback(() => {
    setComboState(INITIAL_COMBO_STATE);
    lastHitRef.current = 0;
  }, []);

  const addSpecialMeter = useCallback((amount: number) => {
    setComboState(prev => ({
      ...prev,
      specialMeter: Math.min(prev.maxSpecialMeter, prev.specialMeter + amount),
      specialReady: prev.specialMeter + amount >= prev.maxSpecialMeter,
    }));
  }, []);

  return {
    comboState,
    addMove,
    useSpecial,
    updateTimer,
    resetCombo,
    addSpecialMeter,
  };
};
