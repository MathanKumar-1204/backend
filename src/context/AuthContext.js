'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { getIPAddress, generateDeviceFingerprint } from '@/lib/utils'

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    // Check active sessions and sets the user
    const getSession = async () => {
      try {
        console.log('=== AUTH INIT ===')
        const { data: { session }, error } = await supabase.auth.getSession()
        
        if (error) {
          console.error('Error getting session:', error)
        }
        
        console.log('Session exists:', !!session)
        console.log('User:', session?.user?.email || 'None')
        
        setUser(session?.user ?? null)
        setLoading(false)

        // Track login with IP if user is logged in (non-blocking)
        if (session?.user) {
          trackLogin(session.user.id).catch(err => console.error('Error tracking login:', err))
        }
      } catch (err) {
        console.error('Error in getSession:', err)
        setUser(null)
        setLoading(false)
      }
    }

    getSession()

    // Listen for changes on auth state (sign in, sign out, etc.)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      console.log('=== AUTH STATE CHANGE ===')
      console.log('Event:', event)
      console.log('Session:', !!session)
      console.log('User:', session?.user?.email || 'None')
      
      setUser(session?.user ?? null)
      setLoading(false)

      if (event === 'SIGNED_IN' && session?.user) {
        console.log('User signed in, tracking...')
        trackLogin(session.user.id).catch(err => console.error('Error tracking login:', err))
      }
    })

    return () => subscription.unsubscribe()
  }, [supabase])

  const trackLogin = async (userId) => {
    try {
      const ipAddress = await getIPAddress()
      const deviceFingerprint = generateDeviceFingerprint()

      console.log('Tracking login:', { userId, ipAddress, deviceFingerprint })

      // Always insert a new login record (keeps full history)
      const { error } = await supabase.from('user_logins').insert({
        user_id: userId,
        ip_address: ipAddress,
        user_agent: navigator.userAgent,
        device_fingerprint: deviceFingerprint,
        login_at: new Date().toISOString(),
      })

      if (error) {
        console.error('Error inserting login record:', error)
      } else {
        console.log('Login tracked successfully')
      }
    } catch (error) {
      console.error('Error tracking login:', error)
    }
  }

  const signUp = async (email, password) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    })
    return { data, error }
  }

  const signIn = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })
    return { data, error }
  }

  const signOut = async () => {
    const { error } = await supabase.auth.signOut()
    if (!error) {
      setUser(null)
    }
    return { error }
  }

  const value = {
    user,
    loading,
    signUp,
    signIn,
    signOut,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  return useContext(AuthContext)
}
