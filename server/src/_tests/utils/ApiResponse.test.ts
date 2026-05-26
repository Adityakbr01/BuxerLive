import { describe, it, expect, mock } from 'bun:test'
import type { Response } from 'express'
import { ApiResponse } from '@/utils/ApiResponse'

function mockResponse() {
  const json = mock((_body: unknown) => ({} as Response))
  const status = mock((_code: number) => ({ json } as unknown as Response))
  return { json, status, res: { status } as unknown as Response }
}

describe('ApiResponse', () => {
  it('sends success response with defaults', () => {
    const { res, status, json } = mockResponse()
    ApiResponse.success(res, {})

    expect(status).toHaveBeenCalledWith(200)
    expect(json).toHaveBeenCalledWith({
      success: true,
      message: 'Success',
      data: undefined,
      meta: { isCache: false },
    })
  })

  it('sends success response with custom data', () => {
    const { res, status, json } = mockResponse()
    ApiResponse.success(res, {
      data: { user: { id: '1', name: 'Test' } },
      message: 'User created',
      statusCode: 201,
    })

    expect(status).toHaveBeenCalledWith(201)
    expect(json).toHaveBeenCalledWith({
      success: true,
      message: 'User created',
      data: { user: { id: '1', name: 'Test' } },
      meta: { isCache: false },
    })
  })

  it('sends success response with meta', () => {
    const { res, json } = mockResponse()
    ApiResponse.success(res, {
      data: [],
      meta: { page: 1, total: 10 },
    })

    expect(json).toHaveBeenCalledWith({
      success: true,
      message: 'Success',
      data: [],
      meta: { page: 1, total: 10, isCache: false },
    })
  })
})
