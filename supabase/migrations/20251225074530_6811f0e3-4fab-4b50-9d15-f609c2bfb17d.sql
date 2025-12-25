-- Fix the function search path security issue
CREATE OR REPLACE FUNCTION public.update_game_room_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;