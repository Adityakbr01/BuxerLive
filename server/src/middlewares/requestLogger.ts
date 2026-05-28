import type { NextFunction, Request, Response } from 'express'
import { logger } from '@/utils/logger'

export function requestLogger(req: Request, res: Response, next: NextFunction) {
  const start = Date.now()

  const originalJson = res.json.bind(res)
  const originalSend = res.send.bind(res)

  let responseBody: unknown = null

  res.json = function (body: unknown) {
    responseBody = body
    return originalJson(body)
  }

  res.send = function (body: unknown) {
    responseBody = body
    return originalSend(body)
  }

  res.once('finish', () => {
    const duration = Date.now() - start
    const statusCode = res.statusCode
    const level = statusCode >= 500 ? 'error' : statusCode >= 400 ? 'warn' : 'info'

    const logData: Record<string, unknown> = {
      method: req.method,
      url: req.originalUrl,
      status: statusCode,
      duration: `${duration}ms`,
    }

    if (statusCode >= 400 && responseBody) {
      logData.response = responseBody
    }

    logger.log(level, `${req.method} ${req.originalUrl} ${statusCode}`, logData)
  })

  next()
}
