-- Drop existing profiles table and recreate with auth.users reference
DROP TABLE IF EXISTS public.profiles;

-- Create profiles table linked to auth.users
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username text UNIQUE NOT NULL,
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

-- Create RLS policies for authenticated users
CREATE POLICY "Users can view their own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can create their own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

-- Create trigger for updated_at
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_game_room_updated_at();

-- Enable realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.profiles;