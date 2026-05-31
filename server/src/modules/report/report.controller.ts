import type { Request, Response } from 'express'
import { asyncHandler } from '@/middlewares/asyncHandler'
import { ApiResponse } from '@/utils/ApiResponse'
import { ApiError } from '@/utils/ApiError'
import * as reportService from './report.service'
import * as threadService from './report-thread.service'
import * as analyticsService from './analytics.service'

function p(params: Record<string, unknown>, key: string): string {
  return String(params[key] ?? '')
}

export const createReport = asyncHandler(async (req: Request, res: Response) => {
  const userId = (req as any).user.userId
  const report = await reportService.createReport(userId, req.body)
  return ApiResponse.success(res, { data: report, message: 'Report created', statusCode: 201 })
})

export const getReports = asyncHandler(async (req: Request, res: Response) => {
  const { status, category, subCategory, district, area, sort, page, limit, tags } = req.query
  const result = await reportService.getReports({
    status: status as any,
    category: category as any,
    subCategory: subCategory as string,
    district: district as string,
    area: area as string,
    sort: sort as any,
    page: page ? parseInt(page as string, 10) : undefined,
    limit: limit ? parseInt(limit as string, 10) : undefined,
    tags: tags ? (tags as string).split(',') : undefined,
  })
  return ApiResponse.success(res, { data: result.reports, meta: { total: result.total, page: result.page, totalPages: result.totalPages } })
})

export const getTrendingReports = asyncHandler(async (_req: Request, res: Response) => {
  const reports = await reportService.getTrendingReports()
  return ApiResponse.success(res, { data: reports })
})

export const getNearbyReports = asyncHandler(async (req: Request, res: Response) => {
  const { lng, lat, maxDistance, limit, status } = req.query
  if (!lng || !lat) throw new ApiError({ statusCode: 400, message: 'lng and lat required' })
  const reports = await reportService.getNearbyReports({
    lng: parseFloat(lng as string),
    lat: parseFloat(lat as string),
    maxDistance: maxDistance ? parseInt(maxDistance as string, 10) : undefined,
    limit: limit ? parseInt(limit as string, 10) : undefined,
    status: status as any,
  })
  return ApiResponse.success(res, { data: reports })
})

export const getReportsByDistrict = asyncHandler(async (req: Request, res: Response) => {
  const district = p(req.params, 'district')
  const page = req.query.page ? parseInt(req.query.page as string, 10) : undefined
  const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : undefined
  const result = await reportService.getReportsByDistrict(district, page, limit)
  return ApiResponse.success(res, { data: result.reports, meta: { total: result.total, page: result.page, totalPages: result.totalPages } })
})

export const getReportById = asyncHandler(async (req: Request, res: Response) => {
  const id = p(req.params, 'id')
  const report = await reportService.getReportById(id)
  return ApiResponse.success(res, { data: report })
})

export const updateReport = asyncHandler(async (req: Request, res: Response) => {
  const id = p(req.params, 'id')
  const userId = (req as any).user.userId
  const report = await reportService.updateReport(id, userId, req.body)
  return ApiResponse.success(res, { data: report, message: 'Updated' })
})

export const deleteReport = asyncHandler(async (req: Request, res: Response) => {
  const id = p(req.params, 'id')
  const userId = (req as any).user.userId
  const userRole = (req as any).user.role
  await reportService.deleteReport(id, userId, userRole)
  return ApiResponse.success(res, { message: 'Deleted' })
})

export const toggleUpvote = asyncHandler(async (req: Request, res: Response) => {
  const id = p(req.params, 'id')
  const userId = (req as any).user.userId
  const result = await reportService.toggleUpvote(id, userId)
  return ApiResponse.success(res, { data: result })
})

export const toggleDownvote = asyncHandler(async (req: Request, res: Response) => {
  const id = p(req.params, 'id')
  const userId = (req as any).user.userId
  const result = await reportService.toggleDownvote(id, userId)
  return ApiResponse.success(res, { data: result })
})

export const toggleVerify = asyncHandler(async (req: Request, res: Response) => {
  const id = p(req.params, 'id')
  const userId = (req as any).user.userId
  const result = await reportService.toggleVerify(id, userId)
  return ApiResponse.success(res, { data: result })
})

export const updateStatus = asyncHandler(async (req: Request, res: Response) => {
  const id = p(req.params, 'id')
  const userId = (req as any).user.userId
  const userRole = (req as any).user.role
  const { status, note } = req.body
  const report = await reportService.updateReportStatus(id, userId, userRole, status, note)
  return ApiResponse.success(res, { data: report, message: `Status: ${status}` })
})

export const getTimeline = asyncHandler(async (req: Request, res: Response) => {
  const id = p(req.params, 'id')
  const timeline = await reportService.getTimeline(id)
  return ApiResponse.success(res, { data: timeline })
})

export const addUpdatePhoto = asyncHandler(async (req: Request, res: Response) => {
  const id = p(req.params, 'id')
  const userId = (req as any).user.userId
  const { url, caption } = req.body
  const report = await reportService.addUpdatePhoto(id, userId, url, caption)
  return ApiResponse.success(res, { data: report, message: 'Photo added' })
})

export const getMyReports = asyncHandler(async (req: Request, res: Response) => {
  const userId = (req as any).user.userId
  const page = req.query.page ? parseInt(req.query.page as string, 10) : undefined
  const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : undefined
  const result = await reportService.getMyReports(userId, page, limit)
  return ApiResponse.success(res, { data: result.reports, meta: { total: result.page, page: result.page, totalPages: result.totalPages } })
})

