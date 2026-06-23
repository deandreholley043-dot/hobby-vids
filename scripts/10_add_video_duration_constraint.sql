-- Add constraint to limit video duration to 30 minutes (1800 seconds)
ALTER TABLE public.videos ADD CONSTRAINT check_video_duration CHECK (duration IS NULL OR duration <= 1800);

-- Add comment explaining the constraint
COMMENT ON CONSTRAINT check_video_duration ON public.videos IS 'Videos must be 30 minutes or less (1800 seconds maximum)';
