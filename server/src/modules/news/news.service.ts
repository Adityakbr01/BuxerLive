import ENV from '@/configs/ENV'
import { ApiError } from '@/utils/ApiError'
import { logger } from '@/utils/logger'
import News from './news.model'
import User from '@/modules/user/user.model'
import { CoinTransaction } from '@/modules/wallet/wallet.model'
import * as newsDao from './news.dao'
import { checkAndAwardBadges } from '@/modules/badges/badges.service'

export async function getNews(query: {
  page?: number; limit?: number; category?: string; district?: string; search?: string
}) {
  return newsDao.findAll(query)
}

export async function getAdminNews(query: {
  page?: number; limit?: number; category?: string; district?: string; search?: string; isPublished?: boolean | null
}) {
  return newsDao.findAll(query)
}

export async function getBreaking() {
  return newsDao.findBreaking()
}

export async function getTrending() {
  return newsDao.findTrending()
}

export async function getFeatured() {
  return newsDao.findFeatured()
}

export async function getForYou(categories: string[], page?: number, limit?: number) {
  return newsDao.findForYou(categories, page, limit)
}

export async function getNewsById(id: string) {
  const news = await newsDao.findById(id)
  if (!news) throw new ApiError({ statusCode: 404, message: 'News not found' })
  return news
}

export async function getBySlug(slug: string) {
  const news = await newsDao.findBySlug(slug)
  if (!news) throw new ApiError({ statusCode: 404, message: 'News not found' })
  return news
}

export async function getRelated(id: string) {
  const news = await newsDao.findById(id)
  if (!news) throw new ApiError({ statusCode: 404, message: 'News not found' })
  return newsDao.findRelated(id, news.category)
}

export async function getByCategory(category: string, page?: number, limit?: number) {
  return newsDao.findByCategory(category, page, limit)
}

export async function getByLocation(district: string, page?: number, limit?: number) {
  return newsDao.findByLocation(district, page, limit)
}

export async function getByTag(tag: string, page?: number, limit?: number) {
  return newsDao.findByTag(tag, page, limit)
}

export async function createNews(data: Record<string, unknown>) {
  return newsDao.create(data)
}

export async function updateNews(id: string, data: Record<string, unknown>) {
  const news = await newsDao.updateById(id, data)
  if (!news) throw new ApiError({ statusCode: 404, message: 'News not found' })
  return news
}

export async function deleteNews(id: string) {
  const news = await newsDao.deleteById(id)
  if (!news) throw new ApiError({ statusCode: 404, message: 'News not found' })
  return news
}

export async function trackView(newsId: string, userId: string) {
  const news = await newsDao.findById(newsId)
  if (!news) throw new ApiError({ statusCode: 404, message: 'News not found' })

  const user = await User.findById(userId)
  if (!user) throw new ApiError({ statusCode: 404, message: 'User not found' })

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const todayReads = await CoinTransaction.countDocuments({
    userId, type: 'earned', description: 'News read',
    createdAt: { $gte: today },
  })

  const canAward = todayReads < ENV.COIN_DAILY_READ_LIMIT

  let totalCoinsEarned = 0
  if (canAward) {
    await CoinTransaction.create({
      userId, type: 'earned', amount: ENV.COIN_READ_REWARD,
      description: 'News read', reference: newsId,
    })
    await User.findByIdAndUpdate(userId, { $inc: { 'wallet.coins': ENV.COIN_READ_REWARD, 'stats.totalNewsRead': 1 } })
    totalCoinsEarned = ENV.COIN_READ_REWARD
  } else {
    await User.findByIdAndUpdate(userId, { $inc: { 'stats.totalNewsRead': 1 } })
  }

  await newsDao.incrementView(newsId)
  await User.findByIdAndUpdate(userId, {
    $push: { readHistory: { $each: [{ news: newsId, readAt: new Date() }], $slice: -200 } },
    $addToSet: { 'stats.categoriesRead': news.category },
  })

  // Trigger badges verification in background
  checkAndAwardBadges(userId, 'NEWS_READ').catch((err) => {
    logger.error('Failed to check reading badges:', err)
  })

  const trendScore = news.views + 1 + news.likes * 2 + news.shares * 3 + news.comments * 4
  await newsDao.setTrending(newsId, trendScore)

  return { coinsEarned: totalCoinsEarned, dailyLimitReached: !canAward, totalReads: user.stats.totalNewsRead + 1 }
}

export async function trackShare(newsId: string, userId: string) {
  const news = await newsDao.findById(newsId)
  if (!news) throw new ApiError({ statusCode: 404, message: 'News not found' })

  await CoinTransaction.create({
    userId, type: 'earned', amount: ENV.COIN_SHARE_REWARD,
    description: 'News share', reference: newsId,
  })
  await User.findByIdAndUpdate(userId, {
    $inc: { 'wallet.coins': ENV.COIN_SHARE_REWARD, 'stats.totalShares': 1 },
  })
  await newsDao.incrementShare(newsId)

  // Trigger badge check in background
  checkAndAwardBadges(userId, 'NEWS_SHARED').catch((err) => {
    logger.error('Failed to check sharing badges:', err)
  })

  return { coinsEarned: ENV.COIN_SHARE_REWARD }
}

export async function toggleLike(newsId: string, userId: string) {
  const news = await newsDao.findById(newsId)
  if (!news) throw new ApiError({ statusCode: 404, message: 'News not found' })

  const user = await User.findById(userId)
  if (!user) throw new ApiError({ statusCode: 404, message: 'User not found' })

  const alreadyLiked = user.likedNews?.some((id) => id.toString() === newsId)
  const likeDelta = alreadyLiked ? -1 : 1

  await News.findByIdAndUpdate(newsId, { $inc: { likes: likeDelta } })
  if (alreadyLiked) {
    await User.findByIdAndUpdate(userId, { $pull: { likedNews: newsId } })
  } else {
    await User.findByIdAndUpdate(userId, { $addToSet: { likedNews: newsId }, $inc: { 'stats.totalLikes': 1 } })
  }

  return { liked: !alreadyLiked }
}

export async function toggleSave(newsId: string, userId: string) {
  const user = await User.findById(userId)
  if (!user) throw new ApiError({ statusCode: 404, message: 'User not found' })

  const alreadySaved = user.savedNews?.some((id) => id.toString() === newsId)
  if (alreadySaved) {
    await User.findByIdAndUpdate(userId, { $pull: { savedNews: newsId } })
  } else {
    await User.findByIdAndUpdate(userId, { $addToSet: { savedNews: newsId } })
  }

  return { saved: !alreadySaved }
}

export async function togglePublish(id: string) {
  const news = await newsDao.togglePublish(id)
  if (!news) throw new ApiError({ statusCode: 404, message: 'News not found' })
  return news
}

export async function toggleBreaking(id: string) {
  const news = await newsDao.toggleBreaking(id)
  if (!news) throw new ApiError({ statusCode: 404, message: 'News not found' })
  return news
}

export async function toggleFeatured(id: string) {
  const news = await newsDao.toggleFeatured(id)
  if (!news) throw new ApiError({ statusCode: 404, message: 'News not found' })
  return news
}

export async function addLiveUpdate(newsId: string, content: string, addedBy: string) {
  const news = await newsDao.addLiveBlogUpdate(newsId, { content, addedBy })
  if (!news) throw new ApiError({ statusCode: 404, message: 'News not found' })
  return news
}

export async function getLiveUpdates(newsId: string, since?: string) {
  return newsDao.getLiveUpdates(newsId, since ? new Date(since) : undefined)
}
