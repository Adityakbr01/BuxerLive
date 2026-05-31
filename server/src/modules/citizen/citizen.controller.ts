import type { Request, Response } from 'express'
import { asyncHandler } from '@/middlewares/asyncHandler'
import { ApiResponse } from '@/utils/ApiResponse'
import * as citizenService from './citizen.service'

export const submit = asyncHandler(async (req: Request, res: Response) => {
  const userId = (req as any).user.userId
  const submission = await citizenService.createSubmission(userId, req.body)
  return ApiResponse.success(res, { data: submission, message: 'News tip submitted successfully', statusCode: 201 })
})

function p(params: Record<string, unknown>, key: string): string {
  return String(params[key] ?? '')
}

export const getMySubmissions = asyncHandler(async (req: Request, res: Response) => {
  const userId = (req as any).user.userId
  const list = await citizenService.getMySubmissions(userId)
  return ApiResponse.success(res, { data: list })
})

export const getDetails = asyncHandler(async (req: Request, res: Response) => {
  const id = p(req.params, 'id')
  const userId = (req as any).user.userId
  const userRole = (req as any).user.role
  const detail = await citizenService.getSubmissionDetails(id, userId, userRole)
  return ApiResponse.success(res, { data: detail })
})

// Admin endpoints

export const adminGetPending = asyncHandler(async (_req: Request, res: Response) => {
  const list = await citizenService.getPendingSubmissions()
  return ApiResponse.success(res, { data: list })
})

export const adminReview = asyncHandler(async (req: Request, res: Response) => {
  const id = p(req.params, 'id')
  const adminId = (req as any).user.userId
  const { status, reviewNote } = req.body
  const result = await citizenService.reviewSubmission(id, adminId, status, reviewNote)
  return ApiResponse.success(res, { data: result, message: `Submission reviewed successfully: ${status}` })
})

export const adminGetDetails = asyncHandler(async (req: Request, res: Response) => {
  const id = p(req.params, 'id')
  const detail = await citizenService.getSubmissionDetailsForAdmin(id)
  return ApiResponse.success(res, { data: detail })
})

