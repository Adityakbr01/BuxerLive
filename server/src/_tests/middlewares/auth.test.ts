import { describe, it, expect, mock } from 'bun:test'
import type { Request, Response } from 'express'
import '../setup'
import { authMiddleware, optionalAuth } from '@/middlewares/auth'
import * as jwt from '@/utils/jwt'

function mockReqRes() {
  const req = { headers: {} } as Request
  const res = {} as Response
  const next = mock((_err?: unknown) => {})
  return { req, res, next }
}

describe('authMiddleware', () => {
  it('passes with valid Bearer token', () => {
    const token = jwt.signAccessToken({ userId: '1', email: 'a@b.com', role: 'user' })
    const { req, res, next } = mockReqRes()
    req.headers = { authorization: `Bearer ${token}` }

    authMiddleware(req, res, next)

    expect(next).toHaveBeenCalled()
    expect(next.mock.calls[0]?.[0]).toBeUndefined()
    expect((req as any).user).toBeDefined()
    expect((req as any).user.userId).toBe('1')
  })

  it('fails with no authorization header', () => {
    const { req, res, next } = mockReqRes()

    authMiddleware(req, res, next)

    expect(next).toHaveBeenCalled()
    const err = next.mock.calls[0]?.[0] as any
    expect(err?.statusCode).toBe(401)
    expect(err?.message).toBe('Login karein')
  })

  it('fails with malformed header', () => {
    const { req, res, next } = mockReqRes()
    req.headers = { authorization: 'Basic abc' }

    authMiddleware(req, res, next)

    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({ statusCode: 401, message: 'Login karein' }),
    )
  })

  it('fails with invalid token', () => {
    const { req, res, next } = mockReqRes()
    req.headers = { authorization: 'Bearer invalid.token.here' }

    authMiddleware(req, res, next)

    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({ statusCode: 401 }),
    )
  })

  it('fails with expired token', () => {
    const { req, res, next } = mockReqRes()
    req.headers = { authorization: 'Bearer expired.token.here' }

    authMiddleware(req, res, next)

    expect(next).toHaveBeenCalledWith(
      expect.objectContaining({ statusCode: 401 }),
    )
  })
})

describe('optionalAuth', () => {
  it('attaches user when valid token present', () => {
    const token = jwt.signAccessToken({ userId: '1', email: 'a@b.com', role: 'user' })
    const { req, res, next } = mockReqRes()
    req.headers = { authorization: `Bearer ${token}` }

    optionalAuth(req, res, next)

    expect(next).toHaveBeenCalled()
    expect((req as any).user).toBeDefined()
  })

  it('calls next without user when no token', () => {
    const { req, res, next } = mockReqRes()

    optionalAuth(req, res, next)

    expect(next).toHaveBeenCalled()
    expect((req as any).user).toBeUndefined()
  })

  it('calls next without user for invalid token', () => {
    const { req, res, next } = mockReqRes()
    req.headers = { authorization: 'Bearer bad.token' }

    optionalAuth(req, res, next)

    expect(next).toHaveBeenCalled()
    expect((req as any).user).toBeUndefined()
  })
})
