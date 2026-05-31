import User from '@/modules/user/user.model'
import { CoinTransaction } from '@/modules/wallet/wallet.model'
import { awardBadge } from '@/modules/badges/badges.service'
import { logger } from '@/utils/logger'

const XP_THRESHOLDS = [0, 100, 500, 2000, 10000]
const LEVEL_NAMES = ['citizen', 'contributor', 'reporter', 'community_leader', 'trusted_verifier'] as const

type ActionType = 'create_report' | 'add_update' | 'add_comment' | 'get_upvote' | 'get_comment_upvote' | 'get_verified' | 'report_resolved' | 'report_shared' | 'daily_streak'

const REWARD_TABLE: Record<ActionType, { xp: number; coins: number }> = {
  create_report: { xp: 20, coins: 5 },
  add_update: { xp: 10, coins: 2 },
  add_comment: { xp: 5, coins: 1 },
  get_upvote: { xp: 3, coins: 0 },
  get_comment_upvote: { xp: 2, coins: 0 },
  get_verified: { xp: 15, coins: 3 },
  report_resolved: { xp: 50, coins: 15 },
  report_shared: { xp: 5, coins: 1 },
  daily_streak: { xp: 10, coins: 0 },
}

function getLevelFromXp(xp: number): 'citizen' | 'contributor' | 'reporter' | 'community_leader' | 'trusted_verifier' {
  for (let i = XP_THRESHOLDS.length - 1; i >= 0; i--) {
    if (xp >= XP_THRESHOLDS[i]!) return LEVEL_NAMES[i]!
  }
  return 'citizen'
}

export async function awardAction(userId: string, action: ActionType, reportTitle?: string): Promise<void> {
  try {
    const reward = REWARD_TABLE[action]
    if (!reward) return

    const user = await User.findById(userId)
    if (!user) return

    const oldLevel = getLevelFromXp(user.reportReputation.experiencePoints)
    user.reportReputation.experiencePoints += reward.xp
    const newLevel = getLevelFromXp(user.reportReputation.experiencePoints)

    user.wallet.coins += reward.coins

    if (action === 'create_report') user.reportReputation.totalReports += 1
    if (action === 'report_resolved') user.reportReputation.totalResolved += 1

    if (action === 'get_upvote') user.reportReputation.totalUpvotesReceived += 1
    if (action === 'add_comment') user.reportReputation.totalHelpfulComments += 1
    if (action === 'get_verified') user.reportReputation.totalVerifications += 1

    if (newLevel !== oldLevel) {
      user.reportReputation.level = newLevel
    }

    await user.save()

    if (reward.coins > 0) {
      await CoinTransaction.create({
        userId: user._id,
        type: 'earned',
        amount: reward.coins,
        description: `${action.replace(/_/g, ' ')}${reportTitle ? `: "${reportTitle.substring(0, 30)}..."` : ''}`,
        balance: user.wallet.coins,
      })
    }

    // Award milestone badges
    if (user.reportReputation.totalReports === 1) {
      await awardBadge(userId, 'FIRST_REPORT').catch(() => {})
    }
    if (user.reportReputation.totalResolved === 5) {
      await awardBadge(userId, 'PROBLEM_SOLVER').catch(() => {})
    }
    if (newLevel === 'trusted_verifier') {
      await awardBadge(userId, 'TOP_REPORTER').catch(() => {})
    }
  } catch (err) {
    logger.error('Reward service error:', { userId, action, err: String(err) })
  }
}
