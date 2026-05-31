import * as reportDao from './report.dao'
import Report from './report.model'
import type { ReportCategory, ReportStatus, VerificationLevel } from './report.model'
import { ApiError } from '@/utils/ApiError'
import { sendToUser } from '@/modules/notifications/notifications.service'
import { awardAction } from './reward.service'

function generateSlug(title: string): string {
  return `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').substring(0, 80)}-${Date.now()}`
}

export async function createReport(
  userId: string,
  data: {
    title: string
    titleHi?: string
    description: string
    descriptionHi?: string
    category: ReportCategory
    subCategory?: string
    images?: string[]
    video?: string
    location: { type: 'Point'; coordinates: [number, number]; state?: string; district: string; area?: string; locality?: string; pincode?: string }
    isAnonymous?: boolean
    tags?: string[]
  },
) {
  if (!data.title?.trim()) throw new ApiError({ statusCode: 400, message: 'Title is required' })
  if (!data.description?.trim()) throw new ApiError({ statusCode: 400, message: 'Description is required' })
  if (!data.location?.coordinates?.length) throw new ApiError({ statusCode: 400, message: 'Location coordinates are required' })
  if (!data.location.district) throw new ApiError({ statusCode: 400, message: 'District is required' })

  const report = await reportDao.createReport({
    userId: userId as any,
    title: data.title.trim(),
    titleHi: data.titleHi?.trim(),
    description: data.description.trim(),
    descriptionHi: data.descriptionHi?.trim(),
    slug: generateSlug(data.title),
    category: data.category,
    subCategory: data.subCategory,
    images: data.images || [],
    video: data.video,
    location: { ...data.location, state: data.location.state || 'Bihar' },
    isAnonymous: data.isAnonymous ?? false,
    tags: data.tags || [],
    statusHistory: [{ status: 'open', updatedBy: userId as any, note: 'Report created', isAdminAction: false, timestamp: new Date() }],
  })

  await awardAction(userId, 'create_report', data.title)
  return report
}

export async function getReports(options: Record<string, any>) {
  return reportDao.findReports(options)
}

export async function getTrendingReports() {
  return reportDao.findTrending()
}

export async function getNearbyReports(options: { lng: number; lat: number; maxDistance?: number; limit?: number; status?: ReportStatus }) {
  return reportDao.findNearbyReports({ ...options, maxDistance: options.maxDistance ?? 5000 })
}

export async function getReportsByDistrict(district: string, page?: number, limit?: number) {
  return reportDao.findReportsByDistrict(district, page, limit)
}

export async function getReportById(reportId: string) {
  const report = await reportDao.findReportById(reportId)
  if (!report) throw new ApiError({ statusCode: 404, message: 'Report not found' })
  return report
}

export async function updateReport(reportId: string, userId: string, data: any) {
  const report = await Report.findById(reportId)
  if (!report) throw new ApiError({ statusCode: 404, message: 'Report not found' })
  if (report.userId.toString() !== userId) throw new ApiError({ statusCode: 403, message: 'Unauthorized' })

  const allowedFields = ['title', 'titleHi', 'description', 'descriptionHi', 'images', 'video', 'tags', 'subCategory']
  const update: any = {}
  for (const field of allowedFields) {
    if (data[field] !== undefined) update[field] = data[field]
  }

  return reportDao.updateReport(reportId, update)
}

export async function deleteReport(reportId: string, userId: string, userRole: string) {
  const report = await Report.findById(reportId)
  if (!report) throw new ApiError({ statusCode: 404, message: 'Report not found' })
  if (report.userId.toString() !== userId && userRole !== 'admin' && userRole !== 'superadmin') {
    throw new ApiError({ statusCode: 403, message: 'Unauthorized' })
  }
  return reportDao.deleteReport(reportId)
}

export async function toggleUpvote(reportId: string, userId: string) {
  const result = await reportDao.toggleUpvote(reportId, userId)
  if (!result) throw new ApiError({ statusCode: 404, message: 'Report not found' })
  return result
}

export async function toggleDownvote(reportId: string, userId: string) {
  const result = await reportDao.toggleDownvote(reportId, userId)
  if (!result) throw new ApiError({ statusCode: 404, message: 'Report not found' })
  return result
}

export async function toggleVerify(reportId: string, userId: string) {
  const result = await reportDao.toggleVerify(reportId, userId)
  if (!result) throw new ApiError({ statusCode: 404, message: 'Report not found' })
  if (result.verified) {
    await awardAction(userId, 'get_verified')
  }
  return result
}

