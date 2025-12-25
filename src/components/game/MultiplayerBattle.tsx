import React, { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Player } from '@/types/game';

interface Position {
  x: number;
  y: number;
}

interface MultiplayerBattleProps {
  roomId: string;
  player: Player;
  isHost: boolean;
  onExit: () => void;
  onWin: () => void;
  onLose: () => void;
}

interface GameRoom {
  id: string;
  host_id: string;
  host_username: string;
  guest_id: string | null;
  guest_username: string | null;
  status: string;
  host_health: number;
  guest_health: number;
  host_position: Position | null;
  guest_position: Position | null;
  winner_id: string | null;
}

const ARENA_WIDTH = 800;
const ARENA_HEIGHT = 400;
const PLAYER_SIZE = 48;
const MOVE_SPEED = 5;
const JUMP_FORCE = -12;
const GRAVITY = 0.5;
const ATTACK_COOLDOWN = 500;
const ATTACK_RANGE = 60;
const ATTACK_DAMAGE = 10;

export const MultiplayerBattle: React.FC<MultiplayerBattleProps> = ({
  roomId,
  player,
  isHost,
  onExit,
  onWin,
  onLose,
}) => {
  const [room, setRoom] = useState<GameRoom | null>(null);
  const [myPosition, setMyPosition] = useState<Position>(
    isHost ? { x: 100, y: 300 } : { x: 650, y: 300 }
  );
  const [myVelocity, setMyVelocity] = useState({ x: 0, y: 0 });
  const [isGrounded, setIsGrounded] = useState(true);
  const [isFacingRight, setIsFacingRight] = useState(isHost);
  const [isAttacking, setIsAttacking] = useState(false);
  const [canAttack, setCanAttack] = useState(true);
  const [keys, setKeys] = useState({ left: false, right: false, jump: false, attack: false });
  const [gameOver, setGameOver] = useState(false);
  const [winner, setWinner] = useState<string | null>(null);

  const lastUpdateRef = useRef(Date.now());
  const animationFrameRef = useRef<number>();

  // Subscribe to room updates
  useEffect(() => {
    const channel = supabase
      .channel(`battle-${roomId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'game_rooms',
          filter: `id=eq.${roomId}`,
        },
        (payload) => {
          if (payload.new) {
            const newRoom = payload.new as Record<string, unknown>;
            const typedRoom: GameRoom = {
              id: newRoom.id as string,
              host_id: newRoom.host_id as string,
              host_username: newRoom.host_username as string,
              guest_id: newRoom.guest_id as string | null,
              guest_username: newRoom.guest_username as string | null,
              status: newRoom.status as string,
              host_health: newRoom.host_health as number,
              guest_health: newRoom.guest_health as number,
              host_position: newRoom.host_position as Position | null,
              guest_position: newRoom.guest_position as Position | null,
              winner_id: newRoom.winner_id as string | null,
            };
            setRoom(typedRoom);

            // Check for game over
            if (typedRoom.status === 'finished' && typedRoom.winner_id) {
              setGameOver(true);
              setWinner(typedRoom.winner_id);
            }
          }
        }
      )
      .subscribe();

    // Fetch initial room state
    const fetchRoom = async () => {
      const { data } = await supabase
        .from('game_rooms')
        .select('*')
        .eq('id', roomId)
        .single();
      
      if (data) {
        const typedRoom: GameRoom = {
          ...data,
          host_position: data.host_position as unknown as Position | null,
          guest_position: data.guest_position as unknown as Position | null,
        };
        setRoom(typedRoom);
      }
    };
    fetchRoom();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [roomId]);

  // Handle keyboard input
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameOver) return;
      
      switch (e.key.toLowerCase()) {
        case 'a':
        case 'arrowleft':
          setKeys(prev => ({ ...prev, left: true }));
          setIsFacingRight(false);
          break;
        case 'd':
        case 'arrowright':
          setKeys(prev => ({ ...prev, right: true }));
          setIsFacingRight(true);
          break;
        case 'w':
        case 'arrowup':
        case ' ':
          setKeys(prev => ({ ...prev, jump: true }));
          break;
        case 'j':
        case 'enter':
          setKeys(prev => ({ ...prev, attack: true }));
          break;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      switch (e.key.toLowerCase()) {
        case 'a':
        case 'arrowleft':
          setKeys(prev => ({ ...prev, left: false }));
          break;
        case 'd':
        case 'arrowright':
          setKeys(prev => ({ ...prev, right: false }));
          break;
        case 'w':
        case 'arrowup':
        case ' ':
          setKeys(prev => ({ ...prev, jump: false }));
          break;
        case 'j':
        case 'enter':
          setKeys(prev => ({ ...prev, attack: false }));
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [gameOver]);

  // Attack logic
  const performAttack = useCallback(async () => {
    if (!canAttack || !room || gameOver) return;

    setIsAttacking(true);
    setCanAttack(false);

    // Check if opponent is in range
    const opponentPos = isHost ? room.guest_position : room.host_position;
    if (opponentPos) {
      const distance = Math.abs(myPosition.x - opponentPos.x);
      const yDiff = Math.abs(myPosition.y - opponentPos.y);
      
      if (distance < ATTACK_RANGE && yDiff < PLAYER_SIZE) {
        // Deal damage
        const opponentHealth = isHost ? room.guest_health : room.host_health;
        const newHealth = Math.max(0, opponentHealth - ATTACK_DAMAGE);
        
        const updateField = isHost ? 'guest_health' : 'host_health';
        
        if (newHealth <= 0) {
          // Game over - we win
          await supabase
            .from('game_rooms')
            .update({
              [updateField]: 0,
              status: 'finished',
              winner_id: player.id,
            })
            .eq('id', roomId);
        } else {
          await supabase
            .from('game_rooms')
            .update({ [updateField]: newHealth })
            .eq('id', roomId);
        }
      }
    }

    setTimeout(() => setIsAttacking(false), 200);
    setTimeout(() => setCanAttack(true), ATTACK_COOLDOWN);
  }, [canAttack, room, myPosition, isHost, roomId, player.id, gameOver]);

  // Game loop
  useEffect(() => {
    if (gameOver) return;

    const gameLoop = () => {
      const now = Date.now();
      const deltaTime = (now - lastUpdateRef.current) / 16.67; // Normalize to 60fps
      lastUpdateRef.current = now;

      setMyPosition(prev => {
        let newX = prev.x;
        let newY = prev.y;
        let newVelY = myVelocity.y;

        // Horizontal movement
        if (keys.left) newX -= MOVE_SPEED * deltaTime;
        if (keys.right) newX += MOVE_SPEED * deltaTime;

        // Jumping
        if (keys.jump && isGrounded) {
          newVelY = JUMP_FORCE;
          setIsGrounded(false);
        }

        // Apply gravity
        newVelY += GRAVITY * deltaTime;
        newY += newVelY * deltaTime;

        // Ground collision
        if (newY >= ARENA_HEIGHT - PLAYER_SIZE) {
          newY = ARENA_HEIGHT - PLAYER_SIZE;
          newVelY = 0;
          setIsGrounded(true);
        }

        // Boundary collision
        newX = Math.max(0, Math.min(ARENA_WIDTH - PLAYER_SIZE, newX));

        setMyVelocity(prev => ({ ...prev, y: newVelY }));

        return { x: newX, y: newY };
      });

      // Attack
      if (keys.attack) {
        performAttack();
      }

      animationFrameRef.current = requestAnimationFrame(gameLoop);
    };

    animationFrameRef.current = requestAnimationFrame(gameLoop);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [keys, isGrounded, myVelocity.y, performAttack, gameOver]);

  // Sync position to server
  useEffect(() => {
    if (gameOver) return;

    const syncInterval = setInterval(async () => {
      const updateField = isHost ? 'host_position' : 'guest_position';
      await supabase
        .from('game_rooms')
        .update({ [updateField]: myPosition })
        .eq('id', roomId);
    }, 50); // 20 updates per second

    return () => clearInterval(syncInterval);
  }, [myPosition, isHost, roomId, gameOver]);

  // Handle game over
  useEffect(() => {
    if (gameOver && winner) {
      if (winner === player.id) {
        setTimeout(onWin, 2000);
      } else {
        setTimeout(onLose, 2000);
      }
    }
  }, [gameOver, winner, player.id, onWin, onLose]);

  const myHealth = isHost ? room?.host_health ?? 100 : room?.guest_health ?? 100;
  const opponentHealth = isHost ? room?.guest_health ?? 100 : room?.host_health ?? 100;
  const opponentPosition = isHost ? room?.guest_position : room?.host_position;
  const opponentName = isHost ? room?.guest_username : room?.host_username;

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      {/* HUD */}
      <div className="w-full max-w-4xl mb-4 flex justify-between items-center">
        {/* My health */}
        <div className="flex items-center gap-2">
          <span className="text-sm font-pixel text-foreground">{player.username}</span>
          <div className="w-40 h-4 bg-muted rounded overflow-hidden border-2 border-border">
            <div 
              className="h-full bg-primary transition-all duration-200"
              style={{ width: `${myHealth}%` }}
            />
          </div>
          <span className="text-xs font-retro text-muted-foreground">{myHealth}%</span>
        </div>

        <span className="text-xl font-pixel text-primary">VS</span>

        {/* Opponent health */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-retro text-muted-foreground">{opponentHealth}%</span>
          <div className="w-40 h-4 bg-muted rounded overflow-hidden border-2 border-border">
            <div 
              className="h-full bg-destructive transition-all duration-200"
              style={{ width: `${opponentHealth}%` }}
            />
          </div>
          <span className="text-sm font-pixel text-foreground">{opponentName}</span>
        </div>
      </div>

      {/* Arena */}
      <div 
        className="relative bg-muted border-4 border-border rounded-lg overflow-hidden"
        style={{ width: ARENA_WIDTH, height: ARENA_HEIGHT }}
      >
        {/* Ground */}
        <div className="absolute bottom-0 left-0 right-0 h-2 bg-primary/30" />

        {/* My player */}
        <div
          className="absolute transition-transform duration-50"
          style={{
            left: myPosition.x,
            top: myPosition.y,
            width: PLAYER_SIZE,
            height: PLAYER_SIZE,
            transform: `scaleX(${isFacingRight ? 1 : -1})`,
          }}
        >
          <svg width={PLAYER_SIZE} height={PLAYER_SIZE} viewBox="0 0 48 48">
            <rect x="16" y="4" width="16" height="10" fill="#3d2314" />
            <rect x="16" y="12" width="16" height="12" fill="#f4c89a" />
            <rect x="18" y="16" width="4" height="4" fill="#2d1810" />
            <rect x="26" y="16" width="4" height="4" fill="#2d1810" />
            <rect x="14" y="24" width="20" height="14" fill="#2563eb" />
            <rect x="16" y="36" width="6" height="10" fill="#1e40af" />
            <rect x="26" y="36" width="6" height="10" fill="#1e40af" />
            {isAttacking && (
              <rect x="34" y="26" width="14" height="4" fill="#fbbf24" className="animate-pulse" />
            )}
          </svg>
        </div>

        {/* Opponent */}
        {opponentPosition && (
          <div
            className="absolute transition-all duration-100"
            style={{
              left: opponentPosition.x,
              top: opponentPosition.y,
              width: PLAYER_SIZE,
              height: PLAYER_SIZE,
              transform: `scaleX(${opponentPosition.x < myPosition.x ? 1 : -1})`,
            }}
          >
            <svg width={PLAYER_SIZE} height={PLAYER_SIZE} viewBox="0 0 48 48">
              <rect x="16" y="4" width="16" height="10" fill="#5c2d14" />
              <rect x="16" y="12" width="16" height="12" fill="#d4a87a" />
              <rect x="18" y="16" width="4" height="4" fill="#2d1810" />
              <rect x="26" y="16" width="4" height="4" fill="#2d1810" />
              <rect x="14" y="24" width="20" height="14" fill="#dc2626" />
              <rect x="16" y="36" width="6" height="10" fill="#b91c1c" />
              <rect x="26" y="36" width="6" height="10" fill="#b91c1c" />
            </svg>
          </div>
        )}

        {/* Game Over Overlay */}
        {gameOver && (
          <div className="absolute inset-0 bg-background/80 flex items-center justify-center">
            <div className="text-center">
              <h2 className={`text-4xl font-pixel mb-4 ${winner === player.id ? 'text-primary' : 'text-destructive'}`}>
                {winner === player.id ? 'VICTORY!' : 'DEFEAT!'}
              </h2>
              <p className="text-sm font-retro text-muted-foreground">
                Returning to lobby...
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Controls hint */}
      <div className="mt-4 flex gap-6 text-xs font-retro text-muted-foreground">
        <span>A/D or ←/→ : Move</span>
        <span>W/↑/Space : Jump</span>
        <span>J/Enter : Attack</span>
      </div>

      {/* Exit button */}
      {!gameOver && (
        <button
          onClick={onExit}
          className="mt-4 pixel-button-danger text-sm"
        >
          FORFEIT
        </button>
      )}
    </div>
  );
};
