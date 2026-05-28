import type { Request, Response } from 'express'
import { OAuth2Client } from 'google-auth-library'
import { asyncHandler } from '@/middlewares/asyncHandler'
import { ApiResponse } from '@/utils/ApiResponse'
import { ApiError } from '@/utils/ApiError'
import ENV from '@/configs/ENV'
import {
  handleGoogleLogin,
  refreshTokens,
  getProfile,
  updateProfile,
  handleTestLogin,
  logoutUser,
  deleteOwnAccount,
} from './auth.service'

const googleClient = new OAuth2Client(ENV.GOOGLE_CLIENT_ID)

export const googleMobile = asyncHandler(async (req: Request, res: Response) => {
  const { idToken } = req.body

  if (!idToken) {
    throw new ApiError({ statusCode: 400, message: 'ID token required' })
  }

  const ticket = await googleClient.verifyIdToken({
    idToken,
    audience: ENV.GOOGLE_CLIENT_ID,
  })
  const payload = ticket.getPayload()

  if (!payload?.sub) {
    throw new ApiError({ statusCode: 401, message: 'Invalid Google token' })
  }

  const result = await handleGoogleLogin({
    id: payload.sub,
    displayName: payload.name || 'User',
    email: payload.email,
    photo: payload.picture,
  })

  return ApiResponse.success(res, {
    data: { user: result.user, token: result.token, refreshToken: result.refreshToken },
  })
})

export const refresh = asyncHandler(async (req: Request, res: Response) => {
  const { refreshToken } = req.body
  if (!refreshToken) {
    throw new ApiError({ statusCode: 400, message: 'Refresh token required' })
  }

  const tokens = await refreshTokens(refreshToken)
  return ApiResponse.success(res, { data: tokens })
})

export const me = asyncHandler(async (req: Request, res: Response) => {
  const user = await getProfile((req as any).user.userId)
  return ApiResponse.success(res, { data: user })
})

export const updateProfileHandler = asyncHandler(async (req: Request, res: Response) => {
  const user = await updateProfile((req as any).user.userId, req.body)
  return ApiResponse.success(res, { data: user, message: 'Profile updated' })
})

export const logout = asyncHandler(async (req: Request, res: Response) => {
  await logoutUser((req as any).user.userId)
  return ApiResponse.success(res, { message: 'Logged out' })
})

export const deleteAccount = asyncHandler(async (req: Request, res: Response) => {
  await deleteOwnAccount((req as any).user.userId)
  return ApiResponse.success(res, { message: 'Account deleted' })
})

export const testLogin = asyncHandler(async (req: Request, res: Response) => {
  const { role } = req.body
  if (!role || !['user', 'admin', 'superadmin'].includes(role)) {
    throw new ApiError({ statusCode: 400, message: 'Invalid role' })
  }

  const result = await handleTestLogin(role)
  return ApiResponse.success(res, {
    data: { user: result.user, token: result.token, refreshToken: result.refreshToken },
  })
})
