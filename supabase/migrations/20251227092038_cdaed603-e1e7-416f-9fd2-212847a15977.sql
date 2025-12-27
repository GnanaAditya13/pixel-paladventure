-- Create profiles table for storing player data
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text UNIQUE NOT NULL,
  username text NOT NULL,
  level integer NOT NULL DEFAULT 1,
  coins integer NOT NULL DEFAULT 0,
  health integer NOT NULL DEFAULT 100,
  max_health integer NOT NULL DEFAULT 100,
  energy integer NOT NULL DEFAULT 100,
  max_energy integer NOT NULL DEFAULT 100,
  unlocked_levels integer[] NOT NULL DEFAULT ARRAY[1],
  completed_levels integer[] NOT NULL DEFAULT ARRAY[]::integer[],
  high_scores jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Create RLS policies - anyone can read/write (no auth required for this game)
CREATE POLICY "Anyone can view profiles" ON public.profiles
  FOR SELECT USING (true);

CREATE POLICY "Anyone can create profiles" ON public.profiles
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Anyone can update their profile" ON public.profiles
  FOR UPDATE USING (true);

-- Create trigger for updated_at
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_game_room_updated_at();

-- Enable realtime for profiles
ALTER PUBLICATION supabase_realtime ADD TABLE public.profiles;