-- Migration to fix login tracking issues
-- Run this in Supabase SQL Editor if you already created the tables

-- Drop the UNIQUE constraint if it exists
ALTER TABLE user_logins DROP CONSTRAINT IF EXISTS user_logins_user_id_ip_address_device_fingerprint_key;

-- Add better indexes for performance
CREATE INDEX IF NOT EXISTS idx_user_logins_user_id ON user_logins(user_id);
CREATE INDEX IF NOT EXISTS idx_user_logins_ip ON user_logins(ip_address);
CREATE INDEX IF NOT EXISTS idx_user_logins_device ON user_logins(device_fingerprint);
CREATE INDEX IF NOT EXISTS idx_user_logins_login_at ON user_logins(login_at DESC);

-- Add indexes for notification_reads if not exists
CREATE INDEX IF NOT EXISTS idx_notification_reads_user_id ON notification_reads(user_id);
CREATE INDEX IF NOT EXISTS idx_notification_reads_notification_id ON notification_reads(notification_id);
CREATE INDEX IF NOT EXISTS idx_notification_reads_device ON notification_reads(device_fingerprint);
