import Badge, { type IBadge } from './badges.model'
import User from '@/modules/user/user.model'
import { CoinTransaction } from '@/modules/wallet/wallet.model'
import { sendToUser } from '@/modules/notifications/notifications.service'
import { logger } from '@/utils/logger'

const DEFAULT_BADGES: Partial<IBadge>[] = [
  {
    code: 'WELCOME',
    name: 'First Step',
    nameHindi: 'पहला कदम',
    description: 'BuxarLive app me pehli baar login kiya',
    icon: 'welcome',
    color: '#9E9E9E',
    category: 'special',
    rarity: 'common',
    requirement: { type: 'login', count: 1 },
    pointsReward: 100,
    coinsReward: 20,
  },
  {
    code: 'FIRST_READ',
    name: 'Reader 1',
    nameHindi: 'पहला पाठक',
    description: 'Pehli khabar padhi',
    icon: 'read_1',
    color: '#9E9E9E',
    category: 'reading',
    rarity: 'common',
    requirement: { type: 'read', count: 1 },
    pointsReward: 10,
    coinsReward: 5,
  },
  {
    code: 'READER_10',
    name: 'Khabar Dost',
    nameHindi: 'ख़बर दोस्त',
    description: '10 khabarein padhi',
    icon: 'read_10',
    color: '#9E9E9E',
    category: 'reading',
    rarity: 'common',
    requirement: { type: 'read', count: 10 },
    pointsReward: 20,
    coinsReward: 10,
  },
  {
    code: 'READER_50',
    name: 'Khabar Prem',
    nameHindi: 'ख़बर प्रेमी',
    description: '50 khabarein padhi',
    icon: 'read_50',
    color: '#2196F3',
    category: 'reading',
    rarity: 'rare',
    requirement: { type: 'read', count: 50 },
    pointsReward: 50,
    coinsReward: 25,
  },
  {
    code: 'READER_100',
    name: 'Khabar Guru',
    nameHindi: 'ख़बर गुरु',
    description: '100 khabarein padhi',
    icon: 'read_100',
    color: '#2196F3',
    category: 'reading',
    rarity: 'rare',
    requirement: { type: 'read', count: 100 },
    pointsReward: 100,
    coinsReward: 50,
  },
  {
    code: 'READER_500',
    name: 'Khabar Pandit',
    nameHindi: 'ख़बर पंडित',
    description: '500 khabarein padhi',
    icon: 'read_500',
    color: '#9C27B0',
    category: 'reading',
    rarity: 'epic',
    requirement: { type: 'read', count: 500 },
    pointsReward: 300,
    coinsReward: 150,
  },
  {
    code: 'READER_1000',
    name: 'Khabar Samrat',
    nameHindi: 'ख़बर सम्राट',
    description: '1,000 khabarein padhi',
    icon: 'read_1000',
    color: '#FF6F00',
    category: 'reading',
    rarity: 'legendary',
    requirement: { type: 'read', count: 1000 },
    pointsReward: 1000,
    coinsReward: 500,
  },
  {
    code: 'STREAK_3',
    name: 'Niyamit',
    nameHindi: 'नियमित',
    description: '3 din lagatar khabarein padhi',
    icon: 'streak_3',
    color: '#9E9E9E',
    category: 'streak',
    rarity: 'common',
    requirement: { type: 'streak', count: 3 },
    pointsReward: 30,
    coinsReward: 15,
  },
  {
    code: 'STREAK_7',
    name: 'Saptahik',
    nameHindi: 'साप्ताहिक',
    description: '7 din lagatar khabarein padhi',
    icon: 'streak_7',
    color: '#2196F3',
    category: 'streak',
    rarity: 'rare',
    requirement: { type: 'streak', count: 7 },
    pointsReward: 60,
    coinsReward: 30,
  },
  {
    code: 'STREAK_30',
    name: 'Maha Niyamit',
    nameHindi: 'महानियमित',
    description: '30 din lagatar khabarein padhi',
    icon: 'streak_30',
    color: '#9C27B0',
    category: 'streak',
    rarity: 'epic',
    requirement: { type: 'streak', count: 30 },
    pointsReward: 200,
    coinsReward: 100,
  },
  {
    code: 'STREAK_100',
    name: 'Anant Pathak',
    nameHindi: 'अनंत पाठक',
    description: '100 din lagatar khabarein padhi',
    icon: 'streak_100',
    color: '#FF6F00',
    category: 'streak',
    rarity: 'legendary',
    requirement: { type: 'streak', count: 100 },
    pointsReward: 1000,
    coinsReward: 500,
  },
  {
    code: 'SHARER_1',
    name: 'Prachar Sevak',
    nameHindi: 'प्रचार सेवक',
    description: 'Pehli baar khabar share ki',
    icon: 'share_1',
    color: '#9E9E9E',
    category: 'sharing',
    rarity: 'common',
    requirement: { type: 'share', count: 1 },
    pointsReward: 10,
    coinsReward: 5,
  },
  {
    code: 'SHARER_25',
    name: 'Sandesh Vahak',
    nameHindi: 'संदेश वाहक',
    description: '25 khabarein share ki',
    icon: 'share_25',
    color: '#2196F3',
    category: 'sharing',
    rarity: 'rare',
    requirement: { type: 'share', count: 25 },
    pointsReward: 80,
    coinsReward: 40,
  },
  {
    code: 'SHARER_100',
    name: 'Viral Veer',
    nameHindi: 'वायरल वीर',
    description: '100 khabarein share ki',
    icon: 'share_100',
    color: '#9C27B0',
    category: 'sharing',
    rarity: 'epic',
    requirement: { type: 'share', count: 100 },
    pointsReward: 300,
    coinsReward: 150,
  },
  {
    code: 'COMMENTER_1',
    name: 'Pehli Awaaz',
    nameHindi: 'पहली आवाज़',
    description: 'Pehla tippani (comment) likha',
    icon: 'comment_1',
    color: '#9E9E9E',
    category: 'commenting',
    rarity: 'common',
    requirement: { type: 'comment', count: 1 },
    pointsReward: 10,
    coinsReward: 5,
  },
  {
    code: 'COMMENTER_50',
    name: 'Charcha Mantri',
    nameHindi: 'चर्चा मंत्री',
    description: '50 tippaniya likhi',
    icon: 'comment_50',
    color: '#2196F3',
    category: 'commenting',
    rarity: 'rare',
    requirement: { type: 'comment', count: 50 },
    pointsReward: 150,
    coinsReward: 75,
  },
  {
    code: 'REFER_1',
    name: 'Dost Lao',
    nameHindi: 'दोस्त लाओ',
    description: '1 dost ko refer kiya',
    icon: 'refer_1',
    color: '#9E9E9E',
    category: 'referral',
    rarity: 'common',
    requirement: { type: 'refer', count: 1 },
    pointsReward: 100,
    coinsReward: 50,
  },
  {
    code: 'REFER_5',
    name: 'Mandal Nirmata',
    nameHindi: 'मंडल निर्माता',
    description: '5 dosto ko refer kiya',
    icon: 'refer_5',
    color: '#2196F3',
    category: 'referral',
    rarity: 'rare',
    requirement: { type: 'refer', count: 5 },
    pointsReward: 400,
    coinsReward: 200,
  },
  {
    code: 'REFER_25',
    name: 'Samudaay Neta',
    nameHindi: 'समुदाय नेता',
    description: '25 dosto ko refer kiya',
    icon: 'refer_25',
    color: '#9C27B0',
    category: 'referral',
    rarity: 'epic',
    requirement: { type: 'refer', count: 25 },
    pointsReward: 1500,
    coinsReward: 750,
  },
  {
    code: 'REFER_100',
    name: 'Viral Mastermind',
    nameHindi: 'वायरल मास्टरमाइंड',
    description: '100 dosto ko refer kiya',
    icon: 'refer_100',
    color: '#FF6F00',
    category: 'referral',
    rarity: 'legendary',
    requirement: { type: 'refer', count: 100 },
    pointsReward: 4000,
    coinsReward: 2000,
  },
  {
    code: 'BUXAR_BORN',
    name: 'Buxar Wala',
    nameHindi: 'बक्सर वाला',
    description: 'Profile location me Buxar set kiya',
    icon: 'location_buxar',
    color: '#9E9E9E',
    category: 'location',
    rarity: 'common',
    requirement: { type: 'location_set', count: 1 },
    pointsReward: 20,
    coinsReward: 10,
  },
  {
    code: 'POLL_VOTER',
    name: 'Matdata',
    nameHindi: 'मतदाता',
    description: 'Pehli baar poll me vote diya',
    icon: 'poll_vote',
    color: '#9E9E9E',
    category: 'special',
    rarity: 'common',
    requirement: { type: 'vote', count: 1 },
    pointsReward: 10,
    coinsReward: 5,
  },
]

