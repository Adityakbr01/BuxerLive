import ENV from '@/configs/ENV'
import { logger } from '@/utils/logger'
import type { NextFunction, Request, Response } from 'express'

const resolveError = (err: unknown) => {
  const error = err as Record<string, unknown> | undefined
  return {
    statusCode: (error?.statusCode as number) || 500,
    message: err instanceof Error ? err.message : 'Something went wrong',
    errors: (error?.errors as { field?: string; message: string }[]) || [],
  }
}

export const errorHandler = (
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction,
) => {
  const { statusCode, message, errors } = resolveError(err)

  const logData: Record<string, unknown> = {
    method: req.method,
    url: req.originalUrl,
    statusCode,
  }

  if (ENV.NODE_ENV === 'development') {
    logData.stack = err instanceof Error ? err.stack : undefined
    logData.err = err
  }

  if (statusCode >= 500) {
    logger.error(`${message}`, logData)
  } else {
    logger.warn(`${message}`, logData)
  }

  res.status(statusCode).json({
    success: false,
    message,
    errors: errors || [],
    ...(ENV.NODE_ENV === 'development' && {
      stack: err instanceof Error ? err.stack : 'No stack trace available',
    }),
  })
}
