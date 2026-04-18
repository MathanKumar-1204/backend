export async function getIPAddress() {
  try {
    const response = await fetch('https://api.ipify.org?format=json')
    const data = await response.json()
    return data.ip
  } catch (error) {
    console.error('Error fetching IP address:', error)
    return 'unknown'
  }
}

export function generateDeviceFingerprint() {
  const navigatorInfo = [
    navigator.userAgent,
    navigator.language,
    screen.height,
    screen.width,
    screen.colorDepth,
    new Date().getTimezoneOffset(),
    navigator.hardwareConcurrency || 1,
  ].join('|')

  // Simple hash function
  let hash = 0
  for (let i = 0; i < navigatorInfo.length; i++) {
    const char = navigatorInfo.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash
  }
  
  return Math.abs(hash).toString(36)
}
