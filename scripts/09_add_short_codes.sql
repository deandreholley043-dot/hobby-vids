-- Add short_code columns to videos and pictures tables
ALTER TABLE public.videos ADD COLUMN IF NOT EXISTS short_code TEXT UNIQUE;
ALTER TABLE public.pictures ADD COLUMN IF NOT EXISTS short_code TEXT UNIQUE;

-- Create indexes for fast lookup
CREATE INDEX IF NOT EXISTS idx_videos_short_code ON public.videos(short_code);
CREATE INDEX IF NOT EXISTS idx_pictures_short_code ON public.pictures(short_code);

-- Function to generate random short code (8 characters)
CREATE OR REPLACE FUNCTION generate_short_code() RETURNS TEXT AS $$
DECLARE
  chars TEXT := 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  result TEXT := '';
  i INTEGER;
BEGIN
  FOR i IN 1..8 LOOP
    result := result || substr(chars, floor(random() * length(chars) + 1)::integer, 1);
  END LOOP;
  RETURN result;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-generate short codes for videos
CREATE OR REPLACE FUNCTION set_video_short_code() RETURNS TRIGGER AS $$
DECLARE
  new_code TEXT;
  code_exists BOOLEAN;
BEGIN
  IF NEW.short_code IS NULL THEN
    LOOP
      new_code := generate_short_code();
      SELECT EXISTS(SELECT 1 FROM public.videos WHERE short_code = new_code) INTO code_exists;
      EXIT WHEN NOT code_exists;
    END LOOP;
    NEW.short_code := new_code;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_set_video_short_code
  BEFORE INSERT ON public.videos
  FOR EACH ROW
  EXECUTE FUNCTION set_video_short_code();

-- Trigger to auto-generate short codes for pictures
CREATE OR REPLACE FUNCTION set_picture_short_code() RETURNS TRIGGER AS $$
DECLARE
  new_code TEXT;
  code_exists BOOLEAN;
BEGIN
  IF NEW.short_code IS NULL THEN
    LOOP
      new_code := generate_short_code();
      SELECT EXISTS(SELECT 1 FROM public.pictures WHERE short_code = new_code) INTO code_exists;
      EXIT WHEN NOT code_exists;
    END LOOP;
    NEW.short_code := new_code;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_set_picture_short_code
  BEFORE INSERT ON public.pictures
  FOR EACH ROW
  EXECUTE FUNCTION set_picture_short_code();

-- Generate short codes for existing records
UPDATE public.videos SET short_code = generate_short_code() WHERE short_code IS NULL;
UPDATE public.pictures SET short_code = generate_short_code() WHERE short_code IS NULL;