export async function seedBadges() {
  try {
    for (const b of DEFAULT_BADGES) {
      await Badge.updateOne({ code: b.code }, { $set: b }, { upsert: true })
    }
    logger.info('Badge catalog seeded successfully.')
  } catch (err) {
    logger.error('Failed to seed badges:', { err: String(err) })
  }
}

export async function checkAndAwardBadges(userId: string, eventType: string, _data: { count?: number } = {}) {
  try {
    const user = await User.findById(userId).populate('badges.badgeId')
    if (!user) return []

    const earnedCodes = user.badges.map((b: any) => b.badgeId?.code)
    const availableBadges = await Badge.find({ isActive: true })

    const toAward: string[] = []

    for (const badge of availableBadges) {
      if (earnedCodes.includes(badge.code)) continue

      let meetsRequirement = false

      switch (eventType) {
        case 'NEWS_READ':
          if (badge.requirement.type === 'read') {
            const currentCount = user.stats.totalNewsRead || 0
            if (currentCount >= badge.requirement.count) {
              meetsRequirement = true
            }
          }
          break

        case 'STREAK_UPDATED':
          if (badge.requirement.type === 'streak') {
            const currentStreak = user.streak.current || 0
            if (currentStreak >= badge.requirement.count) {
              meetsRequirement = true
            }
          }
          break

        case 'NEWS_SHARED':
          if (badge.requirement.type === 'share') {
            const currentShares = user.stats.totalShares || 0
            if (currentShares >= badge.requirement.count) {
              meetsRequirement = true
            }
          }
          break

        case 'COMMENT_ADDED':
          if (badge.requirement.type === 'comment') {
            const currentComments = user.stats.totalComments || 0
            if (currentComments >= badge.requirement.count) {
              meetsRequirement = true
            }
          }
          break

        case 'REFERRAL_COMPLETED':
          if (badge.requirement.type === 'refer') {
            const currentRefs = user.referral.totalReferrals || 0
            if (currentRefs >= badge.requirement.count) {
              meetsRequirement = true
            }
          }
          break

        case 'LOCATION_SET':
          if (badge.requirement.type === 'location_set') {
            if (user.location.district.toLowerCase() === 'buxar') {
              meetsRequirement = true
            }
          }
          break

        case 'POLL_VOTED':
          if (badge.requirement.type === 'vote') {
            meetsRequirement = true // First poll vote satisfies this
          }
          break
      }

      if (meetsRequirement) {
        toAward.push(badge.code)
      }
    }

    const newlyAwarded: IBadge[] = []
    for (const code of toAward) {
      const b = await awardBadge(userId, code)
      if (b) newlyAwarded.push(b)
    }

    return newlyAwarded
  } catch (err) {
    logger.error('Error in checkAndAwardBadges:', { userId, eventType, err: String(err) })
    return []
  }
}

