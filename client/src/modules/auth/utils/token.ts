import { storage } from '@/lib/storage'

export function getStoredToken() {
  return storage.getString('token')
}

export function getStoredRefreshToken() {
  return storage.getString('refreshToken')
}

export function isTokenExpired(token: string): boolean {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]))
    return Date.now() >= payload.exp * 1000
  } catch {
    return true
  }
}