export async function updateReportStatus(reportId: string, userId: string, userRole: string, status: ReportStatus, note?: string) {
  const report = await Report.findById(reportId)
  if (!report) throw new ApiError({ statusCode: 404, message: 'Report not found' })

  const isOwner = report.userId.toString() === userId
  const isAdmin = userRole === 'admin' || userRole === 'superadmin'
  if (!isOwner && !isAdmin) throw new ApiError({ statusCode: 403, message: 'Unauthorized' })

  const validTransitions: Record<ReportStatus, ReportStatus[]> = {
    open: ['under_review', 'in_progress', 'resolved', 'closed', 'rejected'],
    under_review: ['in_progress', 'resolved', 'closed', 'rejected', 'open'],
    in_progress: ['resolved', 'closed', 'rejected', 'under_review'],
    resolved: ['closed', 'open'],
    closed: ['open'],
    rejected: ['open'],
  }

  const allowed = validTransitions[report.status]
  if (!allowed?.includes(status)) {
    throw new ApiError({ statusCode: 400, message: `Cannot transition from '${report.status}' to '${status}'` })
  }

  const updated = await reportDao.addStatusHistoryEntry(reportId, status, userId, note, isAdmin)

  if (status === 'resolved') {
    await awardAction(report.userId.toString(), 'report_resolved', report.title)
  }

  // Notifications
  if (report.userId.toString() !== userId) {
    await sendToUser(report.userId.toString(), {
      title: 'Report Status Updated',
      body: `Your report "${report.title.substring(0, 50)}" is now ${status.replace(/_/g, ' ')}.${note ? ` Note: ${note}` : ''}`,
      data: { type: 'REPORT_STATUS', reportId, status },
    })
  }

  const notifUserIds = [...new Set(report.followers.map((id) => id.toString()).filter((id) => id !== userId))]
  for (const fid of notifUserIds) {
    await sendToUser(fid, {
      title: 'Report Update',
      body: `Report "${report.title.substring(0, 50)}" status changed to ${status.replace(/_/g, ' ')}.`,
      data: { type: 'REPORT_STATUS', reportId, status },
    })
  }

  return updated
}

export async function getTimeline(reportId: string) {
  const report = await Report.findById(reportId)
  if (!report) throw new ApiError({ statusCode: 404, message: 'Report not found' })
  return report.statusHistory.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
}

export async function addUpdatePhoto(reportId: string, userId: string, url: string, caption?: string) {
  const report = await Report.findById(reportId)
  if (!report) throw new ApiError({ statusCode: 404, message: 'Report not found' })
  if (report.userId.toString() !== userId) throw new ApiError({ statusCode: 403, message: 'Unauthorized' })

  const updated = await reportDao.addUpdatePhoto(reportId, url, userId, caption)
  await awardAction(userId, 'add_update')
  return updated
}

export async function getMyReports(userId: string, page?: number, limit?: number) {
  return reportDao.findReportsByUser(userId, page, limit)
}

export async function toggleFollow(reportId: string, userId: string) {
  const report = await Report.findById(reportId)
  if (!report) throw new ApiError({ statusCode: 404, message: 'Report not found' })
  return reportDao.toggleFollow(reportId, userId)
}

export async function getFollowedReports(userId: string, page?: number, limit?: number) {
  return reportDao.getFollowedReports(userId, page, limit)
}

export async function convertToNews(reportId: string, _adminId: string, newsId: string) {
  const report = await Report.findById(reportId)
  if (!report) throw new ApiError({ statusCode: 404, message: 'Report not found' })
  return reportDao.convertToNews(reportId, newsId)
}

// Admin
export async function adminGetAllReports(options: Record<string, any>) {
  return reportDao.findReports(options)
}

export async function adminUpdateStatus(reportId: string, adminId: string, status: ReportStatus, note?: string) {
  const report = await Report.findById(reportId)
  if (!report) throw new ApiError({ statusCode: 404, message: 'Report not found' })
  return reportDao.addStatusHistoryEntry(reportId, status, adminId, note, true)
}

export async function adminDeleteReport(reportId: string) {
  const report = await Report.findById(reportId)
  if (!report) throw new ApiError({ statusCode: 404, message: 'Report not found' })
  return reportDao.deleteReport(reportId)
}

export async function adminSetVerification(reportId: string, level: VerificationLevel) {
  const report = await Report.findById(reportId)
  if (!report) throw new ApiError({ statusCode: 404, message: 'Report not found' })
  return reportDao.setVerificationLevel(reportId, level)
}
