import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        get(name) {
          // Get cookie value
          const value = document.cookie.match(`(^|;)\\s*${name}\\s*=\\s*([^;]+)`)
          return value ? decodeURIComponent(value.pop()) : null
        },
        set(name, value, options) {
          // Set cookie with options
          let cookieStr = `${name}=${encodeURIComponent(value)}`
          if (options?.maxAge) cookieStr += `; Max-Age=${options.maxAge}`
          if (options?.path) cookieStr += `; Path=${options.path}`
          if (options?.secure) cookieStr += '; Secure'
          if (options?.sameSite) cookieStr += `; SameSite=${options.sameSite}`
          document.cookie = cookieStr
        },
        remove(name, options) {
          // Remove cookie
          document.cookie = `${name}=; Max-Age=0; Path=${options?.path || '/'}`
        },
      },
    }
  )
}
