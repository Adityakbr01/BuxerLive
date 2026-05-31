import CitizenSubmission from './citizen.model'
import News from '@/modules/news/news.model'
import User from '@/modules/user/user.model'
import { CoinTransaction } from '@/modules/wallet/wallet.model'
import { awardBadge } from '@/modules/badges/badges.service'
import { sendToUser } from '@/modules/notifications/notifications.service'
import { ApiError } from '@/utils/ApiError'
import { logger } from '@/utils/logger'
import mongoose from 'mongoose'

/**
 * Creates a citizen journalism news tip submission
 */
export async function createSubmission(userId: string, data: { title: string; description: string; images?: string[]; video?: string; location?: { district: string; area?: string }; category?: string }) {
  if (!data.title || !data.description) {
    throw new ApiError({ statusCode: 400, message: 'Title and description are required' })
  }

  return CitizenSubmission.create({
    userId,
    title: data.title,
    description: data.description,
    images: data.images || [],
    video: data.video,
    location: data.location || { district: 'Buxar' },
    category: data.category,
    status: 'pending',
  })
}

/**
 * Gets submissions for the logged-in user
 */
export async function getMySubmissions(userId: string) {
  return CitizenSubmission.find({ userId }).sort({ createdAt: -1 })
}

/**
 * Gets details of a specific submission
 */
export async function getSubmissionDetails(submissionId: string, userId: string, userRole: string) {
  const submission = await CitizenSubmission.findById(submissionId)
  if (!submission) {
    throw new ApiError({ statusCode: 404, message: 'Submission not found' })
  }

  // Only author or admin can view details
  if (String(submission.userId) !== userId && userRole !== 'admin') {
    throw new ApiError({ statusCode: 403, message: 'Unauthorized to view this submission' })
  }

  return submission
}

/**
 * Admin: Get all pending submissions
 */
export async function getPendingSubmissions() {
  const submissions = await CitizenSubmission.find({ status: { $in: ['pending', 'reviewing'] } })
    .populate('userId', 'name email avatar')
    .sort({ createdAt: 1 })

  // Filter out submissions whose referenced user no longer exists
  return submissions.filter((s) => s.userId != null)
}

/**
 * Admin: Review and approve/reject a submission
 */
export async function reviewSubmission(submissionId: string, adminId: string, status: 'approved' | 'rejected', reviewNote?: string) {
  const submission = await CitizenSubmission.findById(submissionId)
  if (!submission) {
    throw new ApiError({ statusCode: 404, message: 'Submission not found' })
  }

  if (submission.status !== 'pending' && submission.status !== 'reviewing') {
    throw new ApiError({ statusCode: 400, message: `Submission is already: ${submission.status}` })
  }

  const session = await mongoose.startSession()
  session.startTransaction()

  try {
    submission.status = status
    submission.reviewedBy = new mongoose.Types.ObjectId(adminId)
    submission.reviewNote = reviewNote

    if (status === 'approved') {
      const rewardCoins = 75 // 75 coins on approved tip
      submission.coinsAwarded = rewardCoins

      if (submission.userId) {
        // Award coins to user
        const user = await User.findById(submission.userId)
        if (user) {
          user.wallet.coins += rewardCoins
          await user.save({ session })

          // Create coin transaction log
          await CoinTransaction.create(
            [
              {
                userId: user._id,
                type: 'earned',
                amount: rewardCoins,
                description: `Citizen news tip approved: "${submission.title.substring(0, 30)}..."`,
                reference: String(submission._id),
                balance: user.wallet.coins,
              },
            ],
            { session },
          )
        }
      }

      // Convert to News item
      const newsSlug = `${submission.title
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')}-${Date.now()}`

      const newsItem = await News.create(
        [
          {
            title: submission.title,
            content: submission.description,
            category: submission.category || 'local',
            location: {
              district: submission.location?.district || 'Buxar',
              area: submission.location?.area,
            },
            featuredImage: submission.images?.[0] ? { url: submission.images[0], publicId: 'citizen_upload' } : undefined,
            images: submission.images?.map((url) => ({ url })) || [],
            submittedBy: submission.userId,
            isPublished: true,
            publishedAt: new Date(),
            slug: newsSlug,
          },
        ],
        { session },
      )

      submission.publishedNews = newsItem[0]!._id as any
    }

    await submission.save({ session })

    await session.commitTransaction()
    session.endSession()

    // Award CITIZEN_REPORTER badge if approved
    if (status === 'approved' && submission.userId) {
      try {
        await awardBadge(String(submission.userId), 'CITIZEN_REPORTER')
      } catch (badgeErr) {
        logger.error('Failed to award badge for citizen submission:', { badgeErr: String(badgeErr) })
      }
    }

    // Notify user
    if (submission.userId) {
      await sendToUser(String(submission.userId), {
        title: status === 'approved' ? '🎉 Khabar Approved!' : '❌ Khabar Rejected',
        body: status === 'approved'
          ? `Aapki khabar approved ho gayi hai! +75 coins reward mila.`
          : `Aapki khabar reject ho gayi hai: ${reviewNote || 'criteria match nahi hua'}`,
        data: { type: 'CITIZEN_SUBMISSION_REVIEW', status },
      })
    }

    logger.info(`Citizen submission ${submissionId} reviewed by admin ${adminId}: ${status}`)
    return submission
  } catch (err: any) {
    await session.abortTransaction()
    session.endSession()
    logger.error('Failed to review citizen submission:', { submissionId, err: err.message })
    throw new ApiError({ statusCode: 500, message: err.message || 'Failed to review citizen submission' })
  }
}

/**
 * Admin: Get details of a citizen journalism submission
 */
export async function getSubmissionDetailsForAdmin(submissionId: string) {
  const submission = await CitizenSubmission.findById(submissionId)
    .populate('userId', 'name email avatar')

  if (!submission) {
    throw new ApiError({ statusCode: 404, message: 'Submission not found' })
  }

  return submission
}

