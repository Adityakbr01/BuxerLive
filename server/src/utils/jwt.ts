import jwt from 'jsonwebtoken'
import ENV from '@/configs/ENV'

export function signAccessToken(payload: { userId: string; email?: string; role: string }) {
  return jwt.sign(payload, ENV.JWT_SECRET, { expiresIn: '30d' })
}

export function signRefreshToken(payload: { userId: string }) {
  return jwt.sign(payload, ENV.JWT_REFRESH_SECRET, { expiresIn: '90d' })
}

export function verifyAccessToken(token: string) {
  return jwt.verify(token, ENV.JWT_SECRET) as { userId: string; email?: string; role: string }
}

export function verifyRefreshToken(token: string) {
  return jwt.verify(token, ENV.JWT_REFRESH_SECRET) as { userId: string }
}
