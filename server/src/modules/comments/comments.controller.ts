import type { Request, Response } from 'express'
import { asyncHandler } from '@/middlewares/asyncHandler'
import { ApiResponse } from '@/utils/ApiResponse'
import * as commentsService from './comments.service'
import { ApiError } from '@/utils/ApiError'

function p(params: Record<string, unknown>, key: string): string {
  return String(params[key] ?? '')
}

export const getComments = asyncHandler(async (req: Request, res: Response) => {
  const newsId = p(req.params, 'newsId')
  const page = Number(req.query.page) || 1
  const limit = Number(req.query.limit) || 20

  const result = await commentsService.getCommentsForNews(newsId, page, limit)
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

export const addComment = asyncHandler(async (req: Request, res: Response) => {
  const newsId = p(req.params, 'newsId')
  const userId = (req as any).user.userId
  const { text, parentId } = req.body

  if (!text) {
    throw new ApiError({ statusCode: 400, message: 'Comment text is required' })
  }

  const comment = await commentsService.addComment(newsId, userId, text, parentId)
  return ApiResponse.success(res, { data: comment, message: 'Comment added successfully' })
})

export const editComment = asyncHandler(async (req: Request, res: Response) => {
  const id = p(req.params, 'id')
  const userId = (req as any).user.userId
  const { text } = req.body

  if (!text) {
    throw new ApiError({ statusCode: 400, message: 'Comment text is required' })
  }

  const comment = await commentsService.editComment(id, userId, text)
  return ApiResponse.success(res, { data: comment, message: 'Comment updated successfully' })
})

export const deleteComment = asyncHandler(async (req: Request, res: Response) => {
  const id = p(req.params, 'id')
  const userId = (req as any).user.userId
  const userRole = (req as any).user.role

  await commentsService.deleteComment(id, userId, userRole)
  return ApiResponse.success(res, { message: 'Comment deleted successfully' })
})

export const likeComment = asyncHandler(async (req: Request, res: Response) => {
  const id = p(req.params, 'id')
  const userId = (req as any).user.userId

  const result = await commentsService.toggleLikeComment(id, userId)
  return ApiResponse.success(res, { data: result })
})

export const reportComment = asyncHandler(async (req: Request, res: Response) => {
  const id = p(req.params, 'id')
  const userId = (req as any).user.userId
  const { reason } = req.body

  if (!reason) {
    throw new ApiError({ statusCode: 400, message: 'Reporting reason is required' })
  }

  const result = await commentsService.reportComment(id, userId, reason)
  return ApiResponse.success(res, { data: result, message: 'Comment reported successfully' })
})

