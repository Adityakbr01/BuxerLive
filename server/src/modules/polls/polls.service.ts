import Poll, { type IPoll } from './polls.model'
import User from '@/modules/user/user.model'
import { CoinTransaction } from '@/modules/wallet/wallet.model'
import { checkAndAwardBadges } from '@/modules/badges/badges.service'
import { ApiError } from '@/utils/ApiError'
import { logger } from '@/utils/logger'
import mongoose from 'mongoose'

/**
 * Gets active polls
 */
export async function getActivePolls() {
  const now = new Date()
  return Poll.find({
    isActive: true,
    $or: [{ expiresAt: { $exists: false } }, { expiresAt: { $gt: now } }],
  }).sort({ createdAt: -1 })
}

/**
 * Gets results of a specific poll
 */
export async function getPollResults(pollId: string) {
  const poll = await Poll.findById(pollId)
  if (!poll) {
    throw new ApiError({ statusCode: 404, message: 'Poll not found' })
  }
  return poll
}

/**
 * Casts a vote on a poll
 */
export async function voteOnPoll(pollId: string, optionIndex: number, userId: string) {
  const poll = await Poll.findById(pollId)
  if (!poll) {
    throw new ApiError({ statusCode: 404, message: 'Poll not found' })
  }

  // Check if expired
  if (poll.expiresAt && poll.expiresAt < new Date()) {
    throw new ApiError({ statusCode: 400, message: 'Poll has expired' })
  }

  if (!poll.isActive) {
    throw new ApiError({ statusCode: 400, message: 'Poll is inactive' })
  }

  if (optionIndex < 0 || optionIndex >= poll.options.length) {
    throw new ApiError({ statusCode: 400, message: 'Invalid option selected' })
  }

  const uId = new mongoose.Types.ObjectId(userId)

  // Check if user has already voted on any option of this poll
  const alreadyVoted = poll.options.some((opt) => opt.voters.some((vId) => vId.equals(uId)))
  if (alreadyVoted) {
    throw new ApiError({ statusCode: 400, message: 'You have already voted on this poll' })
  }

  const session = await mongoose.startSession()
  session.startTransaction()

  try {
    // Add voter to option and increment option votes
    poll.options[optionIndex]!.voters.push(uId)
    poll.options[optionIndex]!.votes += 1
    poll.totalVotes += 1
    await poll.save({ session })

    // Award voter with coins
    const user = await User.findById(userId)
    if (user) {
      user.wallet.coins += poll.coinsReward
      await user.save({ session })

      await CoinTransaction.create(
        [
          {
            userId: user._id,
            type: 'earned',
            amount: poll.coinsReward,
            description: `Voted on poll (${poll.coinsReward} coin)`,
            reference: String(poll._id),
            balance: user.wallet.coins,
          },
        ],
        { session },
      )
    }

    await session.commitTransaction()
    session.endSession()

    // Trigger badge logic in background
    try {
      await checkAndAwardBadges(userId, 'POLL_VOTED')
    } catch (badgeErr) {
      logger.error('Failed to trigger badges for poll vote:', { badgeErr: String(badgeErr) })
    }

    logger.info(`User ${userId} voted on option ${optionIndex} of poll ${pollId}`)
    return poll
  } catch (err: any) {
    await session.abortTransaction()
    session.endSession()
    logger.error('Failed to cast vote on poll:', { pollId, userId, err: err.message })
    throw new ApiError({ statusCode: err.statusCode || 500, message: err.message || 'Failed to vote' })
  }
}

/**
 * Gets a single poll by ID (admin)
 */
export async function getPollById(pollId: string) {
  const poll = await Poll.findById(pollId)
  if (!poll) {
    throw new ApiError({ statusCode: 404, message: 'Poll not found' })
  }
  return poll
}

/**
 * Updates a poll (admin)
 */
export async function updatePoll(pollId: string, data: Partial<IPoll>) {
  const poll = await Poll.findById(pollId)
  if (!poll) {
    throw new ApiError({ statusCode: 404, message: 'Poll not found' })
  }

  if (data.question !== undefined) poll.question = data.question
  if (data.questionHindi !== undefined) poll.questionHindi = data.questionHindi
  if (data.isActive !== undefined) poll.isActive = data.isActive
  if (data.coinsReward !== undefined) poll.coinsReward = data.coinsReward
  if (data.expiresAt !== undefined) poll.expiresAt = new Date(data.expiresAt)
  if (data.options !== undefined && data.options.length >= 2) {
    // Only allow updating options if no votes have been cast
    const hasVotes = poll.options.some((opt) => opt.votes > 0)
    if (hasVotes) {
      throw new ApiError({ statusCode: 400, message: 'Cannot update options after voting has started' })
    }
    poll.options = data.options.map((opt) => ({
      text: opt.text,
      textHindi: opt.textHindi,
      votes: 0,
      voters: [],
    })) as any
  }

  return poll.save()
}

/**
 * Admin creates a new poll
 */
export async function createPoll(data: Partial<IPoll>) {
  if (!data.question || !data.options || data.options.length < 2) {
    throw new ApiError({ statusCode: 400, message: 'Question and at least 2 options are required' })
  }

  // Ensure options match the structure in mongoose model
  const options = data.options.map((opt) => ({
    text: opt.text,
    textHindi: opt.textHindi,
    votes: 0,
    voters: [],
  }))

  const expiresAt = data.expiresAt ? new Date(data.expiresAt) : undefined

  return Poll.create({
    question: data.question,
    questionHindi: data.questionHindi,
    options,
    newsId: data.newsId,
    createdBy: data.createdBy,
    expiresAt,
    isActive: true,
    coinsReward: data.coinsReward ?? 1,
  })
}

/**
 * Admin closes/deletes a poll
 */
export async function deletePoll(pollId: string) {
  const poll = await Poll.findByIdAndDelete(pollId)
  if (!poll) {
    throw new ApiError({ statusCode: 404, message: 'Poll not found' })
  }
  return poll
}

/**
 * Superadmin lists all polls (active & expired)
 */
export async function getAllPolls() {
  return Poll.find({}).sort({ createdAt: -1 })
}
