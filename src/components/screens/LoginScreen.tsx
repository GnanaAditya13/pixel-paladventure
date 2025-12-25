import React, { useState, forwardRef } from 'react';

interface LoginScreenProps {
  onLogin: (username: string) => void;
}

export const LoginScreen = forwardRef<HTMLDivElement, LoginScreenProps>(({ onLogin }, ref) => {
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [isAnimating, setIsAnimating] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (username.trim().length < 3) {
      setError('Username must be at least 3 characters');
      return;
    }
    
    if (username.trim().length > 15) {
      setError('Username must be less than 15 characters');
      return;
    }

    setIsAnimating(true);
    setTimeout(() => {
      onLogin(username.trim());
    }, 500);
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated background stars */}
      <div className="absolute inset-0 overflow-hidden">
        {Array.from({ length: 50 }).map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-foreground/30 rounded-full animate-pulse"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 3}s`,
              animationDuration: `${2 + Math.random() * 2}s`,
            }}
          />
        ))}
      </div>

      {/* Scanlines */}
      <div className="absolute inset-0 scanlines pointer-events-none" />

      <div className={`pixel-panel p-8 w-full max-w-md z-10 ${isAnimating ? 'animate-scale-out' : 'animate-pixel-fade'}`}>
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <svg width="80" height="80" viewBox="0 0 80 80" className="animate-float">
              {/* Player icon */}
              <rect x="28" y="8" width="24" height="12" fill="#3d2314" />
              <rect x="28" y="16" width="24" height="16" fill="#f4c89a" />
              <rect x="32" y="20" width="6" height="6" fill="#2d1810" />
              <rect x="42" y="20" width="6" height="6" fill="#2d1810" />
              <rect x="24" y="32" width="32" height="20" fill="#2563eb" />
              <rect x="28" y="50" width="10" height="14" fill="#1e40af" />
              <rect x="42" y="50" width="10" height="14" fill="#1e40af" />
              
              {/* Dog icon */}
              <rect x="56" y="52" width="16" height="12" fill="#c4a574" />
              <rect x="66" y="46" width="10" height="10" fill="#c4a574" />
              <rect x="66" y="42" width="4" height="6" fill="#a08050" />
              <rect x="72" y="42" width="4" height="6" fill="#a08050" />
              <rect x="70" y="50" width="3" height="3" fill="#2d1810" />
              <rect x="60" y="62" width="4" height="6" fill="#b09060" />
              <rect x="66" y="62" width="4" height="6" fill="#b09060" />
            </svg>
          </div>
          
          <h1 className="text-2xl font-pixel text-primary mb-2 text-shadow-pixel">
            BOY & DOG
          </h1>
          <h2 className="text-lg font-pixel text-secondary text-shadow-pixel">
            ADVENTURE
          </h2>
          <p className="text-sm font-retro text-muted-foreground mt-4">
            A retro pixel-art platformer with AI companion
          </p>
        </div>

        {/* Login form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-xs font-pixel text-muted-foreground mb-2">
              ENTER YOUR NAME
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                setError('');
              }}
              className="pixel-input text-foreground placeholder:text-muted-foreground"
              placeholder="Hero..."
              autoFocus
            />
            {error && (
              <p className="text-xs font-retro text-destructive mt-2 animate-shake">
                {error}
              </p>
            )}
          </div>

          <button
            type="submit"
            className="pixel-button w-full text-primary-foreground"
            disabled={!username.trim()}
          >
            START ADVENTURE
          </button>
        </form>

        {/* Features */}
        <div className="mt-8 grid grid-cols-3 gap-2">
          <div className="text-center p-2">
            <div className="text-xl mb-1">🎮</div>
            <p className="text-[10px] font-retro text-muted-foreground">30 Levels</p>
          </div>
          <div className="text-center p-2">
            <div className="text-xl mb-1">🐕</div>
            <p className="text-[10px] font-retro text-muted-foreground">AI Dog</p>
          </div>
          <div className="text-center p-2">
            <div className="text-xl mb-1">⚔️</div>
            <p className="text-[10px] font-retro text-muted-foreground">Combat</p>
          </div>
        </div>

        {/* Version */}
        <p className="text-center text-[10px] font-retro text-muted-foreground mt-6">
          v1.0.0 • Made with Lovable
        </p>
      </div>
    </div>
  );
});

LoginScreen.displayName = 'LoginScreen';
