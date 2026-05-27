import axios from 'axios'
import mongoose from 'mongoose'
import { CoinTransaction, Withdrawal, type IWithdrawal } from './wallet.model'
import User from '@/modules/user/user.model'
import { ApiError } from '@/utils/ApiError'
import { logger } from '@/utils/logger'
import ENV from '@/configs/ENV'

/**
 * Gets user wallet balances
 */
export async function getWalletBalance(userId: string) {
  const user = await User.findById(userId).select('wallet')
  if (!user) {
    throw new ApiError({ statusCode: 404, message: 'User not found' })
  }
  return user.wallet
}

/**
 * Gets user coin transaction history
 */
export async function getCoinTransactions(userId: string, page = 1, limit = 20) {
  const skip = (page - 1) * limit
  const items = await CoinTransaction.find({ userId })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
  const total = await CoinTransaction.countDocuments({ userId })

  return {
    items,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  }
}

/**
 * Gets user withdrawal requests history
 */
export async function getWithdrawalHistory(userId: string) {
  return Withdrawal.find({ userId }).sort({ createdAt: -1 })
}

/**
 * Requests withdrawal of coins to UPI
 */
export async function requestWithdrawal(userId: string, upi: string, name: string, coins: number) {
  if (coins < ENV.MIN_WITHDRAWAL_COINS) {
    throw new ApiError({
      statusCode: 400,
      message: `Minimum withdrawal is ${ENV.MIN_WITHDRAWAL_COINS} coins (₹${ENV.MIN_WITHDRAWAL_COINS / ENV.COINS_TO_INR_RATE})`,
    })
  }

  const user = await User.findById(userId)
  if (!user) {
    throw new ApiError({ statusCode: 404, message: 'User not found' })
  }

  if (user.wallet.coins < coins) {
    throw new ApiError({ statusCode: 400, message: 'Insufficient coins in wallet' })
  }

  // Calculate amount in INR
  const amount = coins / ENV.COINS_TO_INR_RATE

  // Monthly limit check (max ₹500/month)
  const startOfMonth = new Date()
  startOfMonth.setDate(1)
  startOfMonth.setHours(0, 0, 0, 0)

  const monthlyCompleted = await Withdrawal.aggregate([
    {
      $match: {
        userId: user._id,
        status: { $in: ['completed', 'processing', 'pending'] },
        createdAt: { $gte: startOfMonth },
      },
    },
    {
      $group: {
        _id: null,
        totalAmount: { $sum: '$amount' },
      },
    },
  ])

  const totalMonthlyAmount = (monthlyCompleted[0]?.totalAmount || 0) + amount
  if (totalMonthlyAmount > 500) {
    throw new ApiError({
      statusCode: 400,
      message: 'Monthly withdrawal limit of ₹500 exceeded',
    })
  }

  // Start transaction session to deduct coins & write record safely
  const session = await mongoose.startSession()
  session.startTransaction()

  try {
    // Deduct coins & increment pending
    user.wallet.coins -= coins
    user.wallet.pending += coins
    await user.save({ session })

    // Create withdrawal request record
    const withdrawal = await Withdrawal.create(
      [
        {
          userId: user._id,
          coins,
          amount,
          upi,
          name,
          status: 'pending',
        },
      ],
      { session },
    )

    // Write coin transaction record
    await CoinTransaction.create(
      [
        {
          userId: user._id,
          type: 'withdrawn',
          amount: -coins,
          description: `Withdrawal request placed (UPI: ${upi})`,
          reference: String(withdrawal[0]!._id),
          balance: user.wallet.coins,
        },
      ],
      { session },
    )

    await session.commitTransaction()
    session.endSession()

    logger.info(`Withdrawal request created for user ${userId}: ${coins} coins (₹${amount})`)
    return withdrawal[0]!
  } catch (err) {
    await session.abortTransaction()
    session.endSession()
    logger.error('Failed to create withdrawal transaction:', { userId, err: String(err) })
    throw new ApiError({ statusCode: 500, message: 'Failed to process withdrawal request' })
  }
}

