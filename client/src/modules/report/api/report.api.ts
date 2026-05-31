import api from "@/lib/api"
import { useAuthStore } from "@/store/authStore"
import type { CreateReportData, ReportListParams, NearbyParams } from "./types"

type RawReport = Record<string, any>

function normalizeId(value: unknown): string {
  if (!value) return ""
  if (typeof value === "string") return value
  if (typeof value === "object" && "$oid" in value) return String((value as { $oid?: unknown }).$oid || "")
  if (typeof value === "object" && "_id" in value) return normalizeId((value as { _id?: unknown })._id)
  return String(value)
}

function normalizeDate(value: unknown): unknown {
  if (value && typeof value === "object" && "$date" in value) {
    return (value as { $date?: unknown }).$date
  }

  return value
}

function currentUserId() {
  return normalizeId(useAuthStore.getState().user?._id)
}

function fallbackUserName(userId: string) {
  return userId ? `User ${userId.slice(-6)}` : "Citizen"
}

function normalizeUserLevel(level: unknown): number {
  if (typeof level === "number") return level
  if (typeof level !== "string") return 1

  const levelMap: Record<string, number> = {
    citizen: 1,
    contributor: 2,
    reporter: 3,
    community_leader: 4,
    trusted_verifier: 5,
  }

  return levelMap[level] || 1
}

function normalizeReputation(author: RawReport) {
  const reputation = author.reportReputation
  if (!reputation || typeof reputation !== "object") return reputation

  return {
    ...reputation,
    level: normalizeUserLevel(reputation.level),
    xp: reputation.xp ?? reputation.experiencePoints,
  }
}

function normalizeAuthor(report: RawReport) {
  const author = report.author ?? report.userId
  const authorId = normalizeId(author)

  if (author && typeof author === "object") {
    return {
      ...author,
      _id: authorId,
      name: author.name || author.username || fallbackUserName(authorId),
      reportReputation: normalizeReputation(author),
    }
  }

  if (authorId) {
    return { _id: authorId, name: fallbackUserName(authorId) }
  }

  return report.author
}

function normalizeReport(report: unknown): any {
  if (!report || typeof report !== "object") return report

  const item = report as RawReport
  const upvotedBy = normalizeStringIds(item.upvotedBy)
  const downvotedBy = normalizeStringIds(item.downvotedBy)
  const verifiedBy = normalizeStringIds(item.verifiedBy)
  const followers = normalizeStringIds(item.followers)
  const userId = currentUserId()

  return {
    ...item,
    _id: normalizeId(item._id),
    userId: item.userId,
    author: normalizeAuthor(item),
    photos: item.photos ?? item.images ?? [],
    upvotes: item.upvotes ?? item.upvoteCount ?? 0,
    downvotes: item.downvotes ?? item.downvoteCount ?? 0,
    upvotedBy,
    downvotedBy,
    verifiedBy,
    followers,
    upvoteCount: item.upvoteCount ?? item.upvotes ?? 0,
    downvoteCount: item.downvoteCount ?? item.downvotes ?? 0,
    isUpvoted: item.isUpvoted ?? item.upvoted ?? (!!userId && upvotedBy.includes(userId)),
    isDownvoted: item.isDownvoted ?? item.downvoted ?? (!!userId && downvotedBy.includes(userId)),
    isVerified: item.isVerified ?? item.verified ?? (!!userId && verifiedBy.includes(userId)),
    isFollowing: item.isFollowing ?? item.following ?? (!!userId && followers.includes(userId)),
    commentCount: item.commentCount ?? 0,
    createdAt: normalizeDate(item.createdAt),
    updatedAt: normalizeDate(item.updatedAt),
  }
}

function normalizeReports(reports: unknown): any[] {
  return Array.isArray(reports) ? reports.map(normalizeReport) : []
}

function normalizeStringIds(values: unknown): string[] {
  return Array.isArray(values) ? values.map(normalizeId).filter(Boolean) : []
}

