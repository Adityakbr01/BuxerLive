import { describe, it, expect } from 'bun:test'
import { ApiError } from '@/utils/ApiError'

describe('ApiError', () => {
  it('creates error with default values', () => {
    const err = new ApiError({})
    expect(err).toBeInstanceOf(Error)
    expect(err.statusCode).toBe(500)
    expect(err.message).toBe('Something went wrong')
    expect(err.success).toBe(false)
    expect(err.errors).toEqual([])
    expect(err.isOperational).toBe(true)
  })

  it('creates error with custom values', () => {
    const err = new ApiError({
      statusCode: 400,
      message: 'Bad request',
      errors: [{ field: 'email', message: 'Invalid email' }],
      errorCode: 'VALIDATION_ERROR',
    })
    expect(err.statusCode).toBe(400)
    expect(err.message).toBe('Bad request')
    expect(err.errors).toHaveLength(1)
    expect(err.errors[0]?.field).toBe('email')
    expect(err.errorCode).toBe('VALIDATION_ERROR')
  })

  it('captures stack trace', () => {
    const err = new ApiError({ statusCode: 401 })
    expect(err.stack).toBeDefined()
  })
})
