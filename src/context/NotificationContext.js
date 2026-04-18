'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { getIPAddress, generateDeviceFingerprint } from '@/lib/utils'
import { useAuth } from './AuthContext'

const NotificationContext = createContext()

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()
  const { user } = useAuth()

  useEffect(() => {
    if (user) {
      fetchUnreadNotifications()
      
      // Set up real-time subscription for new notifications
      const subscription = supabase
        .channel('notifications')
        .on(
          'postgres_changes',
          {
            event: 'INSERT',
            schema: 'public',
            table: 'notifications',
          },
          () => {
            fetchUnreadNotifications()
          }
        )
        .subscribe()

      return () => {
        supabase.removeChannel(subscription)
      }
    } else {
      setNotifications([])
      setUnreadCount(0)
      setLoading(false)
    }
  }, [user, supabase])

  const fetchUnreadNotifications = async () => {
    if (!user) return

    try {
      const ipAddress = await getIPAddress()
      const deviceFingerprint = generateDeviceFingerprint()

      const { data, error } = await supabase.rpc('get_unread_notifications_for_device', {
        p_user_id: user.id,
        p_ip_address: ipAddress,
        p_device_fingerprint: deviceFingerprint,
      })

      if (error) throw error

      setNotifications(data || [])
      setUnreadCount(data?.length || 0)
    } catch (error) {
      console.error('Error fetching notifications:', error)
    } finally {
      setLoading(false)
    }
  }

  const markAsRead = async (notificationId) => {
    if (!user) return

    try {
      const ipAddress = await getIPAddress()
      const deviceFingerprint = generateDeviceFingerprint()

      const { error } = await supabase.from('notification_reads').insert({
        notification_id: notificationId,
        user_id: user.id,
        ip_address: ipAddress,
        device_fingerprint: deviceFingerprint,
      })

      if (error) throw error

      // Update local state
      setNotifications(prev => prev.filter(n => n.id !== notificationId))
      setUnreadCount(prev => Math.max(0, prev - 1))
    } catch (error) {
      console.error('Error marking notification as read:', error)
    }
  }

  const markAllAsRead = async () => {
    if (!user || notifications.length === 0) return

    try {
      const ipAddress = await getIPAddress()
      const deviceFingerprint = generateDeviceFingerprint()

      const reads = notifications.map(notification => ({
        notification_id: notification.id,
        user_id: user.id,
        ip_address: ipAddress,
        device_fingerprint: deviceFingerprint,
      }))

      const { error } = await supabase.from('notification_reads').insert(reads)

      if (error) throw error

      setNotifications([])
      setUnreadCount(0)
    } catch (error) {
      console.error('Error marking all notifications as read:', error)
    }
  }

  const value = {
    notifications,
    unreadCount,
    loading,
    markAsRead,
    markAllAsRead,
    refreshNotifications: fetchUnreadNotifications,
  }

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  )
}

export const useNotifications = () => {
  return useContext(NotificationContext)
}
