import User, { type IUser } from './user.model'
import { CoinTransaction } from '@/modules/wallet/wallet.model'
import { checkAndAwardBadges } from '@/modules/badges/badges.service'
import { ApiError } from '@/utils/ApiError'
import { invalidateCachedAuthProfile } from '@/modules/auth/auth.cache'
import Interaction from '@/modules/interactions/interactions.model'
import News from '@/modules/news/news.model'

/**
 * Updates streak and login metrics when user fetches profile
 */
export async function updateStreakAndLogin(user: IUser) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const lastVisitDate = user.streak?.lastVisit
  if (!lastVisitDate) {
    // First time login
    user.set('streak.current', 1)
    user.set('streak.longest', 1)
    user.set('streak.lastVisit', new Date())
    user.wallet.coins += 1

    await CoinTransaction.create({
      userId: user._id,
      type: 'bonus',
      amount: 1,
      description: '1-day login streak bonus!',
      balance: user.wallet.coins,
    })
  } else {
    const lastVisit = new Date(lastVisitDate)
    lastVisit.setHours(0, 0, 0, 0)

    const diffTime = today.getTime() - lastVisit.getTime()
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24))

    if (diffDays === 1) {
      // Consecutive day visit
      const newStreak = (user.streak.current || 0) + 1
      const longest = Math.max(user.streak.longest || 0, newStreak)

      user.set('streak.current', newStreak)
      user.set('streak.longest', longest)
      user.set('streak.lastVisit', new Date())

      // Streak days * 1 coin
      user.wallet.coins += newStreak

      await CoinTransaction.create({
        userId: user._id,
        type: 'bonus',
        amount: newStreak,
        description: `${newStreak}-day login streak bonus!`,
        balance: user.wallet.coins,
      })

      // Trigger streak badges check
      await checkAndAwardBadges(String(user._id), 'STREAK_UPDATED')
    } else if (diffDays > 1) {
      // Streak broken
      user.set('streak.current', 1)
      user.set('streak.lastVisit', new Date())
      user.wallet.coins += 1

      await CoinTransaction.create({
        userId: user._id,
        type: 'bonus',
        amount: 1,
        description: '1-day login streak bonus (streak reset)!',
        balance: user.wallet.coins,
      })
    }
  }

  // Update days active
  user.set('stats.daysActive', (user.stats.daysActive || 0) + 1)
  user.lastLogin = new Date()
  await user.save()
  await invalidateCachedAuthProfile(String(user._id))
}

/**
 * Gets user profile with populated badges and computes streaks
 */
export async function getProfile(userId: string) {
  const user = await User.findById(userId).populate('badges.badgeId')
  if (!user) {
    throw new ApiError({ statusCode: 404, message: 'User not found' })
  }

  // Update streak on fetch profile (acts as visit check)
  await updateStreakAndLogin(user)

  return user
}

/**
 * Gets another user's public profile
 */
export async function getPublicProfile(userId: string) {
  const user = await User.findById(userId)
    .populate('badges.badgeId')
    .select('name username avatar bio joinedAt level points badges')
  if (!user) {
    throw new ApiError({ statusCode: 404, message: 'User not found' })
  }
  return user
}

/**
 * Updates profile detail (name, bio, phone, avatar)
 */
export async function updateProfile(userId: string, data: Partial<IUser>) {
  const user = await User.findById(userId)
  if (!user) {
    throw new ApiError({ statusCode: 404, message: 'User not found' })
  }

  const allowed: (keyof IUser)[] = ['name', 'username', 'bio', 'phone', 'avatar']
  for (const key of allowed) {
    if (key in data) {
      user.set(key, data[key])
    }
  }

  await user.save()
  await invalidateCachedAuthProfile(userId)
  return user.populate('badges.badgeId')
}

/**
 * Updates notification/category preferences & language
 */
export async function updatePreferences(userId: string, data: { preferredCategories?: string[]; preferredLanguage?: 'hindi' | 'english'; notificationPreferences?: Record<string, boolean> }) {
  const user = await User.findById(userId)
  if (!user) {
    throw new ApiError({ statusCode: 404, message: 'User not found' })
  }

  if (data.preferredCategories) user.preferredCategories = data.preferredCategories
  if (data.preferredLanguage) user.preferredLanguage = data.preferredLanguage
  if (data.notificationPreferences) {
    user.notificationPreferences = {
      ...user.notificationPreferences,
      ...data.notificationPreferences,
    }
  }

  await user.save()
  await invalidateCachedAuthProfile(userId)
  return user
}

