import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { z } from 'zod';

const loginSchema = z.object({
  email: z.string().trim().email({ message: "Invalid email address" }),
  password: z.string().min(6, { message: "Password must be at least 6 characters" }),
});

const signupSchema = z.object({
  username: z.string().trim().min(3, { message: "Username must be at least 3 characters" }).max(15, { message: "Username must be less than 15 characters" }),
  email: z.string().trim().email({ message: "Invalid email address" }),
  password: z.string().min(6, { message: "Password must be at least 6 characters" }),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

const Auth = () => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const navigate = useNavigate();

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (session?.user) {
        navigate('/');
      }
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        navigate('/');
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setIsLoading(true);

    try {
      if (isSignUp) {
        const result = signupSchema.safeParse({ username, email, password, confirmPassword });
        if (!result.success) {
          const fieldErrors: Record<string, string> = {};
          result.error.errors.forEach((err) => {
            if (err.path[0]) {
              fieldErrors[err.path[0] as string] = err.message;
            }
          });
          setErrors(fieldErrors);
          setIsLoading(false);
          return;
        }

        const redirectUrl = `${window.location.origin}/`;

        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: redirectUrl,
            data: { username }
          }
        });

        if (error) {
          if (error.message.includes('already registered')) {
            setErrors({ email: 'This email is already registered' });
          } else {
            toast.error(error.message);
          }
          setIsLoading(false);
          return;
        }

        if (data.user) {
          // Create profile
          const { error: profileError } = await supabase
            .from('profiles')
            .insert({
              id: data.user.id,
              username,
            });

          if (profileError) {
            if (profileError.message.includes('duplicate')) {
              setErrors({ username: 'This username is already taken' });
            } else {
              console.error('Profile creation error:', profileError);
            }
            setIsLoading(false);
            return;
          }

          toast.success('Account created! Welcome to the adventure!');
        }
      } else {
        const result = loginSchema.safeParse({ email, password });
        if (!result.success) {
          const fieldErrors: Record<string, string> = {};
          result.error.errors.forEach((err) => {
            if (err.path[0]) {
              fieldErrors[err.path[0] as string] = err.message;
            }
          });
          setErrors(fieldErrors);
          setIsLoading(false);
          return;
        }

        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (error) {
          if (error.message.includes('Invalid login credentials')) {
            setErrors({ password: 'Invalid email or password' });
          } else {
            toast.error(error.message);
          }
          setIsLoading(false);
          return;
        }

        toast.success('Welcome back, hero!');
      }
    } catch (err) {
      console.error('Auth error:', err);
      toast.error('An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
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

      <div className="pixel-panel p-8 w-full max-w-md z-10 animate-pixel-fade">
        {/* Logo */}
        <div className="text-center mb-6">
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
        </div>

        {/* Toggle */}
        <div className="flex mb-6 gap-2">
          <button
            type="button"
            onClick={() => setIsSignUp(false)}
            className={`flex-1 py-2 text-sm font-pixel transition-all ${
              !isSignUp 
                ? 'pixel-button' 
                : 'bg-muted text-muted-foreground border-4 border-border'
            }`}
          >
            LOGIN
          </button>
          <button
            type="button"
            onClick={() => setIsSignUp(true)}
            className={`flex-1 py-2 text-sm font-pixel transition-all ${
              isSignUp 
                ? 'pixel-button' 
                : 'bg-muted text-muted-foreground border-4 border-border'
            }`}
          >
            SIGN UP
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {isSignUp && (
            <div>
              <label className="block text-xs font-pixel text-muted-foreground mb-2">
                USERNAME
              </label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="pixel-input text-foreground placeholder:text-muted-foreground"
                placeholder="Hero..."
                disabled={isLoading}
              />
              {errors.username && (
                <p className="text-xs font-retro text-destructive mt-1 animate-shake">
                  {errors.username}
                </p>
              )}
            </div>
          )}

          <div>
            <label className="block text-xs font-pixel text-muted-foreground mb-2">
              EMAIL
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="pixel-input text-foreground placeholder:text-muted-foreground"
              placeholder="hero@adventure.com"
              disabled={isLoading}
            />
            {errors.email && (
              <p className="text-xs font-retro text-destructive mt-1 animate-shake">
                {errors.email}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs font-pixel text-muted-foreground mb-2">
              PASSWORD
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pixel-input text-foreground placeholder:text-muted-foreground"
              placeholder="••••••••"
              disabled={isLoading}
            />
            {errors.password && (
              <p className="text-xs font-retro text-destructive mt-1 animate-shake">
                {errors.password}
              </p>
            )}
          </div>

          {isSignUp && (
            <div>
              <label className="block text-xs font-pixel text-muted-foreground mb-2">
                CONFIRM PASSWORD
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="pixel-input text-foreground placeholder:text-muted-foreground"
                placeholder="••••••••"
                disabled={isLoading}
              />
              {errors.confirmPassword && (
                <p className="text-xs font-retro text-destructive mt-1 animate-shake">
                  {errors.confirmPassword}
                </p>
              )}
            </div>
          )}

          <button
            type="submit"
            className="pixel-button w-full text-primary-foreground"
            disabled={isLoading}
          >
            {isLoading ? 'LOADING...' : isSignUp ? 'CREATE ACCOUNT' : 'START ADVENTURE'}
          </button>
        </form>

        {/* Features */}
        <div className="mt-6 grid grid-cols-3 gap-2">
          <div className="text-center p-2">
            <div className="text-xl mb-1">🔒</div>
            <p className="text-[10px] font-retro text-muted-foreground">Secure</p>
          </div>
          <div className="text-center p-2">
            <div className="text-xl mb-1">💾</div>
            <p className="text-[10px] font-retro text-muted-foreground">Cloud Save</p>
          </div>
          <div className="text-center p-2">
            <div className="text-xl mb-1">🏆</div>
            <p className="text-[10px] font-retro text-muted-foreground">Progress</p>
          </div>
        </div>

        <p className="text-center text-[10px] font-retro text-muted-foreground mt-4">
          v1.0.0 • Made with Lovable
        </p>
      </div>
    </div>
  );
};

export default Auth;