/**
 * Triggers Razorpay Payouts API
 */
export async function triggerRazorpayPayout(withdrawalId: string): Promise<IWithdrawal> {
  const withdrawal = await Withdrawal.findById(withdrawalId)
  if (!withdrawal) {
    throw new ApiError({ statusCode: 404, message: 'Withdrawal request not found' })
  }

  if (withdrawal.status !== 'pending') {
    throw new ApiError({ statusCode: 400, message: `Withdrawal status is already: ${withdrawal.status}` })
  }

  // Set processing status
  withdrawal.status = 'processing'
  await withdrawal.save()

  // Make payout request if credentials are present
  if (ENV.RAZORPAY_KEY_ID && ENV.RAZORPAY_KEY_SECRET && ENV.RAZORPAY_ACCOUNT_NUMBER) {
    try {
      const authHeader = Buffer.from(`${ENV.RAZORPAY_KEY_ID}:${ENV.RAZORPAY_KEY_SECRET}`).toString('base64')

      const response = await axios.post(
        'https://api.razorpay.com/v1/payouts',
        {
          account_number: ENV.RAZORPAY_ACCOUNT_NUMBER,
          amount: Math.round(withdrawal.amount * 100), // paise
          currency: 'INR',
          mode: 'UPI',
          purpose: 'payout',
          fund_account: {
            account_type: 'vpa',
            vpa: {
              address: withdrawal.upi,
            },
            contact: {
              name: withdrawal.name,
              type: 'customer',
              reference_id: String(withdrawal.userId),
            },
          },
          queue_if_low_balance: true,
          reference_id: String(withdrawal._id),
        },
        {
          headers: {
            Authorization: `Basic ${authHeader}`,
            'Content-Type': 'application/json',
          },
        },
      )

      withdrawal.razorpayPayoutId = response.data.id
      // Razorpay could immediately processed or queued
      if (response.data.status === 'processed') {
        withdrawal.status = 'completed'
        withdrawal.completedAt = new Date()

        // Update pending balance in user wallet
        await User.findByIdAndUpdate(withdrawal.userId, {
          $inc: { 'wallet.pending': -withdrawal.coins, 'wallet.withdrawn': withdrawal.amount },
        })
      }

      await withdrawal.save()
      logger.info(`Razorpay Payout successfully triggered for withdrawal ${withdrawalId}: ${response.data.id}`)
      return withdrawal
    } catch (err: any) {
      const errMsg = err.response?.data?.error?.description || err.message
      logger.error('Razorpay payout API failed:', { withdrawalId, err: errMsg })

      // Move back to pending for manual retry, or reject
      withdrawal.status = 'pending'
      await withdrawal.save()
      throw new ApiError({ statusCode: 502, message: `Razorpay payout failure: ${errMsg}` })
    }
  } else {
    // MOCK mode: Auto-complete for testing/local runs if no Razorpay credentials
    logger.warn(`Razorpay credentials missing. Auto-completing withdrawal: ${withdrawalId}`)
    withdrawal.status = 'completed'
    withdrawal.completedAt = new Date()
    await withdrawal.save()

    await User.findByIdAndUpdate(withdrawal.userId, {
      $inc: { 'wallet.pending': -withdrawal.coins, 'wallet.withdrawn': withdrawal.amount },
    })

    return withdrawal
  }
}

/**
 * Handle Webhook events from Razorpay Payouts
 */
