import Report, { type IReport, type ReportCategory, type ReportStatus, type VerificationLevel } from './report.model'
import ReportThread from './report-thread.model'
import ReportFollow from './report-follow.model'

export interface ReportListOptions {
  status?: ReportStatus
  category?: ReportCategory
  subCategory?: string
  district?: string
  area?: string
  sort?: 'newest' | 'trending' | 'score'
  page?: number
  limit?: number
  tags?: string[]
}

export interface NearbyOptions {
  lng: number
  lat: number
  maxDistance: number
  limit?: number
  status?: ReportStatus
}

export async function createReport(data: Partial<IReport>) {
  return Report.create(data)
}

export async function findReports(options: ReportListOptions) {
  const { status, category, subCategory, district, area, sort = 'newest', page = 1, limit = 20, tags } = options
  const filter: Record<string, unknown> = {}

  if (status) filter.status = status
  if (category) filter.category = category
  if (subCategory) filter.subCategory = subCategory
  if (district) filter['location.district'] = district
  if (area) filter['location.area'] = area
  if (tags?.length) filter.tags = { $in: tags }

  const skip = (page - 1) * limit

  const sortMap: Record<string, Record<string, -1 | 1>> = {
    newest: { createdAt: -1 },
    trending: { score: -1, commentCount: -1, followerCount: -1 },
    score: { score: -1 },
  }

  const [reports, total] = await Promise.all([
    Report.find(filter)
      .populate('userId', 'name avatar reportReputation.level')
      .sort(sortMap[sort] || sortMap.newest)
      .skip(skip)
      .limit(limit)
      .lean(),
    Report.countDocuments(filter),
  ])

  return { reports, total, page, totalPages: Math.ceil(total / limit) }
}

export async function findTrending(limit = 20) {
  const reports = await Report.find({ status: { $in: ['open', 'under_review', 'in_progress'] } })
    .populate('userId', 'name avatar reportReputation.level')
    .sort({ score: -1, followerCount: -1, commentCount: -1 })
    .limit(limit)
    .lean()
  return reports
}

export async function findNearbyReports(options: NearbyOptions) {
  const { lng, lat, maxDistance, limit = 20, status } = options
  const filter: Record<string, unknown> = {
    location: {
      $nearSphere: {
        $geometry: { type: 'Point', coordinates: [lng, lat] },
        $maxDistance: maxDistance,
      },
    },
  }
  if (status) filter.status = status

  return Report.find(filter)
    .populate('userId', 'name avatar reportReputation.level')
    .limit(limit)
    .lean()
}

