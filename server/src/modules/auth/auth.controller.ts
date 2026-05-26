import type { Request, Response } from 'express'
import passport from '@/configs/passport'
import { asyncHandler } from '@/middlewares/asyncHandler'
import { ApiResponse } from '@/utils/ApiResponse'
import { ApiError } from '@/utils/ApiError'
import { handleGoogleLogin, refreshTokens, getProfile } from './auth.service'
import { deleteUserAccount } from './auth.dao'

interface GoogleTokenInfo {
  sub?: string
  name?: string
  email?: string
  picture?: string
}

export const googleAuth = passport.authenticate('google', { scope: ['profile', 'email'], session: false })

export const googleCallback = asyncHandler(async (req: Request, res: Response) => {
  const authUser = (req as any).user
  const result = await handleGoogleLogin({
    id: authUser.googleId,
    displayName: authUser.name,
    email: authUser.email,
    photo: authUser.avatar,
  })

  res.redirect(`buxarlive://auth/callback?token=${result.token}&refreshToken=${result.refreshToken}`)
})

export const googleMobile = asyncHandler(async (req: Request, res: Response) => {
  const { accessToken } = req.body
  if (!accessToken) {
    throw new ApiError({ statusCode: 400, message: 'Access token required' })
  }

  const response = await fetch(`https://www.googleapis.com/oauth2/v3/tokeninfo?access_token=${accessToken}`)
  const profile = (await response.json()) as GoogleTokenInfo

  if (!profile.sub) {
    throw new ApiError({ statusCode: 401, message: 'Invalid Google token' })
  }

  const result = await handleGoogleLogin({
    id: profile.sub,
    displayName: profile.name || 'User',
    email: profile.email,
    photo: profile.picture,
  })

  return ApiResponse.success(res, { data: { user: result.user, token: result.token, refreshToken: result.refreshToken } })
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

export const logout = asyncHandler(async (_req: Request, res: Response) => {
  return ApiResponse.success(res, { message: 'Logged out' })
})

export const deleteAccount = asyncHandler(async (req: Request, res: Response) => {
  await deleteUserAccount((req as any).user.userId)
  return ApiResponse.success(res, { message: 'Account deleted' })
})