function normalizeThreadComment(comment: unknown): any {
  if (!comment || typeof comment !== "object") return comment

  const item = comment as RawReport
  const likedBy = normalizeStringIds(item.likedBy)
  const userId = currentUserId()

  return {
    ...item,
    _id: normalizeId(item._id),
    reportId: normalizeId(item.reportId),
    parentId: item.parentId ? normalizeId(item.parentId) : undefined,
    author: normalizeAuthor(item),
    images: item.images ?? [],
    likeCount: item.likeCount ?? item.likes ?? 0,
    likedBy,
    isLiked: item.isLiked ?? item.liked ?? (!!userId && likedBy.includes(userId)),
    isEdited: item.isEdited ?? false,
    depth: item.depth ?? 0,
    createdAt: normalizeDate(item.createdAt),
    updatedAt: normalizeDate(item.updatedAt),
  }
}

function normalizeThreadComments(comments: unknown): any[] {
  return Array.isArray(comments) ? comments.map(normalizeThreadComment) : []
}

export const reportApi = {
  create: async (data: CreateReportData) => {
    const res = await api.post("/reports", data)
    return normalizeReport(res.data.data)
  },

  list: async (params?: ReportListParams) => {
    const res = await api.get("/reports", { params })
    return { data: normalizeReports(res.data.data), meta: res.data.meta }
  },

  trending: async () => {
    const res = await api.get("/reports/trending")
    return normalizeReports(res.data.data)
  },

  nearby: async (params: NearbyParams) => {
    const res = await api.get("/reports/nearby", { params })
    return normalizeReports(res.data.data)
  },

  byDistrict: async (district: string, params?: { page?: number; limit?: number }) => {
    const res = await api.get(`/reports/district/${district}`, { params })
    return { data: normalizeReports(res.data.data), meta: res.data.meta }
  },

  getById: async (id: string) => {
    const res = await api.get(`/reports/${id}`)
    return normalizeReport(res.data.data)
  },

  update: async (id: string, data: Partial<CreateReportData>) => {
    const res = await api.put(`/reports/${id}`, data)
    return normalizeReport(res.data.data)
  },

  delete: async (id: string) => {
    await api.delete(`/reports/${id}`)
  },

  upvote: async (id: string) => {
    const res = await api.post(`/reports/${id}/upvote`)
    return res.data.data
  },

  downvote: async (id: string) => {
    const res = await api.post(`/reports/${id}/downvote`)
    return res.data.data
  },

  verify: async (id: string) => {
    const res = await api.post(`/reports/${id}/verify`)
    return res.data.data
  },

  updateStatus: async (id: string, status: string, note?: string) => {
    const res = await api.put(`/reports/${id}/status`, { status, note })
    return normalizeReport(res.data.data)
  },

  getTimeline: async (id: string) => {
    const res = await api.get(`/reports/${id}/timeline`)
    return res.data.data
  },

  addUpdatePhoto: async (id: string, url: string, caption?: string) => {
    const res = await api.post(`/reports/${id}/updates`, { url, caption })
    return res.data.data
  },

  myReports: async (params?: { page?: number; limit?: number }) => {
    const res = await api.get("/reports/my-reports", { params })
    return { data: normalizeReports(res.data.data), meta: res.data.meta }
  },

  follow: async (id: string) => {
    const res = await api.post(`/reports/${id}/follow`)
    return res.data.data
  },

  following: async (params?: { page?: number; limit?: number }) => {
    const res = await api.get("/reports/following", { params })
    return normalizeReports(res.data.data)
  },

  getThread: async (reportId: string, params?: { page?: number; limit?: number }) => {
    const res = await api.get(`/reports/${reportId}/thread`, { params })
    return { data: normalizeThreadComments(res.data.data), meta: res.data.meta }
  },

  addComment: async (reportId: string, text: string, textHi?: string, parentId?: string) => {
    const res = await api.post(`/reports/${reportId}/thread`, { text, textHi, parentId })
    return normalizeThreadComment(res.data.data)
  },

  editComment: async (commentId: string, text: string, textHi?: string) => {
    const res = await api.put(`/reports/thread/${commentId}`, { text, textHi })
    return res.data.data
  },

  deleteComment: async (commentId: string) => {
    await api.delete(`/reports/thread/${commentId}`)
  },

  likeComment: async (commentId: string) => {
    const res = await api.post(`/reports/thread/${commentId}/like`)
    return res.data.data
  },

}
