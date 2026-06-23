-- Create admin user account
-- This script creates an admin user with username 'admin' and password 'admin'

-- Insert admin user into auth.users (Supabase Auth)
-- Note: In production, you should change this password immediately
INSERT INTO auth.users (
  id,
  instance_id,
  email,
  encrypted_password,
  email_confirmed_at,
  created_at,
  updated_at,
  raw_app_meta_data,
  raw_user_meta_data,
  is_super_admin,
  role
) VALUES (
  gen_random_uuid(),
  '00000000-0000-0000-0000-000000000000',
  'admin@hobbyvids.com',
  crypt('admin', gen_salt('bf')), -- Password: admin
  now(),
  now(),
  now(),
  '{"provider":"email","providers":["email"]}',
  '{"username":"admin"}',
  false,
  'authenticated'
)
ON CONFLICT (email) DO NOTHING
RETURNING id;

-- Get the admin user ID for profile creation
DO $$
DECLARE
  admin_user_id uuid;
BEGIN
  -- Get the admin user ID
  SELECT id INTO admin_user_id
  FROM auth.users
  WHERE email = 'admin@hobbyvids.com';

  -- Create admin profile with admin privileges
  INSERT INTO public.user_profiles (
    id,
    username,
    email,
    region,
    avatar_url,
    is_admin,
    created_at
  ) VALUES (
    admin_user_id,
    'admin',
    'admin@hobbyvids.com',
    'Global',
    '/placeholder.svg?height=100&width=100',
    true,
    now()
  )
  ON CONFLICT (id) DO UPDATE
  SET is_admin = true;

  -- Log the admin creation
  RAISE NOTICE 'Admin user created successfully with email: admin@hobbyvids.com';
  RAISE NOTICE 'Username: admin';
  RAISE NOTICE 'Password: admin';
  RAISE NOTICE 'Please change the password after first login!';
END $$;

-- Grant admin permissions
COMMENT ON TABLE public.user_profiles IS 'Admin user (admin@hobbyvids.com) has been created with default credentials';
