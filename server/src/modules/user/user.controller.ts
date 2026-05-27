import type { Request, Response } from 'express'
import { asyncHandler } from '@/middlewares/asyncHandler'
import { ApiResponse } from '@/utils/ApiResponse'
import * as userService from './user.service'
import { ApiError } from '@/utils/ApiError'

function p(params: Record<string, unknown>, key: string): string {
  return String(params[key] ?? '')
}

export const getProfile = asyncHandler(async (req: Request, res: Response) => {
  const userId = (req as any).user.userId
  const profile = await userService.getProfile(userId)
  return ApiResponse.success(res, { data: profile })
})

export const getPublicProfile = asyncHandler(async (req: Request, res: Response) => {
  const id = p(req.params, 'id')
  const profile = await userService.getPublicProfile(id)
  return ApiResponse.success(res, { data: profile })
})

export const updateProfile = asyncHandler(async (req: Request, res: Response) => {
  const userId = (req as any).user.userId
  const profile = await userService.updateProfile(userId, req.body)
  return ApiResponse.success(res, { data: profile, message: 'Profile updated successfully' })
})

export const updatePreferences = asyncHandler(async (req: Request, res: Response) => {
  const userId = (req as any).user.userId
  const profile = await userService.updatePreferences(userId, req.body)
  return ApiResponse.success(res, { data: profile, message: 'Preferences updated successfully' })
})

export const updateLocation = asyncHandler(async (req: Request, res: Response) => {
  const userId = (req as any).user.userId
  const { district, area } = req.body
  if (!district) {
    throw new ApiError({ statusCode: 400, message: 'District is required' })
  }
  const profile = await userService.updateLocation(userId, district, area)
  return ApiResponse.success(res, { data: profile, message: 'Location updated successfully' })
})

export const updateFcmToken = asyncHandler(async (req: Request, res: Response) => {
  const userId = (req as any).user.userId
  const { fcmToken } = req.body
  if (!fcmToken) {
    throw new ApiError({ statusCode: 400, message: 'FCM Token is required' })
  }
  const user = await userService.updateFcmToken(userId, fcmToken)
  return ApiResponse.success(res, { data: user, message: 'FCM Token updated successfully' })
})

export const getSaved = asyncHandler(async (req: Request, res: Response) => {
  const userId = (req as any).user.userId
  const saved = await userService.getSavedNews(userId)
  return ApiResponse.success(res, { data: saved })
})

export const getHistory = asyncHandler(async (req: Request, res: Response) => {
  const userId = (req as any).user.userId
  const history = await userService.getReadHistory(userId)
  return ApiResponse.success(res, { data: history })
})

export const clearHistory = asyncHandler(async (req: Request, res: Response) => {
  const userId = (req as any).user.userId
  await userService.clearReadHistory(userId)
  return ApiResponse.success(res, { message: 'Read history cleared successfully' })
})

export const getStats = asyncHandler(async (req: Request, res: Response) => {
  const userId = (req as any).user.userId
  const stats = await userService.getUserStats(userId)
  return ApiResponse.success(res, { data: stats })
})

export const getUsersList = asyncHandler(async (req: Request, res: Response) => {
  const page = Number(req.query.page) || 1
  const limit = Number(req.query.limit) || 20
  const search = req.query.search as string | undefined
  const role = req.query.role as string | undefined
  const isBanned = req.query.isBanned !== undefined ? req.query.isBanned === 'true' : undefined

  const result = await userService.getUsersList({ page, limit, search, role, isBanned })
  return ApiResponse.success(res, {
    data: result.items,
    meta: {
      total: result.total,
      page: result.page,
      limit: result.limit,
      totalPages: result.totalPages,
    },
  })
})

export const banUser = asyncHandler(async (req: Request, res: Response) => {
  const userId = p(req.params, 'id')
  const operatorId = (req as any).user.userId

  const user = await userService.toggleUserBan(userId, operatorId)
  return ApiResponse.success(res, {
    data: user,
    message: user.isBanned ? 'User successfully banned' : 'User successfully unbanned',
  })
})
