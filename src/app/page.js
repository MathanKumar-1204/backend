import Link from 'next/link'

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-500 to-purple-600">
      <div className="min-h-screen flex flex-col items-center justify-center px-4">
        <div className="max-w-4xl w-full bg-white rounded-2xl shadow-2xl p-8 md:p-12">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
              Notification Management System
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              Track user logins by IP address and manage device-specific notifications
            </p>
            
            <div className="grid md:grid-cols-2 gap-6 mb-8">
              <div className="p-6 bg-indigo-50 rounded-lg">
                <h3 className="text-lg font-semibold text-indigo-900 mb-2">IP Tracking</h3>
                <p className="text-sm text-indigo-700">
                  Automatically track user logins with IP addresses and device fingerprints
                </p>
              </div>
              <div className="p-6 bg-purple-50 rounded-lg">
                <h3 className="text-lg font-semibold text-purple-900 mb-2">Device-Specific Notifications</h3>
                <p className="text-sm text-purple-700">
                  Notifications are marked as read per device, not per user
                </p>
              </div>
              <div className="p-6 bg-pink-50 rounded-lg">
                <h3 className="text-lg font-semibold text-pink-900 mb-2">Real-time Updates</h3>
                <p className="text-sm text-pink-700">
                  Receive instant notifications via Supabase real-time subscriptions
                </p>
              </div>
              <div className="p-6 bg-blue-50 rounded-lg">
                <h3 className="text-lg font-semibold text-blue-900 mb-2">Webhook Integration</h3>
                <p className="text-sm text-blue-700">
                  Admin can create notifications via webhook or admin panel
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/login"
                className="px-8 py-3 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-colors"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="px-8 py-3 bg-white text-indigo-600 font-semibold rounded-lg border-2 border-indigo-600 hover:bg-indigo-50 transition-colors"
              >
                Sign Up
              </Link>
              <Link
                href="/admin"
                className="px-8 py-3 bg-gray-600 text-white font-semibold rounded-lg hover:bg-gray-700 transition-colors"
              >
                Admin Panel
              </Link>
            </div>
          </div>
        </div>
        
        <div className="mt-8 text-white text-center">
          <p className="text-sm opacity-90">
            Built with Next.js, Supabase, and Tailwind CSS
          </p>
        </div>
      </div>
    </div>
  )
}
