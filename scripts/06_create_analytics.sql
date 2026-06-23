-- Visitor tracking and analytics
CREATE TABLE IF NOT EXISTS public.visitor_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
  session_id TEXT NOT NULL,
  ip_address INET NOT NULL,
  user_agent TEXT,
  browser TEXT,
  browser_version TEXT,
  operating_system TEXT,
  os_version TEXT,
  device_type TEXT,
  screen_width INTEGER,
  screen_height INTEGER,
  country TEXT,
  country_code TEXT,
  region TEXT,
  city TEXT,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  ended_at TIMESTAMP WITH TIME ZONE
);

-- Page views tracking
CREATE TABLE IF NOT EXISTS public.page_views (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID REFERENCES public.visitor_sessions(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
  page_url TEXT NOT NULL,
  page_title TEXT,
  referrer TEXT,
  duration INTEGER, -- Time spent on page in seconds
  viewed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Exit link clicks tracking
CREATE TABLE IF NOT EXISTS public.exit_clicks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID REFERENCES public.visitor_sessions(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
  link_url TEXT NOT NULL,
  link_text TEXT,
  source_page TEXT,
  clicked_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Visitor labels for custom tracking
CREATE TABLE IF NOT EXISTS public.visitor_labels (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID REFERENCES public.visitor_sessions(id) ON DELETE CASCADE,
  user_id UUID REFERENCES public.user_profiles(id) ON DELETE CASCADE,
  label_key TEXT NOT NULL,
  label_value TEXT NOT NULL,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Visitor navigation paths
CREATE TABLE IF NOT EXISTS public.visitor_paths (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID REFERENCES public.visitor_sessions(id) ON DELETE CASCADE,
  page_sequence INTEGER NOT NULL,
  page_url TEXT NOT NULL,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for analytics queries
CREATE INDEX IF NOT EXISTS idx_visitor_sessions_ip ON public.visitor_sessions(ip_address);
CREATE INDEX IF NOT EXISTS idx_visitor_sessions_user_id ON public.visitor_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_visitor_sessions_started_at ON public.visitor_sessions(started_at);
CREATE INDEX IF NOT EXISTS idx_page_views_session_id ON public.page_views(session_id);
CREATE INDEX IF NOT EXISTS idx_page_views_page_url ON public.page_views(page_url);
CREATE INDEX IF NOT EXISTS idx_page_views_viewed_at ON public.page_views(viewed_at);
CREATE INDEX IF NOT EXISTS idx_exit_clicks_session_id ON public.exit_clicks(session_id);
CREATE INDEX IF NOT EXISTS idx_visitor_labels_user_id ON public.visitor_labels(user_id);
CREATE INDEX IF NOT EXISTS idx_visitor_paths_session_id ON public.visitor_paths(session_id);

-- Enable RLS
ALTER TABLE public.visitor_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.page_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exit_clicks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.visitor_labels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.visitor_paths ENABLE ROW LEVEL SECURITY;

-- RLS Policies for analytics (admin only for most tables)
CREATE POLICY "Admins can view visitor sessions"
  ON public.visitor_sessions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.user_profiles
      WHERE id = auth.uid() AND is_admin = true
    )
  );

CREATE POLICY "System can insert visitor sessions"
  ON public.visitor_sessions FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Admins can view page views"
  ON public.page_views FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.user_profiles
      WHERE id = auth.uid() AND is_admin = true
    )
  );

CREATE POLICY "System can insert page views"
  ON public.page_views FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Admins can view exit clicks"
  ON public.exit_clicks FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.user_profiles
      WHERE id = auth.uid() AND is_admin = true
    )
  );

CREATE POLICY "System can insert exit clicks"
  ON public.exit_clicks FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Admins can manage visitor labels"
  ON public.visitor_labels FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.user_profiles
      WHERE id = auth.uid() AND is_admin = true
    )
  );

CREATE POLICY "Admins can view visitor paths"
  ON public.visitor_paths FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.user_profiles
      WHERE id = auth.uid() AND is_admin = true
    )
  );

CREATE POLICY "System can insert visitor paths"
  ON public.visitor_paths FOR INSERT
  WITH CHECK (true);
