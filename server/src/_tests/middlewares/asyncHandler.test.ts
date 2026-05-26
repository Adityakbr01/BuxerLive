import { describe, it, expect, mock } from 'bun:test'
import type { Request, Response, NextFunction } from 'express'
import { asyncHandler } from '@/middlewares/asyncHandler'
import { ApiError } from '@/utils/ApiError'

function mockReqRes() {
  const req = {} as Request
  const res = {} as Response
  const next = mock((_err?: unknown) => {})
  return { req, res, next }
}

describe('asyncHandler', () => {
  it('calls the wrapped handler', async () => {
    const handler = mock(async (_req: Request, _res: Response, _next: NextFunction) => {})
    const wrapped = asyncHandler(handler)
    const { req, res, next } = mockReqRes()

    wrapped(req, res, next)

    await new Promise(r => setTimeout(r, 0))
    expect(handler).toHaveBeenCalled()
    expect(next).not.toHaveBeenCalled()
  })

  it('passes error to next when handler throws', async () => {
    const handler = mock(async (_req: Request, _res: Response, _next: NextFunction) => {
      throw new ApiError({ statusCode: 400, message: 'Test error' })
    })
    const wrapped = asyncHandler(handler)
    const { req, res, next } = mockReqRes()

    wrapped(req, res, next)

    await new Promise(r => setTimeout(r, 0))
    expect(next).toHaveBeenCalledWith(expect.objectContaining({ statusCode: 400, message: 'Test error' }))
  })

  it('passes non-ApiError to next', async () => {
    const handler = mock(async (_req: Request, _res: Response, _next: NextFunction) => {
      throw new Error('Something unexpected')
    })
    const wrapped = asyncHandler(handler)
    const { req, res, next } = mockReqRes()

    wrapped(req, res, next)

    await new Promise(r => setTimeout(r, 0))
    expect(next).toHaveBeenCalledWith(expect.objectContaining({ message: 'Something unexpected' }))
  })
})