/**
 * Updates user location (district & area)
 */
export async function updateLocation(userId: string, district: string, area?: string) {
  const user = await User.findById(userId)
  if (!user) {
    throw new ApiError({ statusCode: 404, message: 'User not found' })
  }

  user.location = { district, area }
  await user.save()
  await invalidateCachedAuthProfile(userId)

  // Award location set badge if district set to Buxar
  if (district.toLowerCase() === 'buxar') {
    await checkAndAwardBadges(userId, 'LOCATION_SET')
  }

  return user
}

/**
 * Updates FCM Token for notifications
 */
export async function updateFcmToken(userId: string, fcmToken: string) {
  const user = await User.findByIdAndUpdate(userId, { fcmToken }, { returnDocument: 'after' })
  await invalidateCachedAuthProfile(userId)
  return user
}

/**
 * Gets bookmarked news
 */
export async function getSavedNews(userId: string) {
  const saved = await Interaction.find({ userId, targetType: 'news', type: 'save' })
    .sort({ createdAt: -1 })
    .lean()
  const newsIds = saved.map((s) => s.targetId)
  if (newsIds.length === 0) return []
  const items = await News.find({ _id: { $in: newsIds } }).lean()
  return newsIds.map((id) => items.find((n) => String(n._id) === String(id))).filter(Boolean)
}

/**
 * Gets reading history
 */
export async function getReadHistory(userId: string) {
  const user = await User.findById(userId).populate('readHistory.news')
  return user?.readHistory || []
}

/**
 * Clears user's reading history
 */
export async function clearReadHistory(userId: string) {
  const user = await User.findByIdAndUpdate(userId, { $set: { readHistory: [] } }, { returnDocument: 'after' })
  await invalidateCachedAuthProfile(userId)
  return user
}

/**
 * Gets user reading stats
 */
export async function getUserStats(userId: string) {
  const user = await User.findById(userId)
  if (!user) {
    throw new ApiError({ statusCode: 404, message: 'User not found' })
  }
  return {
    stats: user.stats,
    points: user.points,
    level: user.level,
    streak: user.streak,
  }
}

/**
 * Lists all users with query filters (Admin/Superadmin only)
 */
export async function getUsersList(query: {
  page?: number
  limit?: number
  search?: string
  role?: string
  isBanned?: boolean
}) {
  const page = query.page || 1
  const limit = query.limit || 20
  const skip = (page - 1) * limit

  const filter: Record<string, unknown> = {}

  if (query.search) {
    filter.$or = [
      { name: { $regex: query.search, $options: 'i' } },
      { email: { $regex: query.search, $options: 'i' } },
      { username: { $regex: query.search, $options: 'i' } },
    ]
  }

  if (query.role) {
    filter.role = query.role
  }

  if (query.isBanned !== undefined) {
    filter.isBanned = query.isBanned
  }

  const [items, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    User.countDocuments(filter),
  ])

  return {
    items,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  }
}

/**
 * Bans or unbans a user (Admin/Superadmin only)
 */
export async function toggleUserBan(userId: string, operatorId: string) {
  if (userId === operatorId) {
    throw new ApiError({ statusCode: 400, message: 'Aap khud ko ban nahi kar sakte' })
  }

  const user = await User.findById(userId)
  if (!user) {
    throw new ApiError({ statusCode: 404, message: 'User not found' })
  }

  // Prevent admin from banning superadmin
  const operator = await User.findById(operatorId)
  if (user.role === 'superadmin' && operator?.role !== 'superadmin') {
    throw new ApiError({ statusCode: 403, message: 'Superadmin ko ban karne ki permission nahi hai' })
  }

  const newBanStatus = !user.isBanned
  user.isBanned = newBanStatus
  user.isActive = !newBanStatus

  await user.save()
  await invalidateCachedAuthProfile(userId)
  return user
}
