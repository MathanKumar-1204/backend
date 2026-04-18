-- Check Supabase Auth Settings
-- Run this in Supabase SQL Editor to verify your configuration

-- 1. Check if there are any session limits or constraints
SELECT 
  schemaname,
  tablename,
  attname,
  null_constraint,
  unique_constraint
FROM pg_stats 
WHERE tablename IN ('users', 'sessions', 'audit_log_entries')
  AND schemaname = 'auth';

-- 2. Check current sessions (if any)
SELECT 
  id,
  user_id,
  created_at,
  updated_at,
  not_after
FROM auth.sessions
ORDER BY created_at DESC
LIMIT 10;

-- 3. Check users
SELECT 
  id,
  email,
  created_at,
  last_sign_in_at,
  email_confirmed_at
FROM auth.users
ORDER BY created_at DESC
LIMIT 10;

-- 4. Check if there are any RLS policies blocking access
SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual
FROM pg_policies
WHERE tablename IN ('user_logins', 'notifications', 'notification_reads')
  AND schemaname = 'public';

-- 5. Verify user_logins table structure
SELECT 
  column_name,
  data_type,
  is_nullable,
  column_default
FROM information_schema.columns
WHERE table_name = 'user_logins'
ORDER BY ordinal_position;

-- 6. Check for any constraints on user_logins
SELECT
  tc.constraint_name,
  tc.constraint_type,
  kcu.column_name
FROM information_schema.table_constraints tc
LEFT JOIN information_schema.key_column_usage kcu 
  ON tc.constraint_name = kcu.constraint_name
WHERE tc.table_name = 'user_logins'
  AND tc.table_schema = 'public';

-- 7. Clean up old sessions (optional - use if needed)
-- DELETE FROM auth.sessions WHERE not_after < NOW();