export async function handlePayoutWebhook(event: { event: string; payload: any }) {
  const payout = event.payload?.payout?.entity
  if (!payout) return

  const withdrawalId = payout.reference_id
  if (!withdrawalId || !mongoose.Types.ObjectId.isValid(withdrawalId)) return

  const withdrawal = await Withdrawal.findById(withdrawalId)
  if (!withdrawal) {
    logger.warn(`Webhook: withdrawal ${withdrawalId} not found in DB`)
    return
  }

  // Handle successful payout completion
  if (event.event === 'payout.processed') {
    if (withdrawal.status !== 'completed') {
      withdrawal.status = 'completed'
      withdrawal.completedAt = new Date()
      await withdrawal.save()

      await User.findByIdAndUpdate(withdrawal.userId, {
        $inc: { 'wallet.pending': -withdrawal.coins, 'wallet.withdrawn': withdrawal.amount },
      })
      logger.info(`Webhook success: Withdrawal ${withdrawalId} marked completed`)
    }
  }

  // Handle failed/reversed payout
  if (
    event.event === 'payout.reversed' ||
    event.event === 'payout.rejected' ||
    event.event === 'payout.failed'
  ) {
    if (withdrawal.status !== 'rejected') {
      const reason = payout.status_details?.reason || payout.failure_reason || 'Payout failed or reversed'

      const session = await mongoose.startSession()
      session.startTransaction()

      try {
        withdrawal.status = 'rejected'
        withdrawal.rejectionReason = reason
        await withdrawal.save({ session })

        // Refund user's coins
        const user = await User.findById(withdrawal.userId)
        if (user) {
          user.wallet.coins += withdrawal.coins
          user.wallet.pending -= withdrawal.coins
          await user.save({ session })

          // Create credit coin transaction
          await CoinTransaction.create(
            [
              {
                userId: user._id,
                type: 'earned',
                amount: withdrawal.coins,
                description: `Refund: Payout failed/reversed (${reason})`,
                reference: String(withdrawal._id),
                balance: user.wallet.coins,
              },
            ],
            { session },
          )
        }

        await session.commitTransaction()
        session.endSession()
        logger.info(`Webhook failed/reversed: Refunded ${withdrawal.coins} coins to user ${withdrawal.userId}`)
      } catch (err) {
        await session.abortTransaction()
        session.endSession()
        logger.error('Failed to process payout failure webhook refund:', { withdrawalId, err: String(err) })
      }
    }
  }
}

/**
 * List all pending withdrawals for Admin Panel
 */
export async function getPendingWithdrawals() {
  return Withdrawal.find({ status: 'pending' }).populate('userId', 'name email avatar').sort({ createdAt: 1 })
}

/**
 * Admin rejects a withdrawal request manually
 */
export async function rejectWithdrawal(withdrawalId: string, reason: string) {
  const withdrawal = await Withdrawal.findById(withdrawalId)
  if (!withdrawal) {
    throw new ApiError({ statusCode: 404, message: 'Withdrawal request not found' })
  }

  if (withdrawal.status !== 'pending') {
    throw new ApiError({ statusCode: 400, message: 'Only pending withdrawals can be rejected' })
  }

  const session = await mongoose.startSession()
  session.startTransaction()

  try {
    withdrawal.status = 'rejected'
    withdrawal.rejectionReason = reason
    await withdrawal.save({ session })

    // Refund user coins
    const user = await User.findById(withdrawal.userId)
    if (user) {
      user.wallet.coins += withdrawal.coins
      user.wallet.pending -= withdrawal.coins
      await user.save({ session })

      // Create refund coin transaction
      await CoinTransaction.create(
        [
          {
            userId: user._id,
            type: 'earned',
            amount: withdrawal.coins,
            description: `Refund: Withdrawal rejected by admin (${reason})`,
            reference: String(withdrawal._id),
            balance: user.wallet.coins,
          },
        ],
        { session },
      )
    }

    await session.commitTransaction()
    session.endSession()
    logger.info(`Withdrawal request ${withdrawalId} rejected by admin: ${reason}`)
    return withdrawal
  } catch (err) {
    await session.abortTransaction()
    session.endSession()
    logger.error('Failed to reject withdrawal request:', { withdrawalId, err: String(err) })
    throw new ApiError({ statusCode: 500, message: 'Failed to reject withdrawal request' })
  }
}
