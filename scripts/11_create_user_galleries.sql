-- User Galleries table
CREATE TABLE IF NOT EXISTS public.user_galleries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  cover_image_url TEXT,
  is_public BOOLEAN DEFAULT true,
  items_count INTEGER DEFAULT 0,
  views_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Gallery Items (can contain pictures or videos)
CREATE TABLE IF NOT EXISTS public.gallery_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  gallery_id UUID REFERENCES public.user_galleries(id) ON DELETE CASCADE,
  picture_id UUID REFERENCES public.pictures(id) ON DELETE CASCADE,
  video_id UUID REFERENCES public.videos(id) ON DELETE CASCADE,
  position INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  CHECK (
    (picture_id IS NOT NULL AND video_id IS NULL) OR
    (picture_id IS NULL AND video_id IS NOT NULL)
  )
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_user_galleries_user_id ON public.user_galleries(user_id);
CREATE INDEX IF NOT EXISTS idx_gallery_items_gallery_id ON public.gallery_items(gallery_id);

-- Enable RLS
ALTER TABLE public.user_galleries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_items ENABLE ROW LEVEL SECURITY;

-- RLS Policies for user_galleries
CREATE POLICY "Public galleries viewable by everyone"
  ON public.user_galleries FOR SELECT
  USING (is_public = true OR user_id = auth.uid());

CREATE POLICY "Users can create own galleries"
  ON public.user_galleries FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own galleries"
  ON public.user_galleries FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own galleries"
  ON public.user_galleries FOR DELETE
  USING (auth.uid() = user_id);

-- RLS Policies for gallery_items
CREATE POLICY "Gallery items viewable if gallery is viewable"
  ON public.gallery_items FOR SELECT
  USING (
    gallery_id IN (
      SELECT id FROM public.user_galleries
      WHERE is_public = true OR user_id = auth.uid()
    )
  );

CREATE POLICY "Gallery owners can add items"
  ON public.gallery_items FOR INSERT
  WITH CHECK (
    gallery_id IN (
      SELECT id FROM public.user_galleries WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Gallery owners can delete items"
  ON public.gallery_items FOR DELETE
  USING (
    gallery_id IN (
      SELECT id FROM public.user_galleries WHERE user_id = auth.uid()
    )
  );

-- Function to update gallery items count
CREATE OR REPLACE FUNCTION update_gallery_items_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE public.user_galleries
    SET items_count = items_count + 1
    WHERE id = NEW.gallery_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE public.user_galleries
    SET items_count = items_count - 1
    WHERE id = OLD.gallery_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Trigger for gallery items count
CREATE TRIGGER update_gallery_items_count_trigger
AFTER INSERT OR DELETE ON public.gallery_items
FOR EACH ROW
EXECUTE FUNCTION update_gallery_items_count();
