import React, { useEffect, forwardRef } from 'react';
import { useGameRooms } from '@/hooks/useGameRooms';
import { Player } from '@/types/game';

interface MultiplayerLobbyProps {
  player: Player;
  onStartBattle: (roomId: string, isHost: boolean) => void;
  onBack: () => void;
}

export const MultiplayerLobby = forwardRef<HTMLDivElement, MultiplayerLobbyProps>(({
  player,
  onStartBattle,
  onBack,
}, ref) => {
  const {
    rooms,
    currentRoom,
    isLoading,
    fetchRooms,
    createRoom,
    joinRoom,
    setReady,
    leaveRoom,
    isHost,
  } = useGameRooms(player.id, player.username);

  useEffect(() => {
    fetchRooms();
  }, [fetchRooms]);

  // Check if both players are ready and start the game
  useEffect(() => {
    if (currentRoom && currentRoom.host_ready && currentRoom.guest_ready && currentRoom.guest_id) {
      onStartBattle(currentRoom.id, isHost);
    }
  }, [currentRoom, isHost, onStartBattle]);

  const handleCreateRoom = async () => {
    await createRoom();
  };

  const handleJoinRoom = async (roomId: string) => {
    await joinRoom(roomId);
  };

  const handleToggleReady = () => {
    if (!currentRoom) return;
    const currentReady = isHost ? currentRoom.host_ready : currentRoom.guest_ready;
    setReady(!currentReady);
  };

  const handleLeaveRoom = async () => {
    await leaveRoom();
  };

  // If in a room, show waiting room
  if (currentRoom) {
    const myReady = isHost ? currentRoom.host_ready : currentRoom.guest_ready;
    const opponentReady = isHost ? currentRoom.guest_ready : currentRoom.host_ready;
    const opponentName = isHost ? currentRoom.guest_username : currentRoom.host_username;
    const hasOpponent = !!currentRoom.guest_id;

    return (
      <div ref={ref} className="min-h-screen bg-background flex items-center justify-center p-4 relative overflow-hidden">
        {/* Background particles */}
        <div className="absolute inset-0 overflow-hidden">
          {Array.from({ length: 20 }).map((_, i) => (
            <div
              key={i}
              className="absolute w-2 h-2 rounded-full animate-float"
              style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                backgroundColor: 'hsl(var(--primary))',
                opacity: 0.2,
                animationDelay: `${Math.random() * 3}s`,
              }}
            />
          ))}
        </div>

        <div className="absolute inset-0 scanlines pointer-events-none" />

        <div className="pixel-panel p-8 w-full max-w-lg z-10 animate-pixel-fade">
          <h2 className="text-2xl font-pixel text-primary text-center mb-6 text-shadow-pixel">
            BATTLE ROOM
          </h2>

          {/* Room code */}
          <div className="text-center mb-6">
            <p className="text-xs font-retro text-muted-foreground mb-2">Room Code</p>
            <p className="text-sm font-pixel text-foreground bg-muted px-4 py-2 rounded inline-block">
              {currentRoom.id.slice(0, 8).toUpperCase()}
            </p>
          </div>

          {/* Players */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            {/* Host */}
            <div className={`pixel-panel p-4 text-center ${currentRoom.host_ready ? 'border-2 border-primary' : ''}`}>
              <div className="w-16 h-16 mx-auto mb-2 bg-muted rounded flex items-center justify-center">
                <svg width="40" height="40" viewBox="0 0 40 48">
                  <rect x="12" y="4" width="16" height="10" fill="#3d2314" />
                  <rect x="12" y="12" width="16" height="12" fill="#f4c89a" />
                  <rect x="14" y="16" width="4" height="4" fill="#2d1810" />
                  <rect x="22" y="16" width="4" height="4" fill="#2d1810" />
                  <rect x="10" y="24" width="20" height="14" fill="#2563eb" />
                </svg>
              </div>
              <p className="text-sm font-pixel text-foreground">{currentRoom.host_username}</p>
              <p className="text-xs font-retro text-muted-foreground">Host</p>
              {currentRoom.host_ready && (
                <span className="inline-block mt-2 px-2 py-1 bg-primary text-primary-foreground text-xs font-pixel rounded">
                  READY
                </span>
              )}
            </div>

            {/* Guest */}
            <div className={`pixel-panel p-4 text-center ${currentRoom.guest_ready ? 'border-2 border-secondary' : ''}`}>
              {hasOpponent ? (
                <>
                  <div className="w-16 h-16 mx-auto mb-2 bg-muted rounded flex items-center justify-center">
                    <svg width="40" height="40" viewBox="0 0 40 48">
                      <rect x="12" y="4" width="16" height="10" fill="#5c2d14" />
                      <rect x="12" y="12" width="16" height="12" fill="#d4a87a" />
                      <rect x="14" y="16" width="4" height="4" fill="#2d1810" />
                      <rect x="22" y="16" width="4" height="4" fill="#2d1810" />
                      <rect x="10" y="24" width="20" height="14" fill="#dc2626" />
                    </svg>
                  </div>
                  <p className="text-sm font-pixel text-foreground">{opponentName}</p>
                  <p className="text-xs font-retro text-muted-foreground">Challenger</p>
                  {currentRoom.guest_ready && (
                    <span className="inline-block mt-2 px-2 py-1 bg-secondary text-secondary-foreground text-xs font-pixel rounded">
                      READY
                    </span>
                  )}
                </>
              ) : (
                <div className="h-full flex flex-col items-center justify-center">
                  <div className="w-16 h-16 mx-auto mb-2 bg-muted/50 rounded flex items-center justify-center animate-pulse">
                    <span className="text-2xl">?</span>
                  </div>
                  <p className="text-sm font-pixel text-muted-foreground">Waiting...</p>
                </div>
              )}
            </div>
          </div>

          {/* Status message */}
          <div className="text-center mb-6">
            {!hasOpponent ? (
              <p className="text-sm font-retro text-muted-foreground animate-pulse">
                Waiting for opponent to join...
              </p>
            ) : !myReady ? (
              <p className="text-sm font-retro text-foreground">
                Press ready when you're prepared for battle!
              </p>
            ) : !opponentReady ? (
              <p className="text-sm font-retro text-muted-foreground animate-pulse">
                Waiting for opponent to ready up...
              </p>
            ) : (
              <p className="text-sm font-retro text-primary animate-pulse">
                Starting battle...
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="space-y-3">
            {hasOpponent && (
              <button
                onClick={handleToggleReady}
                className={`pixel-button w-full ${myReady ? 'bg-muted text-foreground' : ''}`}
              >
                {myReady ? 'CANCEL READY' : 'READY!'}
              </button>
            )}
            
            <button
              onClick={handleLeaveRoom}
              className="pixel-button-danger w-full"
            >
              LEAVE ROOM
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Show lobby with available rooms
  return (
    <div ref={ref} className="min-h-screen bg-background flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 overflow-hidden">
        {Array.from({ length: 20 }).map((_, i) => (
          <div
            key={i}
            className="absolute w-2 h-2 rounded-full animate-float"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              backgroundColor: i % 2 === 0 ? 'hsl(var(--primary))' : 'hsl(var(--secondary))',
              opacity: 0.2,
              animationDelay: `${Math.random() * 3}s`,
            }}
          />
        ))}
      </div>

      <div className="absolute inset-0 scanlines pointer-events-none" />

      <div className="pixel-panel p-8 w-full max-w-lg z-10 animate-pixel-fade">
        <h2 className="text-2xl font-pixel text-primary text-center mb-2 text-shadow-pixel">
          MULTIPLAYER
        </h2>
        <p className="text-sm font-retro text-muted-foreground text-center mb-6">
          Battle other players in real-time!
        </p>

        {/* Create room button */}
        <button
          onClick={handleCreateRoom}
          className="pixel-button w-full mb-6 flex items-center justify-center gap-2"
        >
          <span className="text-xl">⚔️</span>
          CREATE BATTLE ROOM
        </button>

        {/* Available rooms */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-pixel text-foreground">Available Rooms</h3>
            <button
              onClick={fetchRooms}
              className="text-xs font-retro text-primary hover:underline"
              disabled={isLoading}
            >
              {isLoading ? 'Loading...' : 'Refresh'}
            </button>
          </div>

          <div className="space-y-2 max-h-60 overflow-y-auto">
            {rooms.length === 0 ? (
              <div className="pixel-panel p-4 text-center">
                <p className="text-sm font-retro text-muted-foreground">
                  No rooms available. Create one!
                </p>
              </div>
            ) : (
              rooms.map((room) => (
                <div
                  key={room.id}
                  className="pixel-panel p-3 flex items-center justify-between hover:bg-muted/50 transition-colors"
                >
                  <div>
                    <p className="text-sm font-pixel text-foreground">{room.host_username}'s Room</p>
                    <p className="text-xs font-retro text-muted-foreground">
                      {room.id.slice(0, 8).toUpperCase()}
                    </p>
                  </div>
                  <button
                    onClick={() => handleJoinRoom(room.id)}
                    className="pixel-button-secondary text-sm px-4 py-2"
                  >
                    JOIN
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Back button */}
        <button
          onClick={onBack}
          className="pixel-panel w-full py-3 text-center font-pixel text-sm text-foreground hover:bg-muted transition-colors"
        >
          ← BACK TO MENU
        </button>
      </div>
    </div>
  );
});

MultiplayerLobby.displayName = 'MultiplayerLobby';
