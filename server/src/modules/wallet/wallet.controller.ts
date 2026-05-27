import type { Request, Response } from 'express'
import { asyncHandler } from '@/middlewares/asyncHandler'
import { ApiResponse } from '@/utils/ApiResponse'
import * as walletService from './wallet.service'

function p(params: Record<string, unknown>, key: string): string {
  return String(params[key] ?? '')
}

export const getBalance = asyncHandler(async (req: Request, res: Response) => {
  const userId = (req as any).user.userId
  const balance = await walletService.getWalletBalance(userId)
  return ApiResponse.success(res, { data: balance })
})

export const getTransactions = asyncHandler(async (req: Request, res: Response) => {
  const userId = (req as any).user.userId
  const page = Number(req.query.page) || 1
  const limit = Number(req.query.limit) || 20
  const result = await walletService.getCoinTransactions(userId, page, limit)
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

export const getWithdrawals = asyncHandler(async (req: Request, res: Response) => {
  const userId = (req as any).user.userId
  const withdrawals = await walletService.getWithdrawalHistory(userId)
  return ApiResponse.success(res, { data: withdrawals })
})

export const withdraw = asyncHandler(async (req: Request, res: Response) => {
  const userId = (req as any).user.userId
  const { upi, name, coins } = req.body
  const result = await walletService.requestWithdrawal(userId, upi, name, Number(coins))
  return ApiResponse.success(res, { data: result, message: 'Withdrawal request placed successfully' })
})

export const getRates = asyncHandler(async (_req: Request, res: Response) => {
  // Return configuration rates
  const rates = {
    minWithdrawalCoins: Number(process.env.MIN_WITHDRAWAL_COINS || 500),
    coinsToInrRate: Number(process.env.COINS_TO_INR_RATE || 10),
  }
  return ApiResponse.success(res, { data: rates })
})

// Webhook endpoint (Requires no authentication as it is triggered by Razorpay)
export const payoutWebhook = asyncHandler(async (req: Request, res: Response) => {
  // In a real production app, verify the webhook signature here
  await walletService.handlePayoutWebhook(req.body)
  return res.status(200).json({ status: 'received' })
})

// --- Admin endpoints ---

export const adminGetPending = asyncHandler(async (_req: Request, res: Response) => {
  const list = await walletService.getPendingWithdrawals()
  return ApiResponse.success(res, { data: list })
})

export const adminApprove = asyncHandler(async (req: Request, res: Response) => {
  const id = p(req.params, 'id')
  const result = await walletService.triggerRazorpayPayout(id)
  return ApiResponse.success(res, { data: result, message: 'Payout approved and triggered successfully' })
})

export const adminReject = asyncHandler(async (req: Request, res: Response) => {
  const id = p(req.params, 'id')
  const { reason } = req.body
  const result = await walletService.rejectWithdrawal(id, reason || 'Rejected by Admin')
  return ApiResponse.success(res, { data: result, message: 'Withdrawal request rejected and refunded' })
})
