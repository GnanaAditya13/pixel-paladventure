import { useState, useEffect, useCallback } from 'react';
import { GameInput } from '@/types/game';

const DEFAULT_INPUT: GameInput = {
  left: false,
  right: false,
  jump: false,
  attack: false,
  shoot: false,
  heavyAttack: false,
  special: false,
};

export const useGameInput = () => {
  const [input, setInput] = useState<GameInput>(DEFAULT_INPUT);
  const [jumpPressed, setJumpPressed] = useState(false);
  const [attackPressed, setAttackPressed] = useState(false);
  const [shootPressed, setShootPressed] = useState(false);
  const [heavyPressed, setHeavyPressed] = useState(false);
  const [specialPressed, setSpecialPressed] = useState(false);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    switch (e.code) {
      case 'ArrowLeft':
      case 'KeyA':
        setInput(prev => ({ ...prev, left: true }));
        break;
      case 'ArrowRight':
      case 'KeyD':
        setInput(prev => ({ ...prev, right: true }));
        break;
      case 'Space':
      case 'ArrowUp':
      case 'KeyW':
        e.preventDefault();
        if (!jumpPressed) {
          setInput(prev => ({ ...prev, jump: true }));
          setJumpPressed(true);
        }
        break;
      case 'KeyJ':
      case 'KeyZ':
        if (!attackPressed) {
          setInput(prev => ({ ...prev, attack: true }));
          setAttackPressed(true);
        }
        break;
      case 'KeyK':
      case 'KeyX':
        if (!shootPressed) {
          setInput(prev => ({ ...prev, shoot: true }));
          setShootPressed(true);
        }
        break;
      case 'KeyH':
      case 'KeyC':
        if (!heavyPressed) {
          setInput(prev => ({ ...prev, heavyAttack: true }));
          setHeavyPressed(true);
        }
        break;
      case 'KeyE':
      case 'KeyV':
        if (!specialPressed) {
          setInput(prev => ({ ...prev, special: true }));
          setSpecialPressed(true);
        }
        break;
    }
  }, [jumpPressed, attackPressed, shootPressed, heavyPressed, specialPressed]);

  const handleKeyUp = useCallback((e: KeyboardEvent) => {
    switch (e.code) {
      case 'ArrowLeft':
      case 'KeyA':
        setInput(prev => ({ ...prev, left: false }));
        break;
      case 'ArrowRight':
      case 'KeyD':
        setInput(prev => ({ ...prev, right: false }));
        break;
      case 'Space':
      case 'ArrowUp':
      case 'KeyW':
        setInput(prev => ({ ...prev, jump: false }));
        setJumpPressed(false);
        break;
      case 'KeyJ':
      case 'KeyZ':
        setInput(prev => ({ ...prev, attack: false }));
        setAttackPressed(false);
        break;
      case 'KeyK':
      case 'KeyX':
        setInput(prev => ({ ...prev, shoot: false }));
        setShootPressed(false);
        break;
      case 'KeyH':
      case 'KeyC':
        setInput(prev => ({ ...prev, heavyAttack: false }));
        setHeavyPressed(false);
        break;
      case 'KeyE':
      case 'KeyV':
        setInput(prev => ({ ...prev, special: false }));
        setSpecialPressed(false);
        break;
    }
  }, []);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [handleKeyDown, handleKeyUp]);

  const resetInput = useCallback(() => {
    setInput(DEFAULT_INPUT);
    setJumpPressed(false);
    setAttackPressed(false);
    setShootPressed(false);
    setHeavyPressed(false);
    setSpecialPressed(false);
  }, []);

  return { input, resetInput };
};
