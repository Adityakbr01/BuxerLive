import type { Request, Response, NextFunction } from 'express'
import { verifyAccessToken } from '@/utils/jwt'
import { ApiError } from '@/utils/ApiError'

export interface JwtPayload {
  userId: string
  email?: string
  role: string
}

export function authMiddleware(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization
  if (!header?.startsWith('Bearer ')) {
    return next(new ApiError({ statusCode: 401, message: 'Login karein' }))
  }

  const token = header.split(' ')[1]
  if (!token) {
    return next(new ApiError({ statusCode: 401, message: 'Login karein' }))
  }

  try {
    ;(req as any).user = verifyAccessToken(token)
    next()
  } catch {
    return next(new ApiError({ statusCode: 401, message: 'Token expired ya invalid hai' }))
  }
}

export function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization
  if (header?.startsWith('Bearer ')) {
    const token = header.split(' ')[1]
    if (token) {
      try {
        ;(req as any).user = verifyAccessToken(token)
      } catch {}
    }
  }
  next()
}
