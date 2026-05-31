import type { Request, Response } from 'express'
import { asyncHandler } from '@/middlewares/asyncHandler'
import { ApiResponse } from '@/utils/ApiResponse'
import * as newsService from './news.service'
import * as interactionsService from '@/modules/interactions/interactions.service'

function p(params: Record<string, unknown>, key: string): string {
  return String(params[key] ?? '')
}

function getUserId(req: Request): string | null {
  return (req as any).user?.userId || null
}

async function enrichWithInteractionState(
  items: any[],
  userId: string | null,
  targetType: 'news',
) {
  if (!userId || !items.length) return items
  const ids = items.map((item: any) => String(item._id))
  const stateMap = await interactionsService.getUserInteractionState(userId, targetType, ids)
  return items.map((item: any) => ({
    ...item,
    isLiked: stateMap[String(item._id)]?.isLiked || false,
    isSaved: stateMap[String(item._id)]?.isSaved || false,
  }))
}

async function enrichSingleItem(
  item: any,
  userId: string | null,
  targetType: 'news',
) {
  if (!item || !userId) return item
  const state = await interactionsService.getUserInteractionState(userId, targetType, [String(item._id)])
  return {
    ...item,
    isLiked: state[String(item._id)]?.isLiked || false,
    isSaved: state[String(item._id)]?.isSaved || false,
  }
}

export const getAll = asyncHandler(async (req: Request, res: Response) => {
  const page = Number(req.query.page) || 1
  const limit = Number(req.query.limit) || 20
  const category = req.query.category as string | undefined
  const district = req.query.district as string | undefined
  const search = req.query.search as string | undefined
  const result = await newsService.getNews({ page, limit, category, district, search })
  const enriched = await enrichWithInteractionState(result.items, getUserId(req), 'news')
  return ApiResponse.success(res, { data: enriched, meta: { total: result.total, page: result.page, limit: result.limit, totalPages: result.totalPages } })
})

export const getBreaking = asyncHandler(async (req: Request, res: Response) => {
  const news = await newsService.getBreaking()
  const enriched = await enrichWithInteractionState(news, getUserId(req), 'news')
  return ApiResponse.success(res, { data: enriched })
})

export const getTrending = asyncHandler(async (req: Request, res: Response) => {
  const news = await newsService.getTrending()
  const enriched = await enrichWithInteractionState(news, getUserId(req), 'news')
  return ApiResponse.success(res, { data: enriched })
})

export const getFeatured = asyncHandler(async (req: Request, res: Response) => {
  const news = await newsService.getFeatured()
  const enriched = await enrichWithInteractionState(news, getUserId(req), 'news')
  return ApiResponse.success(res, { data: enriched })
})

export const getForYou = asyncHandler(async (req: Request, res: Response) => {
  const page = Number(req.query.page) || 1
  const limit = Number(req.query.limit) || 20
  const user = (req as any).user
  const categories = user?.preferredCategories || []
  const result = await newsService.getForYou(categories, page, limit)
  const enriched = await enrichWithInteractionState(result.items, getUserId(req), 'news')
  return ApiResponse.success(res, { data: enriched, meta: { total: result.total, page: result.page, limit: result.limit, totalPages: result.totalPages } })
})

export const getById = asyncHandler(async (req: Request, res: Response) => {
  const news = await newsService.getNewsById(p(req.params, 'id'))
  const enriched = await enrichSingleItem(news, getUserId(req), 'news')
  return ApiResponse.success(res, { data: enriched })
})

export const getBySlug = asyncHandler(async (req: Request, res: Response) => {
  const news = await newsService.getBySlug(p(req.params, 'slug'))
  const enriched = await enrichSingleItem(news, getUserId(req), 'news')
  return ApiResponse.success(res, { data: enriched })
})

export const getRelated = asyncHandler(async (req: Request, res: Response) => {
  const news = await newsService.getRelated(p(req.params, 'id'))
  const enriched = await enrichWithInteractionState(news, getUserId(req), 'news')
  return ApiResponse.success(res, { data: enriched })
})

export const getByCategory = asyncHandler(async (req: Request, res: Response) => {
  const page = Number(req.query.page) || 1
  const limit = Number(req.query.limit) || 20
  const result = await newsService.getByCategory(p(req.params, 'slug'), page, limit)
  const enriched = await enrichWithInteractionState(result.items, getUserId(req), 'news')
  return ApiResponse.success(res, { data: enriched, meta: { total: result.total, page: result.page, limit: result.limit, totalPages: result.totalPages } })
})

