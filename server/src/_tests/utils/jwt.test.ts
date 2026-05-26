import { describe, it, expect } from 'bun:test'
import '../setup'
import { signAccessToken, signRefreshToken, verifyAccessToken, verifyRefreshToken } from '@/utils/jwt'

describe('JWT utils', () => {
  const payload = { userId: '123', email: 'test@test.com', role: 'user' as const }

  it('signAccessToken creates a valid token', () => {
    const token = signAccessToken(payload)
    expect(typeof token).toBe('string')
    expect(token.split('.').length).toBe(3)
  })

  it('signRefreshToken creates a valid token', () => {
    const token = signRefreshToken({ userId: '123' })
    expect(typeof token).toBe('string')
    expect(token.split('.').length).toBe(3)
  })

  it('verifyAccessToken returns correct payload', () => {
    const token = signAccessToken(payload)
    const decoded = verifyAccessToken(token)
    expect(decoded.userId).toBe('123')
    expect(decoded.email).toBe('test@test.com')
    expect(decoded.role).toBe('user')
  })

  it('verifyRefreshToken returns correct userId', () => {
    const token = signRefreshToken({ userId: '123' })
    const decoded = verifyRefreshToken(token)
    expect(decoded.userId).toBe('123')
  })

  it('verifyAccessToken throws for invalid token', () => {
    expect(() => verifyAccessToken('invalid.token.here')).toThrow()
  })

  it('verifyRefreshToken throws for invalid token', () => {
    expect(() => verifyRefreshToken('invalid.token.here')).toThrow()
  })
})
