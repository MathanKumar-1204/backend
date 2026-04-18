'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/context/AuthContext'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import NotificationBell from '@/components/NotificationBell'
import { getIPAddress } from '@/lib/utils'

export default function DashboardPage() {
  const { user, signOut, loading } = useAuth()
  const router = useRouter()
  const [ipAddress, setIpAddress] = useState('')
  const [loginHistory, setLoginHistory] = useState([])
  const supabase = createClient()

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login')
    }
  }, [user, loading, router])

  useEffect(() => {
    if (user) {
      fetchIPAddress()
      fetchLoginHistory()
    }
  }, [user])

  const fetchIPAddress = async () => {
    const ip = await getIPAddress()
    setIpAddress(ip)
  }

  const fetchLoginHistory = async () => {
    const { data, error } = await supabase
      .from('user_logins')
      .select('*')
      .eq('user_id', user.id)
      .order('login_at', { ascending: false })
      .limit(10)

    if (error) {
      console.error('Error fetching login history:', error)
    } else {
      setLoginHistory(data || [])
    }
  }

  const handleSignOut = async () => {
    await signOut()
    router.push('/login')
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-gray-900">Dashboard</h1>
            </div>
            <div className="flex items-center space-x-4">
              <NotificationBell />
              <div className="text-sm text-gray-700">
                <span className="font-medium">{user.email}</span>
              </div>
              <button
                onClick={handleSignOut}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-md"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {/* Current Session Info */}
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <h3 className="text-lg leading-6 font-medium text-gray-900">
                  Current Session
                </h3>
                <div className="mt-4 space-y-3">
                  <div>
                    <p className="text-sm text-gray-500">IP Address</p>
                    <p className="text-base font-medium text-gray-900">{ipAddress || 'Loading...'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">User ID</p>
                    <p className="text-base font-medium text-gray-900 truncate">{user.id}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Email</p>
                    <p className="text-base font-medium text-gray-900">{user.email}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Login History */}
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <h3 className="text-lg leading-6 font-medium text-gray-900">
                  Recent Login Activity
                </h3>
                <div className="mt-4">
                  {loginHistory.length === 0 ? (
                    <p className="text-sm text-gray-500">No login history available</p>
                  ) : (
                    <div className="space-y-3 max-h-64 overflow-y-auto">
                      {loginHistory.map((login) => (
                        <div
                          key={login.id}
                          className="p-3 bg-gray-50 rounded-md"
                        >
                          <p className="text-sm font-medium text-gray-900">
                            {login.ip_address}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            {new Date(login.login_at).toLocaleString()}
                          </p>
                          {login.device_fingerprint && (
                            <p className="text-xs text-gray-400 mt-1">
                              Device: {login.device_fingerprint}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Notifications Info */}
          <div className="mt-6 bg-white overflow-hidden shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <h3 className="text-lg leading-6 font-medium text-gray-900">
                How Notifications Work
              </h3>
              <div className="mt-4 space-y-2">
                <p className="text-sm text-gray-600">
                  • Notifications are tracked per device using your IP address and device fingerprint
                </p>
                <p className="text-sm text-gray-600">
                  • When you read a notification on this device, it will be marked as read only for this device
                </p>
                <p className="text-sm text-gray-600">
                  • If you log in from a different device, you will see all unread notifications for that device
                </p>
                <p className="text-sm text-gray-600">
                  • The notification bell in the top right shows your unread count
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