export async function findReportsByDistrict(district: string, page = 1, limit = 20) {
  const skip = (page - 1) * limit
  const [reports, total] = await Promise.all([
    Report.find({ 'location.district': district })
      .populate('userId', 'name avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Report.countDocuments({ 'location.district': district }),
  ])
  return { reports, total, page, totalPages: Math.ceil(total / limit) }
}

export async function findReportById(id: string) {
  return Report.findById(id)
    .populate('userId', 'name avatar reportReputation.level')
    .populate('statusHistory.updatedBy', 'name avatar')
}

export async function updateReport(id: string, data: Partial<IReport>) {
  return Report.findByIdAndUpdate(id, { $set: data }, { new: true })
}

export async function deleteReport(id: string) {
  await Promise.all([
    ReportThread.deleteMany({ reportId: id }),
    ReportFollow.deleteMany({ reportId: id }),
  ])
  return Report.findByIdAndDelete(id)
}

export async function toggleUpvote(reportId: string, userId: string) {
  const report = await Report.findById(reportId)
  if (!report) return null

  const uid = userId.toString()
  const upIdx = report.upvotedBy.findIndex((id) => id.toString() === uid)
  const downIdx = report.downvotedBy.findIndex((id) => id.toString() === uid)

  if (upIdx > -1) {
    report.upvotedBy.splice(upIdx, 1)
    report.upvotes = Math.max(0, report.upvotes - 1)
  } else {
    report.upvotedBy.push(userId as any)
    report.upvotes += 1
    if (downIdx > -1) {
      report.downvotedBy.splice(downIdx, 1)
      report.downvotes = Math.max(0, report.downvotes - 1)
    }
  }

  report.score = report.upvotes - report.downvotes
  await report.save()
  return { upvotes: report.upvotes, downvotes: report.downvotes, score: report.score, upvoted: upIdx === -1 }
}

export async function toggleDownvote(reportId: string, userId: string) {
  const report = await Report.findById(reportId)
  if (!report) return null

  const uid = userId.toString()
  const downIdx = report.downvotedBy.findIndex((id) => id.toString() === uid)
  const upIdx = report.upvotedBy.findIndex((id) => id.toString() === uid)

  if (downIdx > -1) {
    report.downvotedBy.splice(downIdx, 1)
    report.downvotes = Math.max(0, report.downvotes - 1)
  } else {
    report.downvotedBy.push(userId as any)
    report.downvotes += 1
    if (upIdx > -1) {
      report.upvotedBy.splice(upIdx, 1)
      report.upvotes = Math.max(0, report.upvotes - 1)
    }
  }

  report.score = report.upvotes - report.downvotes
  await report.save()
  return { upvotes: report.upvotes, downvotes: report.downvotes, score: report.score, downvoted: downIdx === -1 }
}

export async function toggleVerify(reportId: string, userId: string) {
  const report = await Report.findById(reportId)
  if (!report) return null

  const idx = report.verifiedBy.findIndex((id) => id.toString() === userId)
  if (idx > -1) {
    report.verifiedBy.splice(idx, 1)
    report.verificationCount = Math.max(0, report.verificationCount - 1)
  } else {
    report.verifiedBy.push(userId as any)
    report.verificationCount += 1
  }

  if (report.verificationCount >= 5 && report.verificationLevel === 'citizen_reported') {
    report.verificationLevel = 'community_verified'
  }

  await report.save()
  return { verificationCount: report.verificationCount, verificationLevel: report.verificationLevel, verified: idx === -1 }
}

export async function setVerificationLevel(reportId: string, level: VerificationLevel) {
  return Report.findByIdAndUpdate(reportId, { $set: { verificationLevel: level } }, { new: true })
}

export async function addStatusHistoryEntry(reportId: string, status: ReportStatus, updatedBy: string, note?: string, isAdminAction = false) {
  return Report.findByIdAndUpdate(
    reportId,
    {
      $set: { status },
      $push: { statusHistory: { status, updatedBy, note, isAdminAction, timestamp: new Date() } },
    },
    { new: true },
  )
}

export async function addUpdatePhoto(reportId: string, url: string, userId: string, caption?: string) {
  return Report.findByIdAndUpdate(
    reportId,
    { $push: { updatePhotos: { url, uploadedBy: userId, caption, createdAt: new Date() } } },
    { new: true },
  )
}

export async function findReportsByUser(userId: string, page = 1, limit = 20) {
  const skip = (page - 1) * limit
  const [reports, total] = await Promise.all([
    Report.find({ userId }).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Report.countDocuments({ userId }),
  ])
  return { reports, total, page, totalPages: Math.ceil(total / limit) }
}

export async function toggleFollow(reportId: string, userId: string) {
  const existing = await ReportFollow.findOne({ reportId, userId })
  if (existing) {
    await existing.deleteOne()
    await Report.findByIdAndUpdate(reportId, { $inc: { followerCount: -1 }, $pull: { followers: userId } })
    return { following: false }
  }
  await ReportFollow.create({ reportId, userId })
  await Report.findByIdAndUpdate(reportId, { $inc: { followerCount: 1 }, $addToSet: { followers: userId } })
  return { following: true }
}

export async function getFollowedReports(userId: string, page = 1, limit = 20) {
  const skip = (page - 1) * limit
  const follows = await ReportFollow.find({ userId })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .lean()

  const reportIds = follows.map((f) => f.reportId)
  const reports = await Report.find({ _id: { $in: reportIds } })
    .populate('userId', 'name avatar')
    .lean()

  return { reports, total: await ReportFollow.countDocuments({ userId }) }
}

export async function convertToNews(reportId: string, newsId: string) {
  return Report.findByIdAndUpdate(reportId, { $set: { convertedToNews: true, linkedNewsId: newsId } }, { new: true })
}
