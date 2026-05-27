import type { Request, Response } from 'express'
import { asyncHandler } from '@/middlewares/asyncHandler'
import { ApiResponse } from '@/utils/ApiResponse'
import * as referralService from './referral.service'
import { ApiError } from '@/utils/ApiError'

export const getStats = asyncHandler(async (req: Request, res: Response) => {
  const userId = (req as any).user.userId
  const stats = await referralService.getReferralStats(userId)
  return ApiResponse.success(res, { data: stats })
})

export const getHistory = asyncHandler(async (req: Request, res: Response) => {
  const userId = (req as any).user.userId
  const history = await referralService.getReferralHistory(userId)
  return ApiResponse.success(res, { data: history })
})

export const apply = asyncHandler(async (req: Request, res: Response) => {
  const userId = (req as any).user.userId
  const { code } = req.body

  if (!code) {
    throw new ApiError({ statusCode: 400, message: 'Referral code is required' })
  }

  const transaction = await referralService.applyReferralCode(userId, code)
  return ApiResponse.success(res, { data: transaction, message: 'Referral code applied successfully!' })
})

export const getLeaderboard = asyncHandler(async (_req: Request, res: Response) => {
  const leaderboard = await referralService.getReferrerLeaderboard()
  return ApiResponse.success(res, { data: leaderboard })
})
