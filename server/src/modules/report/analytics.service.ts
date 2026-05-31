import Report from './report.model'
import User from '@/modules/user/user.model'

export async function getSummary() {
  const [total, open, resolved, underReview, inProgress, closed, rejected] = await Promise.all([
    Report.countDocuments(),
    Report.countDocuments({ status: 'open' }),
    Report.countDocuments({ status: 'resolved' }),
    Report.countDocuments({ status: 'under_review' }),
    Report.countDocuments({ status: 'in_progress' }),
    Report.countDocuments({ status: 'closed' }),
    Report.countDocuments({ status: 'rejected' }),
  ])

  return { total, open, resolved, underReview, inProgress, closed, rejected }
}

export async function getByCategory() {
  return Report.aggregate([
    { $group: { _id: '$category', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
  ])
}

export async function getByDistrict() {
  return Report.aggregate([
    { $group: { _id: '$location.district', count: { $sum: 1 }, resolved: { $sum: { $cond: [{ $eq: ['$status', 'resolved'] }, 1, 0] } } } },
    { $sort: { count: -1 } },
  ])
}

export async function getActiveUsers(limit = 20) {
  return User.find()
    .sort({ 'reportReputation.experiencePoints': -1 })
    .select('name avatar reportReputation')
    .limit(limit)
    .lean()
}

export async function getTrendingIssues(limit = 10) {
  return Report.find({ status: { $in: ['open', 'in_progress'] } })
    .sort({ score: -1, followerCount: -1, commentCount: -1 })
    .limit(limit)
    .populate('userId', 'name')
    .select('title titleHi category subCategory status upvotes downvotes score followerCount commentCount location.district')
    .lean()
}

export async function getTimelineStats(days = 30) {
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000)
  return Report.aggregate([
    { $match: { createdAt: { $gte: since } } },
    { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
  ])
}

export async function getResolutionRate() {
  const total = await Report.countDocuments()
  const resolved = await Report.countDocuments({ status: 'resolved' })
  return { total, resolved, rate: total > 0 ? Math.round((resolved / total) * 100) : 0 }
}
