import type { NextFunction, Request, Response } from 'express'
import { ApiError } from '@/utils/ApiError'

export function superAdminMiddleware(req: Request, _res: Response, next: NextFunction) {
  const user = (req as any).user
  if (!user || user.role !== 'superadmin') {
    return next(new ApiError({ statusCode: 403, message: 'Super Admin access required' }))
  }
  next()
}
