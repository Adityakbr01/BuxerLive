import type { Request, Response } from 'express'
import { asyncHandler } from '@/middlewares/asyncHandler'
import { ApiResponse } from '@/utils/ApiResponse'
import * as badgesService from './badges.service'

export const getAll = asyncHandler(async (_req: Request, res: Response) => {
  const list = await badgesService.getAllBadges()
  return ApiResponse.success(res, { data: list })
})

export const getMyBadges = asyncHandler(async (req: Request, res: Response) => {
  const userId = (req as any).user.userId
  const myBadges = await badgesService.getUserEarnedBadges(userId)
  return ApiResponse.success(res, { data: myBadges })
})

export const getLeaderboard = asyncHandler(async (_req: Request, res: Response) => {
  const leaderboard = await badgesService.getPointsLeaderboard()
  return ApiResponse.success(res, { data: leaderboard })
})

export const getProgress = asyncHandler(async (req: Request, res: Response) => {
  const userId = (req as any).user.userId
  const progressList = await badgesService.getBadgeProgress(userId)
  return ApiResponse.success(res, { data: progressList })
})