export const toggleFollow = asyncHandler(async (req: Request, res: Response) => {
  const id = p(req.params, 'id')
  const userId = (req as any).user.userId
  const result = await reportService.toggleFollow(id, userId)
  return ApiResponse.success(res, { data: result })
})

export const getFollowedReports = asyncHandler(async (req: Request, res: Response) => {
  const userId = (req as any).user.userId
  const page = req.query.page ? parseInt(req.query.page as string, 10) : undefined
  const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : undefined
  const result = await reportService.getFollowedReports(userId, page, limit)
  return ApiResponse.success(res, { data: result.reports })
})

// Thread

export const getThread = asyncHandler(async (req: Request, res: Response) => {
  const id = p(req.params, 'id')
  const page = req.query.page ? parseInt(req.query.page as string, 10) : undefined
  const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : undefined
  const result = await threadService.getThread(id, page, limit)
  return ApiResponse.success(res, { data: result.comments, meta: { total: result.total, page: result.page, totalPages: result.totalPages } })
})

export const addComment = asyncHandler(async (req: Request, res: Response) => {
  const id = p(req.params, 'id')
  const userId = (req as any).user.userId
  const { text, textHi, parentId } = req.body
  const comment = await threadService.addComment(id, userId, text, textHi, parentId)
  return ApiResponse.success(res, { data: comment, message: 'Comment added', statusCode: 201 })
})

export const editComment = asyncHandler(async (req: Request, res: Response) => {
  const commentId = p(req.params, 'commentId')
  const userId = (req as any).user.userId
  const { text, textHi } = req.body
  const comment = await threadService.editComment(commentId, userId, text, textHi)
  return ApiResponse.success(res, { data: comment, message: 'Updated' })
})

export const deleteComment = asyncHandler(async (req: Request, res: Response) => {
  const commentId = p(req.params, 'commentId')
  const userId = (req as any).user.userId
  await threadService.deleteComment(commentId, userId)
  return ApiResponse.success(res, { message: 'Deleted' })
})

export const toggleCommentLike = asyncHandler(async (req: Request, res: Response) => {
  const commentId = p(req.params, 'commentId')
  const userId = (req as any).user.userId
  const result = await threadService.toggleLike(commentId, userId)
  return ApiResponse.success(res, { data: result })
})

// Analytics

export const getAnalyticsSummary = asyncHandler(async (_req: Request, res: Response) => {
  const data = await analyticsService.getSummary()
  return ApiResponse.success(res, { data })
})

export const getAnalyticsByCategory = asyncHandler(async (_req: Request, res: Response) => {
  const data = await analyticsService.getByCategory()
  return ApiResponse.success(res, { data })
})

export const getAnalyticsByDistrict = asyncHandler(async (_req: Request, res: Response) => {
  const data = await analyticsService.getByDistrict()
  return ApiResponse.success(res, { data })
})

export const getAnalyticsActiveUsers = asyncHandler(async (_req: Request, res: Response) => {
  const data = await analyticsService.getActiveUsers()
  return ApiResponse.success(res, { data })
})

export const getAnalyticsTrending = asyncHandler(async (_req: Request, res: Response) => {
  const data = await analyticsService.getTrendingIssues()
  return ApiResponse.success(res, { data })
})

export const getAnalyticsTimeline = asyncHandler(async (req: Request, res: Response) => {
  const days = req.query.days ? parseInt(req.query.days as string, 10) : 30
  const data = await analyticsService.getTimelineStats(days)
  return ApiResponse.success(res, { data })
})

export const getAnalyticsResolutionRate = asyncHandler(async (_req: Request, res: Response) => {
  const data = await analyticsService.getResolutionRate()
  return ApiResponse.success(res, { data })
})

// Admin

export const adminGetAllReports = asyncHandler(async (req: Request, res: Response) => {
  const { status, category, district, page, limit } = req.query
  const result = await reportService.adminGetAllReports({
    status: status as any,
    category: category as any,
    district: district as string,
    page: page ? parseInt(page as string, 10) : undefined,
    limit: limit ? parseInt(limit as string, 10) : undefined,
  })
  return ApiResponse.success(res, { data: result.reports, meta: { total: result.total, page: result.page, totalPages: result.totalPages } })
})

export const adminUpdateStatus = asyncHandler(async (req: Request, res: Response) => {
  const id = p(req.params, 'id')
  const adminId = (req as any).user.userId
  const { status, note } = req.body
  const report = await reportService.adminUpdateStatus(id, adminId, status, note)
  return ApiResponse.success(res, { data: report, message: `Status: ${status}` })
})

export const adminDeleteReport = asyncHandler(async (req: Request, res: Response) => {
  const id = p(req.params, 'id')
  await reportService.adminDeleteReport(id)
  return ApiResponse.success(res, { message: 'Deleted' })
})

export const adminSetVerification = asyncHandler(async (req: Request, res: Response) => {
  const id = p(req.params, 'id')
  const { level } = req.body
  const report = await reportService.adminSetVerification(id, level)
  return ApiResponse.success(res, { data: report, message: `Verification: ${level}` })
})

export const adminConvertToNews = asyncHandler(async (req: Request, res: Response) => {
  const id = p(req.params, 'id')
  const adminId = (req as any).user.userId
  const { newsId } = req.body
  const report = await reportService.convertToNews(id, adminId, newsId)
  return ApiResponse.success(res, { data: report, message: 'Converted to news' })
})
