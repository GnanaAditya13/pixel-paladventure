import { useState, useEffect, useCallback } from 'react';
import { GameInput } from '@/types/game';

const DEFAULT_INPUT: GameInput = {
  left: false,
  right: false,
  jump: false,
  attack: false,
  shoot: false,
};

export const useGameInput = () => {
  const [input, setInput] = useState<GameInput>(DEFAULT_INPUT);
  const [jumpPressed, setJumpPressed] = useState(false);
  const [attackPressed, setAttackPressed] = useState(false);
  const [shootPressed, setShootPressed] = useState(false);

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
    }
  }, [jumpPressed, attackPressed, shootPressed]);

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
  }, []);

  return { input, resetInput };
};
