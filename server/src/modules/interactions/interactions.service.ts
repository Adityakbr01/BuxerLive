import mongoose from 'mongoose'
import { redisConnection } from '@/configs/redis'
import Interaction, { type TargetType } from './interactions.model'
import * as interactionsDao from './interactions.dao'

export async function toggleLike(
  userId: string,
  targetType: TargetType,
  targetId: string,
) {
  const deleted = await interactionsDao.findAndDelete(userId, targetType, targetId, 'like')
  if (deleted) return { liked: false }

  try {
    await interactionsDao.create({ userId, targetType, targetId, type: 'like' })
  } catch (err: unknown) {
    if (err instanceof mongoose.Error.ValidationError) throw err
    const mongoErr = err as { code?: number }
    if (mongoErr.code !== 11000) throw err
  }

  return { liked: true }
}

export async function hasLiked(
  userId: string,
  targetType: TargetType,
  targetId: string,
) {
  const interaction = await interactionsDao.findOne(userId, targetType, targetId, 'like')
  return !!interaction
}

export async function getRecentLikers(
  targetType: TargetType,
  targetId: string,
  limit = 20,
) {
  const interactions = await interactionsDao.findRecentLikers(targetType, targetId, limit)
  return interactions.map((i) => i.userId)
}

export async function toggleSave(
  userId: string,
  targetType: TargetType,
  targetId: string,
) {
  const deleted = await interactionsDao.findAndDelete(userId, targetType, targetId, 'save')
  if (deleted) return { saved: false }

  try {
    await interactionsDao.create({ userId, targetType, targetId, type: 'save' })
  } catch (err: unknown) {
    if (err instanceof mongoose.Error.ValidationError) throw err
    const mongoErr = err as { code?: number }
    if (mongoErr.code !== 11000) throw err
  }

  return { saved: true }
}

export async function hasSaved(
  userId: string,
  targetType: TargetType,
  targetId: string,
) {
  const interaction = await interactionsDao.findOne(userId, targetType, targetId, 'save')
  return !!interaction
}

export async function trackShare(
  userId: string,
  targetType: TargetType,
  targetId: string,
) {
  try {
    await interactionsDao.create({ userId, targetType, targetId, type: 'share' })
  } catch (err: unknown) {
    if (err instanceof mongoose.Error.ValidationError) throw err
    const mongoErr = err as { code?: number }
    if (mongoErr.code !== 11000) throw err
  }
}

export async function isUniqueView(
  userId: string,
  targetType: TargetType,
  targetId: string,
) {
  const today = new Date().toISOString().split('T')[0]
  const redisKey = `view:${targetType}:${targetId}:${today}`

  const alreadyViewed = await redisConnection.sismember(redisKey, userId)
  if (alreadyViewed) return false

  await redisConnection.sadd(redisKey, userId)
  await redisConnection.expire(redisKey, 86400)
  return true
}

export async function countLikes(targetType: TargetType, targetId: string) {
  return interactionsDao.countByTarget(targetType, targetId, 'like')
}

export async function countSaves(targetType: TargetType, targetId: string) {
  return interactionsDao.countByTarget(targetType, targetId, 'save')
}

export async function countShares(targetType: TargetType, targetId: string) {
  return interactionsDao.countByTarget(targetType, targetId, 'share')
}

export async function getUserInteractionState(
  userId: string,
  targetType: TargetType,
  targetIds: string[],
) {
  const [likedInteractions, savedInteractions] = await Promise.all([
    Interaction.find({ userId, targetType, targetId: { $in: targetIds }, type: 'like' }).lean(),
    Interaction.find({ userId, targetType, targetId: { $in: targetIds }, type: 'save' }).lean(),
  ])

  const likedSet = new Set(likedInteractions.map((i) => String(i.targetId)))
  const savedSet = new Set(savedInteractions.map((i) => String(i.targetId)))

  const result: Record<string, { isLiked: boolean; isSaved: boolean }> = {}
  for (const id of targetIds) {
    result[id] = {
      isLiked: likedSet.has(id),
      isSaved: savedSet.has(id),
    }
  }
  return result
}
