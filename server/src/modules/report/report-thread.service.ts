import ReportThread from './report-thread.model'
import Report from './report.model'
import { ApiError } from '@/utils/ApiError'

export async function getThread(reportId: string, page = 1, limit = 50) {
  const report = await Report.findById(reportId)
  if (!report) throw new ApiError({ statusCode: 404, message: 'Report not found' })

  const skip = (page - 1) * limit
  const [comments, total] = await Promise.all([
    ReportThread.find({ reportId, isDeleted: false })
      .populate('userId', 'name avatar reportReputation.level')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    ReportThread.countDocuments({ reportId, isDeleted: false }),
  ])

  return { comments, total, page, totalPages: Math.ceil(total / limit) }
}

export async function addComment(reportId: string, userId: string, text: string, textHi?: string, parentId?: string) {
  const report = await Report.findById(reportId)
  if (!report) throw new ApiError({ statusCode: 404, message: 'Report not found' })
  if (!text?.trim()) throw new ApiError({ statusCode: 400, message: 'Comment text is required' })

  let depth = 0
  if (parentId) {
    const parent = await ReportThread.findById(parentId)
    if (!parent) throw new ApiError({ statusCode: 404, message: 'Parent comment not found' })
    depth = Math.min(parent.depth + 1, 2)
  }

  const comment = await ReportThread.create({ reportId, userId, text, textHi, parentId, depth })
  await Report.findByIdAndUpdate(reportId, { $inc: { commentCount: 1 } })

  return comment
}

export async function editComment(commentId: string, userId: string, text: string, textHi?: string) {
  const comment = await ReportThread.findById(commentId)
  if (!comment) throw new ApiError({ statusCode: 404, message: 'Comment not found' })
  if (comment.userId.toString() !== userId) throw new ApiError({ statusCode: 403, message: 'Unauthorized' })
  if (!text?.trim()) throw new ApiError({ statusCode: 400, message: 'Text is required' })

  comment.text = text
  if (textHi !== undefined) comment.textHi = textHi
  comment.isEdited = true
  return comment.save()
}

export async function deleteComment(commentId: string, userId: string) {
  const comment = await ReportThread.findById(commentId)
  if (!comment) throw new ApiError({ statusCode: 404, message: 'Comment not found' })
  if (comment.userId.toString() !== userId) throw new ApiError({ statusCode: 403, message: 'Unauthorized' })

  comment.isDeleted = true
  await comment.save()
  await Report.findByIdAndUpdate(comment.reportId, { $inc: { commentCount: -1 } })
}

export async function toggleLike(commentId: string, userId: string) {
  const comment = await ReportThread.findById(commentId)
  if (!comment) throw new ApiError({ statusCode: 404, message: 'Comment not found' })

  const idx = comment.likedBy.findIndex((id) => id.toString() === userId)
  if (idx > -1) {
    comment.likedBy.splice(idx, 1)
    comment.likes = Math.max(0, comment.likes - 1)
  } else {
    comment.likedBy.push(userId as any)
    comment.likes += 1
  }

  await comment.save()
  return { likes: comment.likes, liked: idx === -1 }
}
