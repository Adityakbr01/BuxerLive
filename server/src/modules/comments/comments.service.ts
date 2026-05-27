import Comment from './comments.model'
import User from '@/modules/user/user.model'
import News from '@/modules/news/news.model'
import { CoinTransaction } from '@/modules/wallet/wallet.model'
import { checkAndAwardBadges } from '@/modules/badges/badges.service'
import { ApiError } from '@/utils/ApiError'
import { logger } from '@/utils/logger'
import ENV from '@/configs/ENV'
import mongoose from 'mongoose'

/**
 * Gets paginated comments for an article (root comments, with replies populated)
 */
export async function getCommentsForNews(newsId: string, page = 1, limit = 20) {
  const skip = (page - 1) * limit

  // Find root comments (parentId is empty)
  const rootComments = await Comment.find({ newsId, parentId: { $exists: false }, isHidden: false })
    .populate('userId', 'name avatar role level')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)

  const total = await Comment.countDocuments({ newsId, parentId: { $exists: false }, isHidden: false })

  // Find replies for each root comment (limit to 5 per comment, rest can be loaded dynamically)
  const results = await Promise.all(
    rootComments.map(async (comment) => {
      const replies = await Comment.find({ parentId: comment._id, isHidden: false })
        .populate('userId', 'name avatar role level')
        .sort({ createdAt: 1 })
      return {
        ...comment.toObject(),
        replies,
      }
    }),
  )

  return {
    items: results,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  }
}

/**
 * Adds a comment to news (or reply to another comment)
 */
export async function addComment(newsId: string, userId: string, text: string, parentId?: string) {
  const news = await News.findById(newsId)
  if (!news) {
    throw new ApiError({ statusCode: 404, message: 'News article not found' })
  }

  // Basic profanity check placeholder
  const profanityWords = ['badword1', 'badword2', 'fudge', 'crap'] // Extend as needed
  const lowerText = text.toLowerCase()
  const containsProfanity = profanityWords.some((w) => lowerText.includes(w))
  if (containsProfanity) {
    throw new ApiError({ statusCode: 400, message: 'Comment contains inappropriate language' })
  }

  if (parentId) {
    const parentComment = await Comment.findById(parentId)
    if (!parentComment) {
      throw new ApiError({ statusCode: 404, message: 'Parent comment not found' })
    }
  }

  const session = await mongoose.startSession()
  session.startTransaction()

  try {
    const comment = await Comment.create(
      [
        {
          newsId,
          userId,
          parentId: parentId ? new mongoose.Types.ObjectId(parentId) : undefined,
          text,
        },
      ],
      { session },
    )

    // Increment news comment count
    await News.findByIdAndUpdate(newsId, { $inc: { comments: 1 } }, { session })

    // Update user stats
    const user = await User.findById(userId)
    if (user) {
      user.stats.totalComments = (user.stats.totalComments || 0) + 1

      // First comment on this article gets a reward
      const previouslyCommented = await Comment.findOne({ newsId, userId, _id: { $ne: comment[0]!._id } })
      let coinAwarded = 0
      if (!previouslyCommented) {
        coinAwarded = ENV.COIN_COMMENT_REWARD // 3 coins
        user.wallet.coins += coinAwarded
        await user.save({ session })

        await CoinTransaction.create(
          [
            {
              userId: user._id,
              type: 'earned',
              amount: coinAwarded,
              description: 'Bonus coins for first comment on article',
              reference: String(comment[0]!._id),
              balance: user.wallet.coins,
            },
          ],
          { session },
        )
      } else {
        await user.save({ session })
      }
    }

    await session.commitTransaction()
    session.endSession()

    // Trigger badge verification
    try {
      await checkAndAwardBadges(userId, 'COMMENT_ADDED')
    } catch (badgeErr) {
      logger.error('Failed to trigger badges for comment:', { badgeErr: String(badgeErr) })
    }

    // Populate user info for returning the response
    const populated = await Comment.findById(comment[0]!._id).populate('userId', 'name avatar role level')
    return populated
  } catch (err: any) {
    await session.abortTransaction()
    session.endSession()
    logger.error('Failed to add comment:', { newsId, userId, err: err.message })
    throw new ApiError({ statusCode: err.statusCode || 500, message: err.message || 'Failed to add comment' })
  }
}

/**
 * Edits an existing comment
 */
export async function editComment(commentId: string, userId: string, text: string) {
  const comment = await Comment.findById(commentId)
  if (!comment) {
    throw new ApiError({ statusCode: 404, message: 'Comment not found' })
  }

  if (String(comment.userId) !== userId) {
    throw new ApiError({ statusCode: 403, message: 'Unauthorized to edit this comment' })
  }

  comment.text = text
  comment.isEdited = true
  await comment.save()

  return comment.populate('userId', 'name avatar role level')
}

/**
 * Deletes a comment (or replies)
 */
export async function deleteComment(commentId: string, userId: string, userRole: string) {
  const comment = await Comment.findById(commentId)
  if (!comment) {
    throw new ApiError({ statusCode: 404, message: 'Comment not found' })
  }

  // Authorized if author or admin
  if (String(comment.userId) !== userId && userRole !== 'admin') {
    throw new ApiError({ statusCode: 403, message: 'Unauthorized to delete this comment' })
  }

  // Soft delete
  comment.text = 'Tippani hata di gayi hai.'
  comment.isDeleted = true
  await comment.save()

  // Update news comment counter
  await News.findByIdAndUpdate(comment.newsId, { $inc: { comments: -1 } })

  return comment
}

/**
 * Likes / unlikes a comment
 */
export async function toggleLikeComment(commentId: string, userId: string) {
  const comment = await Comment.findById(commentId)
  if (!comment) {
    throw new ApiError({ statusCode: 404, message: 'Comment not found' })
  }

  const uId = new mongoose.Types.ObjectId(userId)
  const isLiked = comment.likedBy.some((id) => id.equals(uId))

  if (isLiked) {
    comment.likedBy = comment.likedBy.filter((id) => !id.equals(uId))
    comment.likes = Math.max(0, comment.likes - 1)
  } else {
    comment.likedBy.push(uId)
    comment.likes += 1
  }

  await comment.save()
  return { likes: comment.likes, isLiked: !isLiked }
}

/**
 * Reports a comment. If 3 reports occur, comment is auto-hidden.
 */
export async function reportComment(commentId: string, userId: string, reason: string) {
  const comment = await Comment.findById(commentId)
  if (!comment) {
    throw new ApiError({ statusCode: 404, message: 'Comment not found' })
  }

  const uId = new mongoose.Types.ObjectId(userId)
  const alreadyReported = comment.reports.some((r) => r.userId.equals(uId))

  if (alreadyReported) {
    throw new ApiError({ statusCode: 400, message: 'You have already reported this comment' })
  }

  comment.reports.push({
    userId: uId,
    reason,
    at: new Date(),
  })

  // Auto-moderation check: if 3 reports, hide it
  if (comment.reports.length >= 3) {
    comment.isHidden = true
    logger.warn(`Comment ${commentId} auto-hidden due to ${comment.reports.length} reports.`)
  }

  await comment.save()
  return { reported: true, isHidden: comment.isHidden }
}
