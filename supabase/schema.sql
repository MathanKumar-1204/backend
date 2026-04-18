-- Create user_logins table to track IP addresses and devices
CREATE TABLE user_logins (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  ip_address INET NOT NULL,
  user_agent TEXT,
  device_fingerprint TEXT,
  login_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create notifications table
CREATE TABLE notifications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  created_by UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  is_active BOOLEAN DEFAULT true
);

-- Create notification_reads table to track which devices have read which notifications
CREATE TABLE notification_reads (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  notification_id UUID REFERENCES notifications(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  ip_address INET NOT NULL,
  device_fingerprint TEXT,
  read_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(notification_id, user_id, ip_address, device_fingerprint)
);

-- Create indexes for better performance
CREATE INDEX idx_user_logins_user_id ON user_logins(user_id);
CREATE INDEX idx_user_logins_ip ON user_logins(ip_address);
CREATE INDEX idx_user_logins_device ON user_logins(device_fingerprint);
CREATE INDEX idx_user_logins_login_at ON user_logins(login_at DESC);
CREATE INDEX idx_notifications_created_at ON notifications(created_at DESC);
CREATE INDEX idx_notification_reads_user_id ON notification_reads(user_id);
CREATE INDEX idx_notification_reads_notification_id ON notification_reads(notification_id);

-- Function to get unread notifications for a specific device
CREATE OR REPLACE FUNCTION get_unread_notifications_for_device(
  p_user_id UUID,
  p_ip_address INET,
  p_device_fingerprint TEXT
)
RETURNS TABLE (
  id UUID,
  title TEXT,
  message TEXT,
  created_at TIMESTAMP WITH TIME ZONE
) AS $$
BEGIN
  RETURN QUERY
  SELECT n.id, n.title, n.message, n.created_at
  FROM notifications n
  WHERE n.is_active = true
  AND n.id NOT IN (
    SELECT nr.notification_id
    FROM notification_reads nr
    WHERE nr.user_id = p_user_id
    AND nr.ip_address = p_ip_address
    AND nr.device_fingerprint = p_device_fingerprint
  )
  ORDER BY n.created_at DESC;
END;
$$ LANGUAGE plpgsql;
