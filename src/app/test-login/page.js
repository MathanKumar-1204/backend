'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export default function TestLoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [session, setSession] = useState(null)

  const supabase = createClient()

  const testSession = async () => {
    const { data, error } = await supabase.auth.getSession()
    setSession(data?.session)
    console.log('Current session:', data?.session)
  }

  const testLogin = async (e) => {
    e.preventDefault()
    setError(null)
    setResult(null)

    try {
      console.log('Testing login...')
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) {
        console.error('Login error:', error)
        setError(error.message)
        return
      }

      console.log('Login success!')
      console.log('User:', data.user)
      console.log('Session:', data.session)
      setResult({
        user: data.user,
        session: data.session,
      })

      setSession(data.session)
    } catch (err) {
      console.error('Exception:', err)
      setError(err.message)
    }
  }

  const testSignUp = async (e) => {
    e.preventDefault()
    setError(null)
    setResult(null)

    try {
      console.log('Testing signup...')
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
      })

      if (error) {
        console.error('Signup error:', error)
        setError(error.message)
        return
      }

      console.log('Signup success!')
      console.log('User:', data.user)
      setResult({
        user: data.user,
        message: 'Check your email for confirmation (if enabled)',
      })
    } catch (err) {
      console.error('Exception:', err)
      setError(err.message)
    }
  }

  const testSignOut = async () => {
    const { error } = await supabase.auth.signOut()
    if (error) {
      setError(error.message)
    } else {
      setResult(null)
      setSession(null)
      console.log('Signed out')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Supabase Auth Test Page</h1>

        {/* Current Session */}
        <div className="bg-white p-6 rounded-lg shadow mb-6">
          <h2 className="text-xl font-semibold mb-4">Current Session</h2>
          <button
            onClick={testSession}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 mb-4"
          >
            Check Session
          </button>
          {session && (
            <pre className="bg-gray-100 p-4 rounded text-sm overflow-auto">
              {JSON.stringify(session, null, 2)}
            </pre>
          )}
          {!session && <p className="text-gray-500">No active session</p>}
        </div>

        {/* Login Form */}
        <div className="bg-white p-6 rounded-lg shadow mb-6">
          <h2 className="text-xl font-semibold mb-4">Test Login</h2>
          <form onSubmit={testLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 border rounded"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2 border rounded"
                required
              />
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
              >
                Login
              </button>
              <button
                type="button"
                onClick={testSignUp}
                className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700"
              >
                Sign Up
              </button>
              <button
                type="button"
                onClick={testSignOut}
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
              >
                Sign Out
              </button>
            </div>
          </form>
        </div>

        {/* Result */}
        {result && (
          <div className="bg-white p-6 rounded-lg shadow mb-6">
            <h2 className="text-xl font-semibold mb-4 text-green-600">Result</h2>
            <pre className="bg-gray-100 p-4 rounded text-sm overflow-auto">
              {JSON.stringify(result, null, 2)}
            </pre>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 p-6 rounded-lg">
            <h2 className="text-xl font-semibold mb-4 text-red-600">Error</h2>
            <pre className="text-red-700 text-sm overflow-auto">{error}</pre>
          </div>
        )}

        {/* Instructions */}
        <div className="bg-yellow-50 border border-yellow-200 p-6 rounded-lg mt-6">
          <h2 className="text-lg font-semibold mb-2 text-yellow-800">Testing Steps:</h2>
          <ol className="list-decimal list-inside space-y-1 text-sm text-yellow-700">
            <li>Open this page in Browser A (normal window)</li>
            <li>Create an account or login</li>
            <li>Open this page in Browser B (incognito or different browser)</li>
            <li>Login with the same credentials</li>
            <li>Check browser console (F12) for detailed logs</li>
            <li>Both browsers should show active sessions</li>
          </ol>
        </div>
      </div>
    </div>
  )
}
