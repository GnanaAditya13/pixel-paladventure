-- Create game rooms table for multiplayer
CREATE TABLE public.game_rooms (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  host_id TEXT NOT NULL,
  host_username TEXT NOT NULL,
  guest_id TEXT,
  guest_username TEXT,
  status TEXT NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting', 'playing', 'finished')),
  host_ready BOOLEAN NOT NULL DEFAULT false,
  guest_ready BOOLEAN NOT NULL DEFAULT false,
  winner_id TEXT,
  host_health INTEGER NOT NULL DEFAULT 100,
  guest_health INTEGER NOT NULL DEFAULT 100,
  host_position JSONB DEFAULT '{"x": 100, "y": 450}'::jsonb,
  guest_position JSONB DEFAULT '{"x": 1000, "y": 450}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.game_rooms ENABLE ROW LEVEL SECURITY;

-- Public access policies (game rooms are public for matchmaking)
CREATE POLICY "Anyone can view game rooms" 
ON public.game_rooms 
FOR SELECT 
USING (true);

CREATE POLICY "Anyone can create game rooms" 
ON public.game_rooms 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Anyone can update game rooms" 
ON public.game_rooms 
FOR UPDATE 
USING (true);

CREATE POLICY "Anyone can delete game rooms" 
ON public.game_rooms 
FOR DELETE 
USING (true);

-- Enable realtime for game rooms
ALTER PUBLICATION supabase_realtime ADD TABLE public.game_rooms;

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION public.update_game_room_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_game_rooms_updated_at
BEFORE UPDATE ON public.game_rooms
FOR EACH ROW
EXECUTE FUNCTION public.update_game_room_updated_at();