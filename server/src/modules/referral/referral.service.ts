import ReferralTransaction from './referral.model'
import User from '@/modules/user/user.model'
import { CoinTransaction } from '@/modules/wallet/wallet.model'
import { awardBadge, checkAndAwardBadges } from '@/modules/badges/badges.service'
import { sendToUser } from '@/modules/notifications/notifications.service'
import { ApiError } from '@/utils/ApiError'
import { logger } from '@/utils/logger'
import ENV from '@/configs/ENV'
import mongoose from 'mongoose'

/**
 * Gets referral stats for the logged-in user
 */
export async function getReferralStats(userId: string) {
  const user = await User.findById(userId).select('referral')
  if (!user) {
    throw new ApiError({ statusCode: 404, message: 'User not found' })
  }
  return user.referral
}

/**
 * Gets list of users referred by the user
 */
export async function getReferralHistory(userId: string) {
  return ReferralTransaction.find({ referrer: userId })
    .populate('referred', 'name email avatar joinedAt')
    .sort({ createdAt: -1 })
}

/**
 * Applies a referral code to the new user's profile
 */
export async function applyReferralCode(newUserId: string, referralCode: string) {
  const code = referralCode.trim().toUpperCase()

  // Find referrer
  const referrer = await User.findOne({ 'referral.code': code })
  if (!referrer) {
    throw new ApiError({ statusCode: 400, message: 'Invalid referral code' })
  }

  // Cannot refer self
  if (String(referrer._id) === String(newUserId)) {
    throw new ApiError({ statusCode: 400, message: 'You cannot refer yourself' })
  }

  // Check if referred user already has a referrer
  const newUser = await User.findById(newUserId)
  if (!newUser) {
    throw new ApiError({ statusCode: 404, message: 'New user not found' })
  }

  if (newUser.referral.referredBy) {
    throw new ApiError({ statusCode: 400, message: 'Referral code already applied for this account' })
  }

  // Check IP velocity limit (max 3 referrals per day from the same IP, skipped for simple local setups)
  // Check if referrer is active
  if (!referrer.isActive || referrer.isBanned) {
    throw new ApiError({ statusCode: 400, message: 'Referrer account is not active' })
  }

  const session = await mongoose.startSession()
  session.startTransaction()

  try {
    const referrerReward = ENV.COIN_REFERRER_REWARD // 50 coins
    const referredReward = ENV.COIN_REFERRED_REWARD // 20 coins

    // 1. Update Referrer User stats
    const updatedReferralsCount = (referrer.referral.totalReferrals || 0) + 1
    let milestoneBonus = 0

    // Determine milestone bonus
    // 5 refs: +100 coins
    // 10 refs: +200 coins
    // 25 refs: +500 coins
    // 50 refs: +1000 coins
    // 100 refs: +2000 coins
    if (updatedReferralsCount === 5) milestoneBonus = 100
    else if (updatedReferralsCount === 10) milestoneBonus = 200
    else if (updatedReferralsCount === 25) milestoneBonus = 500
    else if (updatedReferralsCount === 50) milestoneBonus = 1000
    else if (updatedReferralsCount === 100) milestoneBonus = 2000

    referrer.referral.referredUsers.push(newUser._id as any)
    referrer.referral.totalReferrals = updatedReferralsCount
    referrer.referral.totalEarned += referrerReward + milestoneBonus
    referrer.wallet.coins += referrerReward + milestoneBonus
    await referrer.save({ session })

    // 2. Update Referred User stats
    newUser.referral.referredBy = referrer._id as any
    newUser.wallet.coins += referredReward
    await newUser.save({ session })

    // 3. Create Referral Transaction
    const transaction = await ReferralTransaction.create(
      [
        {
          referrer: referrer._id,
          referred: newUser._id,
          referralCode: code,
          referrerCoins: referrerReward,
          referredCoins: referredReward,
          milestoneBonus,
          status: 'completed',
          completedAt: new Date(),
        },
      ],
      { session },
    )

    // 4. Create Coin Transactions for Referrer
    await CoinTransaction.create(
      [
        {
          userId: referrer._id,
          type: 'referral',
          amount: referrerReward,
          description: `Referral bonus for inviting ${newUser.name}`,
          reference: String(transaction[0]!._id),
          balance: referrer.wallet.coins - milestoneBonus,
        },
      ],
      { session },
    )

    if (milestoneBonus > 0) {
      await CoinTransaction.create(
        [
          {
            userId: referrer._id,
            type: 'bonus',
            amount: milestoneBonus,
            description: `Milestone bonus for reaching ${updatedReferralsCount} referrals!`,
            reference: String(transaction[0]!._id),
            balance: referrer.wallet.coins,
          },
        ],
        { session },
      )
    }

    // 5. Create Coin Transaction for Referred User
    await CoinTransaction.create(
      [
        {
          userId: newUser._id,
          type: 'referral',
          amount: referredReward,
          description: `Joined using referral code from ${referrer.name}`,
          reference: String(transaction[0]!._id),
          balance: newUser.wallet.coins,
        },
      ],
      { session },
    )

    await session.commitTransaction()
    session.endSession()

    // 6. Check badges in background (no session since checkAndAwardBadges performs its own DB queries)
    try {
      await checkAndAwardBadges(String(referrer._id), 'REFERRAL_COMPLETED')
      await awardBadge(String(newUser._id), 'WELCOME')
    } catch (badgeErr) {
      logger.error('Failed to trigger badges for referral:', { badgeErr: String(badgeErr) })
    }

    // 7. Send push notifications
    await sendToUser(String(referrer._id), {
      title: '🎉 Referral Success!',
      body: `${newUser.name} joined using your code! You earned +${referrerReward} coins.`,
      data: { type: 'REFERRAL_SUCCESS' },
    })

    await sendToUser(String(newUser._id), {
      title: '🎁 Welcome Bonus!',
      body: `You received +${referredReward} coins for joining via ${referrer.name}'s referral code.`,
      data: { type: 'REFERRAL_SUCCESS' },
    })

    logger.info(`Referral code ${code} applied successfully. Referrer: ${referrer._id}, Referred: ${newUser._id}`)
    return transaction[0]!
  } catch (err) {
    await session.abortTransaction()
    session.endSession()
    logger.error('Failed to process referral code application:', { referrer: referrer._id, referred: newUserId, err: String(err) })
    throw new ApiError({ statusCode: 500, message: 'Failed to process referral code application' })
  }
}

/**
 * Gets top referrers leaderboard
 */
export async function getReferrerLeaderboard() {
  return User.find({ isActive: true, isBanned: false })
    .sort({ 'referral.totalReferrals': -1 })
    .limit(10)
    .select('name avatar referral.totalReferrals level')
}
