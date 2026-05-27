const raw = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5000'
export const API_BASE = raw.replace(/\/api\/?$/, '')
