-- Ban System Tables
-- Track IP bans, email bans, username bans, and ban history

-- IP Bans Table
CREATE TABLE IF NOT EXISTS ip_bans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ip_address TEXT NOT NULL UNIQUE,
  banned_by UUID REFERENCES auth.users(id),
  reason TEXT,
  banned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE,
  is_permanent BOOLEAN DEFAULT false
);

-- Email Bans Table
CREATE TABLE IF NOT EXISTS email_bans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  banned_by UUID REFERENCES auth.users(id),
  reason TEXT,
  banned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE,
  is_permanent BOOLEAN DEFAULT false
);

-- Username Bans Table
CREATE TABLE IF NOT EXISTS username_bans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username TEXT NOT NULL UNIQUE,
  banned_by UUID REFERENCES auth.users(id),
  reason TEXT,
  banned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE,
  is_permanent BOOLEAN DEFAULT false
);

-- Ban History Table (tracks all ban actions)
CREATE TABLE IF NOT EXISTS ban_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ban_type TEXT NOT NULL, -- 'ip', 'email', 'username'
  target_value TEXT NOT NULL,
  user_id UUID REFERENCES auth.users(id),
  banned_by UUID REFERENCES auth.users(id),
  action TEXT NOT NULL, -- 'banned', 'unbanned'
  reason TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for faster lookups
CREATE INDEX IF NOT EXISTS idx_ip_bans_ip ON ip_bans(ip_address);
CREATE INDEX IF NOT EXISTS idx_email_bans_email ON email_bans(email);
CREATE INDEX IF NOT EXISTS idx_username_bans_username ON username_bans(username);
CREATE INDEX IF NOT EXISTS idx_ban_history_user ON ban_history(user_id);
CREATE INDEX IF NOT EXISTS idx_ban_history_created ON ban_history(created_at DESC);

-- Enable RLS
ALTER TABLE ip_bans ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_bans ENABLE ROW LEVEL SECURITY;
ALTER TABLE username_bans ENABLE ROW LEVEL SECURITY;
ALTER TABLE ban_history ENABLE ROW LEVEL SECURITY;

-- RLS Policies (only admins can view/modify bans)
CREATE POLICY "Admins can view IP bans" ON ip_bans
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.is_admin = true
    )
  );

CREATE POLICY "Admins can manage IP bans" ON ip_bans
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.is_admin = true
    )
  );

CREATE POLICY "Admins can view email bans" ON email_bans
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.is_admin = true
    )
  );

CREATE POLICY "Admins can manage email bans" ON email_bans
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.is_admin = true
    )
  );

CREATE POLICY "Admins can view username bans" ON username_bans
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.is_admin = true
    )
  );

CREATE POLICY "Admins can manage username bans" ON username_bans
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.is_admin = true
    )
  );

CREATE POLICY "Admins can view ban history" ON ban_history
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.is_admin = true
    )
  );

-- Function to check if IP is banned
CREATE OR REPLACE FUNCTION is_ip_banned(check_ip TEXT)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM ip_bans
    WHERE ip_address = check_ip
    AND (is_permanent = true OR expires_at > NOW())
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check if email is banned
CREATE OR REPLACE FUNCTION is_email_banned(check_email TEXT)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM email_bans
    WHERE email = check_email
    AND (is_permanent = true OR expires_at > NOW())
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check if username is banned
CREATE OR REPLACE FUNCTION is_username_banned(check_username TEXT)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM username_bans
    WHERE username = check_username
    AND (is_permanent = true OR expires_at > NOW())
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