export async function awardBadge(userId: string, code: string): Promise<IBadge | null> {
  const badge = await Badge.findOne({ code, isActive: true })
  if (!badge) return null

  // Double check user doesn't already have it
  const alreadyEarned = await User.findOne({ _id: userId, 'badges.badgeId': badge._id })
  if (alreadyEarned) return null

  await User.findByIdAndUpdate(userId, {
    $push: { badges: { badgeId: badge._id, earnedAt: new Date(), progress: 100 } },
    $inc: { points: badge.pointsReward, 'wallet.coins': badge.coinsReward },
  })

  // Log coin transaction if there's a coin reward
  if (badge.coinsReward > 0) {
    await CoinTransaction.create({
      userId,
      type: 'bonus',
      amount: badge.coinsReward,
      description: `Earned Badge: ${badge.name}`,
      reference: String(badge._id),
    })
  }

  // Trigger push notification
  await sendToUser(userId, {
    title: `🏆 New Badge Earned: ${badge.name}!`,
    body: `${badge.nameHindi || badge.name} — ${badge.description || ''}`,
    data: {
      type: 'BADGE_EARNED',
      badgeId: String(badge._id),
      badgeCode: badge.code,
    },
  })

  logger.info(`Awarded badge ${code} to user ${userId}`)
  return badge
}

export async function getAllBadges() {
  return Badge.find({ isActive: true })
}

export async function getUserEarnedBadges(userId: string) {
  const user = await User.findById(userId).populate('badges.badgeId')
  return user?.badges || []
}

export async function getPointsLeaderboard() {
  return User.find({ isActive: true, isBanned: false })
    .sort({ points: -1 })
    .limit(10)
    .select('name avatar points level')
}

export async function getBadgeProgress(userId: string) {
  const user = await User.findById(userId)
  if (!user) return []

  const earnedBadgeIds = user.badges.map((b) => String(b.badgeId))
  const allBadges = await Badge.find({ isActive: true })

  return allBadges.map((badge) => {
    const isEarned = earnedBadgeIds.includes(String(badge._id))
    let progress = 0

    if (isEarned) {
      progress = 100
    } else {
      switch (badge.requirement.type) {
        case 'read':
          progress = Math.min(100, Math.round(((user.stats.totalNewsRead || 0) / badge.requirement.count) * 100))
          break
        case 'streak':
          progress = Math.min(100, Math.round(((user.streak.current || 0) / badge.requirement.count) * 100))
          break
        case 'share':
          progress = Math.min(100, Math.round(((user.stats.totalShares || 0) / badge.requirement.count) * 100))
          break
        case 'comment':
          progress = Math.min(100, Math.round(((user.stats.totalComments || 0) / badge.requirement.count) * 100))
          break
        case 'refer':
          progress = Math.min(100, Math.round(((user.referral.totalReferrals || 0) / badge.requirement.count) * 100))
          break
        default:
          progress = 0
      }
    }

    return {
      badge,
      isEarned,
      progress,
    }
  })
}
