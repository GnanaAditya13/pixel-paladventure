import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface GameRoom {
  id: string;
  host_id: string;
  host_username: string;
  guest_id: string | null;
  guest_username: string | null;
  status: 'waiting' | 'playing' | 'finished';
  host_ready: boolean;
  guest_ready: boolean;
  winner_id: string | null;
  host_health: number;
  guest_health: number;
  host_position: { x: number; y: number } | null;
  guest_position: { x: number; y: number } | null;
  created_at: string;
  updated_at: string;
}

interface Position {
  x: number;
  y: number;
}

export const useGameRooms = (playerId: string, username: string) => {
  const [rooms, setRooms] = useState<GameRoom[]>([]);
  const [currentRoom, setCurrentRoom] = useState<GameRoom | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Fetch available rooms (waiting for players)
  const fetchRooms = useCallback(async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('game_rooms')
        .select('*')
        .eq('status', 'waiting')
        .is('guest_id', null)
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      // Type assertion for the JSON position fields
      const typedRooms = (data || []).map(room => ({
        ...room,
        status: room.status as 'waiting' | 'playing' | 'finished',
        host_position: room.host_position as unknown as Position | null,
        guest_position: room.guest_position as unknown as Position | null,
      }));
      
      setRooms(typedRooms);
    } catch (error) {
      console.error('Error fetching rooms:', error);
      toast.error('Failed to fetch game rooms');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Create a new room
  const createRoom = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('game_rooms')
        .insert({
          host_id: playerId,
          host_username: username,
        })
        .select()
        .single();

      if (error) throw error;
      
      const typedRoom: GameRoom = {
        ...data,
        status: data.status as 'waiting' | 'playing' | 'finished',
        host_position: data.host_position as unknown as Position | null,
        guest_position: data.guest_position as unknown as Position | null,
      };
      
      setCurrentRoom(typedRoom);
      toast.success('Room created! Waiting for opponent...');
      return typedRoom;
    } catch (error) {
      console.error('Error creating room:', error);
      toast.error('Failed to create room');
      return null;
    }
  }, [playerId, username]);

  // Join an existing room
  const joinRoom = useCallback(async (roomId: string) => {
    try {
      const { data, error } = await supabase
        .from('game_rooms')
        .update({
          guest_id: playerId,
          guest_username: username,
        })
        .eq('id', roomId)
        .eq('status', 'waiting')
        .is('guest_id', null)
        .select()
        .single();

      if (error) throw error;
      
      const typedRoom: GameRoom = {
        ...data,
        status: data.status as 'waiting' | 'playing' | 'finished',
        host_position: data.host_position as unknown as Position | null,
        guest_position: data.guest_position as unknown as Position | null,
      };
      
      setCurrentRoom(typedRoom);
      toast.success('Joined room!');
      return typedRoom;
    } catch (error) {
      console.error('Error joining room:', error);
      toast.error('Failed to join room');
      return null;
    }
  }, [playerId, username]);

  // Set ready status
  const setReady = useCallback(async (isReady: boolean) => {
    if (!currentRoom) return;

    const isHost = currentRoom.host_id === playerId;
    const updateField = isHost ? 'host_ready' : 'guest_ready';

    try {
      const { data, error } = await supabase
        .from('game_rooms')
        .update({ [updateField]: isReady })
        .eq('id', currentRoom.id)
        .select()
        .single();

      if (error) throw error;
      
      const typedRoom: GameRoom = {
        ...data,
        status: data.status as 'waiting' | 'playing' | 'finished',
        host_position: data.host_position as unknown as Position | null,
        guest_position: data.guest_position as unknown as Position | null,
      };
      
      setCurrentRoom(typedRoom);
    } catch (error) {
      console.error('Error setting ready:', error);
      toast.error('Failed to update ready status');
    }
  }, [currentRoom, playerId]);

  // Start the game (when both players ready)
  const startGame = useCallback(async () => {
    if (!currentRoom) return;

    try {
      const { data, error } = await supabase
        .from('game_rooms')
        .update({ status: 'playing' })
        .eq('id', currentRoom.id)
        .select()
        .single();

      if (error) throw error;
      
      const typedRoom: GameRoom = {
        ...data,
        status: data.status as 'waiting' | 'playing' | 'finished',
        host_position: data.host_position as unknown as Position | null,
        guest_position: data.guest_position as unknown as Position | null,
      };
      
      setCurrentRoom(typedRoom);
    } catch (error) {
      console.error('Error starting game:', error);
      toast.error('Failed to start game');
    }
  }, [currentRoom]);

  // Update player position
  const updatePosition = useCallback(async (position: Position) => {
    if (!currentRoom) return;

    const isHost = currentRoom.host_id === playerId;
    const updateField = isHost ? 'host_position' : 'guest_position';

    try {
      await supabase
        .from('game_rooms')
        .update({ [updateField]: position })
        .eq('id', currentRoom.id);
    } catch (error) {
      console.error('Error updating position:', error);
    }
  }, [currentRoom, playerId]);

  // Update player health
  const updateHealth = useCallback(async (health: number) => {
    if (!currentRoom) return;

    const isHost = currentRoom.host_id === playerId;
    const updateField = isHost ? 'host_health' : 'guest_health';

    try {
      await supabase
        .from('game_rooms')
        .update({ [updateField]: health })
        .eq('id', currentRoom.id);
    } catch (error) {
      console.error('Error updating health:', error);
    }
  }, [currentRoom, playerId]);

  // End game with winner
  const endGame = useCallback(async (winnerId: string) => {
    if (!currentRoom) return;

    try {
      const { error } = await supabase
        .from('game_rooms')
        .update({
          status: 'finished',
          winner_id: winnerId,
        })
        .eq('id', currentRoom.id);

      if (error) throw error;
    } catch (error) {
      console.error('Error ending game:', error);
      toast.error('Failed to end game');
    }
  }, [currentRoom]);

  // Leave room
  const leaveRoom = useCallback(async () => {
    if (!currentRoom) return;

    const isHost = currentRoom.host_id === playerId;

    try {
      if (isHost) {
        // If host leaves, delete the room
        await supabase
          .from('game_rooms')
          .delete()
          .eq('id', currentRoom.id);
      } else {
        // If guest leaves, just remove them from the room
        await supabase
          .from('game_rooms')
          .update({
            guest_id: null,
            guest_username: null,
            guest_ready: false,
          })
          .eq('id', currentRoom.id);
      }
      
      setCurrentRoom(null);
      toast.success('Left room');
    } catch (error) {
      console.error('Error leaving room:', error);
      toast.error('Failed to leave room');
    }
  }, [currentRoom, playerId]);

  // Subscribe to room changes
  useEffect(() => {
    if (!currentRoom) return;

    const channel = supabase
      .channel(`room-${currentRoom.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'game_rooms',
          filter: `id=eq.${currentRoom.id}`,
        },
        (payload) => {
          if (payload.eventType === 'DELETE') {
            setCurrentRoom(null);
            toast.info('Room was closed');
          } else if (payload.new) {
            const newRoom = payload.new as Record<string, unknown>;
            const typedRoom: GameRoom = {
              id: newRoom.id as string,
              host_id: newRoom.host_id as string,
              host_username: newRoom.host_username as string,
              guest_id: newRoom.guest_id as string | null,
              guest_username: newRoom.guest_username as string | null,
              status: newRoom.status as 'waiting' | 'playing' | 'finished',
              host_ready: newRoom.host_ready as boolean,
              guest_ready: newRoom.guest_ready as boolean,
              winner_id: newRoom.winner_id as string | null,
              host_health: newRoom.host_health as number,
              guest_health: newRoom.guest_health as number,
              host_position: newRoom.host_position as Position | null,
              guest_position: newRoom.guest_position as Position | null,
              created_at: newRoom.created_at as string,
              updated_at: newRoom.updated_at as string,
            };
            setCurrentRoom(typedRoom);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [currentRoom?.id]);

  // Subscribe to available rooms list
  useEffect(() => {
    const channel = supabase
      .channel('available-rooms')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'game_rooms',
        },
        () => {
          fetchRooms();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchRooms]);

  return {
    rooms,
    currentRoom,
    isLoading,
    fetchRooms,
    createRoom,
    joinRoom,
    setReady,
    startGame,
    updatePosition,
    updateHealth,
    endGame,
    leaveRoom,
    isHost: currentRoom?.host_id === playerId,
    isGuest: currentRoom?.guest_id === playerId,
  };
};