export const getByLocation = asyncHandler(async (req: Request, res: Response) => {
  const page = Number(req.query.page) || 1
  const limit = Number(req.query.limit) || 20
  const result = await newsService.getByLocation(p(req.params, 'district'), page, limit)
  const enriched = await enrichWithInteractionState(result.items, getUserId(req), 'news')
  return ApiResponse.success(res, { data: enriched, meta: { total: result.total, page: result.page, limit: result.limit, totalPages: result.totalPages } })
})

export const getByTag = asyncHandler(async (req: Request, res: Response) => {
  const page = Number(req.query.page) || 1
  const limit = Number(req.query.limit) || 20
  const result = await newsService.getByTag(p(req.params, 'tag'), page, limit)
  const enriched = await enrichWithInteractionState(result.items, getUserId(req), 'news')
  return ApiResponse.success(res, { data: enriched, meta: { total: result.total, page: result.page, limit: result.limit, totalPages: result.totalPages } })
})

export const trackView = asyncHandler(async (req: Request, res: Response) => {
  const userId = (req as any).user.userId
  const result = await newsService.trackView(p(req.params, 'id'), userId)
  return ApiResponse.success(res, { data: result })
})

export const trackShare = asyncHandler(async (req: Request, res: Response) => {
  const userId = (req as any).user.userId
  const result = await newsService.trackShare(p(req.params, 'id'), userId)
  return ApiResponse.success(res, { data: result })
})

export const toggleLike = asyncHandler(async (req: Request, res: Response) => {
  const userId = (req as any).user.userId
  const result = await newsService.toggleLike(p(req.params, 'id'), userId)
  return ApiResponse.success(res, { data: result })
})

export const toggleSave = asyncHandler(async (req: Request, res: Response) => {
  const userId = (req as any).user.userId
  const result = await newsService.toggleSave(p(req.params, 'id'), userId)
  return ApiResponse.success(res, { data: result })
})

export const getLiveUpdates = asyncHandler(async (req: Request, res: Response) => {
  const since = req.query.since as string | undefined
  const updates = await newsService.getLiveUpdates(p(req.params, 'id'), since)
  return ApiResponse.success(res, { data: updates })
})

export const create = asyncHandler(async (req: Request, res: Response) => {
  const userId = (req as any).user?.userId
  const news = await newsService.createNews(req.body, userId)
  return ApiResponse.success(res, { data: news, message: 'News created', statusCode: 201 })
})

export const update = asyncHandler(async (req: Request, res: Response) => {
  const news = await newsService.updateNews(p(req.params, 'id'), req.body)
  return ApiResponse.success(res, { data: news, message: 'News updated' })
})

export const remove = asyncHandler(async (req: Request, res: Response) => {
  await newsService.deleteNews(p(req.params, 'id'))
  return ApiResponse.success(res, { message: 'News deleted' })
})

export const togglePublish = asyncHandler(async (req: Request, res: Response) => {
  const news = await newsService.togglePublish(p(req.params, 'id'))
  return ApiResponse.success(res, { data: news, message: `News ${news.isPublished ? 'published' : 'unpublished'}` })
})

export const toggleBreaking = asyncHandler(async (req: Request, res: Response) => {
  const news = await newsService.toggleBreaking(p(req.params, 'id'))
  return ApiResponse.success(res, { data: news, message: `Breaking ${news.isBreaking ? 'enabled' : 'disabled'}` })
})

export const toggleFeatured = asyncHandler(async (req: Request, res: Response) => {
  const news = await newsService.toggleFeatured(p(req.params, 'id'))
  return ApiResponse.success(res, { data: news, message: `Featured ${news.isFeatured ? 'enabled' : 'disabled'}` })
})

export const addLiveUpdate = asyncHandler(async (req: Request, res: Response) => {
  const userId = (req as any).user.userId
  const { content } = req.body
  const news = await newsService.addLiveUpdate(p(req.params, 'id'), content, userId)
  return ApiResponse.success(res, { data: news, message: 'Live update added' })
})

export const getAllAdmin = asyncHandler(async (req: Request, res: Response) => {
  const page = Number(req.query.page) || 1
  const limit = Number(req.query.limit) || 20
  const category = req.query.category as string | undefined
  const district = req.query.district as string | undefined
  const search = req.query.search as string | undefined
  const isPublished = req.query.isPublished !== undefined
    ? req.query.isPublished === 'true'
    : null

  const result = await newsService.getAdminNews({ page, limit, category, district, search, isPublished })
  return ApiResponse.success(res, { data: result.items, meta: { total: result.total, page: result.page, limit: result.limit, totalPages: result.totalPages } })
})
