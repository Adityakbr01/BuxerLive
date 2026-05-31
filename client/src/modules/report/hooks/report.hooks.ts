import { useQuery, useMutation, useQueryClient, useInfiniteQuery } from "@tanstack/react-query"
import { Alert } from "react-native"
import { useAuthStore } from "@/store/authStore"
import { reportApi } from "../api/report.api"
import type { CreateReportData, ReportListParams, NearbyParams } from "../api/types"

type QuerySnapshot = { report?: unknown; reports?: [unknown, unknown][]; thread?: unknown }

function patchReportItem(item: any, reportId: string, patcher: (report: any) => any) {
  if (!item || item._id !== reportId) return item
  return patcher(item)
}

function patchReportCollections(qc: ReturnType<typeof useQueryClient>, reportId: string, patcher: (report: any) => any) {
  qc.setQueriesData({ queryKey: ["reports"] }, (old: any) => {
    if (!old?.pages) return old

    return {
      ...old,
      pages: old.pages.map((page: any) => ({
        ...page,
        data: Array.isArray(page.data)
          ? page.data.map((item: any) => patchReportItem(item, reportId, patcher))
          : page.data,
      })),
    }
  })
}

function patchReportEverywhere(qc: ReturnType<typeof useQueryClient>, reportId: string, patcher: (report: any) => any) {
  qc.setQueryData(["report", reportId], (old: any) => (old ? patchReportItem(old, reportId, patcher) : old))
  patchReportCollections(qc, reportId, patcher)
}

function optimisticVote(report: any, direction: "up" | "down") {
  const upvoteCount = report.upvoteCount ?? report.upvotes ?? 0
  const downvoteCount = report.downvoteCount ?? report.downvotes ?? 0
  const isUpvoted = !!report.isUpvoted
  const isDownvoted = !!report.isDownvoted

  if (direction === "up") {
    const nextUpvoted = !isUpvoted
    return {
      ...report,
      isUpvoted: nextUpvoted,
      isDownvoted: false,
      upvoteCount: Math.max(0, upvoteCount + (nextUpvoted ? 1 : -1)),
      downvoteCount: Math.max(0, downvoteCount - (isDownvoted ? 1 : 0)),
      upvotes: Math.max(0, upvoteCount + (nextUpvoted ? 1 : -1)),
      downvotes: Math.max(0, downvoteCount - (isDownvoted ? 1 : 0)),
    }
  }

  const nextDownvoted = !isDownvoted
  return {
    ...report,
    isDownvoted: nextDownvoted,
    isUpvoted: false,
    downvoteCount: Math.max(0, downvoteCount + (nextDownvoted ? 1 : -1)),
    upvoteCount: Math.max(0, upvoteCount - (isUpvoted ? 1 : 0)),
    downvotes: Math.max(0, downvoteCount + (nextDownvoted ? 1 : -1)),
    upvotes: Math.max(0, upvoteCount - (isUpvoted ? 1 : 0)),
  }
}

function applyServerVote(report: any, result: any, direction: "up" | "down") {
  if (!result) return report

  const upvotes = result.upvotes ?? result.upvoteCount ?? report.upvoteCount ?? report.upvotes ?? 0
  const downvotes = result.downvotes ?? result.downvoteCount ?? report.downvoteCount ?? report.downvotes ?? 0

  return {
    ...report,
    score: result.score ?? report.score,
    upvotes,
    downvotes,
    upvoteCount: upvotes,
    downvoteCount: downvotes,
    isUpvoted: direction === "up" ? !!result.upvoted : false,
    isDownvoted: direction === "down" ? !!result.downvoted : false,
  }
}

function optimisticStatus(report: any, status: string) {
  return report ? { ...report, status } : report
}

function currentAuthor() {
  const user = useAuthStore.getState().user
  return user
    ? { _id: user._id, name: user.name || user.username || "You", avatar: user.avatar, reportReputation: { level: user.level || 1 } }
    : { _id: "local-user", name: "You" }
}

function updateThreadCommentList(comments: any[], commentId: string, patcher: (comment: any) => any): any[] {
  return comments.map((comment) => comment._id === commentId ? patcher(comment) : comment)
}

function patchThreadComment(qc: ReturnType<typeof useQueryClient>, reportId: string, commentId: string, patcher: (comment: any) => any) {
  qc.setQueryData(["report", "thread", reportId], (old: any) => {
    if (!old?.pages) return old
    return {
      ...old,
      pages: old.pages.map((page: any) => ({
        ...page,
        data: Array.isArray(page.data) ? updateThreadCommentList(page.data, commentId, patcher) : page.data,
      })),
    }
  })
}

function insertOptimisticComment(qc: ReturnType<typeof useQueryClient>, reportId: string, comment: any) {
  qc.setQueryData(["report", "thread", reportId], (old: any) => {
    if (!old?.pages?.length) {
      return { pages: [{ data: [comment], meta: { total: 1, page: 1, totalPages: 1 } }], pageParams: [1] }
    }

    return {
      ...old,
      pages: old.pages.map((page: any, index: number) => index === 0
        ? {
            ...page,
            data: [comment, ...(Array.isArray(page.data) ? page.data : [])],
            meta: page.meta ? { ...page.meta, total: (page.meta.total ?? 0) + 1 } : page.meta,
          }
        : page),
    }
  })
}

function replaceOptimisticComment(qc: ReturnType<typeof useQueryClient>, reportId: string, tempId: string, saved: any) {
  qc.setQueryData(["report", "thread", reportId], (old: any) => {
    if (!old?.pages) return old
    return {
      ...old,
      pages: old.pages.map((page: any) => ({
        ...page,
        data: Array.isArray(page.data)
          ? page.data.map((comment: any) => comment._id === tempId ? saved : comment)
          : page.data,
      })),
    }
  })
}

function removeOptimisticComment(qc: ReturnType<typeof useQueryClient>, reportId: string, tempId: string) {
  qc.setQueryData(["report", "thread", reportId], (old: any) => {
    if (!old?.pages) return old
    return {
      ...old,
      pages: old.pages.map((page: any) => ({
        ...page,
        data: Array.isArray(page.data) ? page.data.filter((comment: any) => comment._id !== tempId) : page.data,
        meta: page.meta ? { ...page.meta, total: Math.max(0, (page.meta.total ?? 0) - 1) } : page.meta,
      })),
    }
  })
}

export function useReports(params?: ReportListParams) {
  return useInfiniteQuery({
    queryKey: ["reports", params],
    queryFn: ({ pageParam = 1 }) => reportApi.list({ ...params, page: pageParam }),
    getNextPageParam: (lastPage) => {
      if (!lastPage.meta) return undefined
      const { page, totalPages } = lastPage.meta
      return page < totalPages ? page + 1 : undefined
    },
    initialPageParam: 1,
  })
}

export function useTrendingReports() {
  return useQuery({
    queryKey: ["reports", "trending"],
    queryFn: reportApi.trending,
  })
}

export function useNearbyReports(params: NearbyParams) {
  return useQuery({
    queryKey: ["reports", "nearby", params],
    queryFn: () => reportApi.nearby(params),
    enabled: !!(params.lat && params.lng),
  })
}

export function useReportsByDistrict(district: string, params?: { page?: number; limit?: number }) {
  return useQuery({
    queryKey: ["reports", "district", district, params],
    queryFn: () => reportApi.byDistrict(district, params),
    enabled: !!district,
  })
}

export function useReportDetail(id: string) {
  return useQuery({
    queryKey: ["report", id],
    queryFn: () => reportApi.getById(id),
    enabled: !!id,
  })
}

export function useCreateReport(onSuccess?: () => void) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: CreateReportData) => reportApi.create(data),
    onSuccess: () => { Alert.alert("Success", "Report submitted!"); onSuccess?.(); qc.invalidateQueries({ queryKey: ["reports"] }) },
    onError: (err: any) => Alert.alert("Error", err.response?.data?.message || err.message),
  })
}

export function useUpdateReport(onSuccess?: () => void) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CreateReportData> }) => reportApi.update(id, data),
    onSuccess: (_, v) => { onSuccess?.(); qc.invalidateQueries({ queryKey: ["report", v.id] }); qc.invalidateQueries({ queryKey: ["reports"] }) },
    onError: (err: any) => Alert.alert("Error", err.response?.data?.message || err.message),
  })
}

export function useDeleteReport(onSuccess?: () => void) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => reportApi.delete(id),
    onSuccess: () => { onSuccess?.(); qc.invalidateQueries({ queryKey: ["reports"] }) },
    onError: (err: any) => Alert.alert("Error", err.response?.data?.message || err.message),
  })
}

export function useUpvoteReport() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => reportApi.upvote(id),
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: ["report", id] })
      await qc.cancelQueries({ queryKey: ["reports"] })
      const snapshot: QuerySnapshot = {
        report: qc.getQueryData(["report", id]),
        reports: qc.getQueriesData({ queryKey: ["reports"] }),
      }
      patchReportEverywhere(qc, id, (report) => optimisticVote(report, "up"))
      return snapshot
    },
    onError: (_err, id, snapshot) => {
      if (snapshot?.report) qc.setQueryData(["report", id], snapshot.report)
      snapshot?.reports?.forEach(([key, value]) => qc.setQueryData(key as any, value))
    },
    onSuccess: (result, id) => {
      patchReportEverywhere(qc, id, (report) => applyServerVote(report, result, "up"))
    },
    onSettled: (_, __, id) => { qc.invalidateQueries({ queryKey: ["report", id] }); qc.invalidateQueries({ queryKey: ["reports"] }) },
  })
}

export function useDownvoteReport() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => reportApi.downvote(id),
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: ["report", id] })
      await qc.cancelQueries({ queryKey: ["reports"] })
      const snapshot: QuerySnapshot = {
        report: qc.getQueryData(["report", id]),
        reports: qc.getQueriesData({ queryKey: ["reports"] }),
      }
      patchReportEverywhere(qc, id, (report) => optimisticVote(report, "down"))
      return snapshot
    },
    onError: (_err, id, snapshot) => {
      if (snapshot?.report) qc.setQueryData(["report", id], snapshot.report)
      snapshot?.reports?.forEach(([key, value]) => qc.setQueryData(key as any, value))
    },
    onSuccess: (result, id) => {
      patchReportEverywhere(qc, id, (report) => applyServerVote(report, result, "down"))
    },
    onSettled: (_, __, id) => { qc.invalidateQueries({ queryKey: ["report", id] }); qc.invalidateQueries({ queryKey: ["reports"] }) },
  })
}

export function useVerifyReport() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => reportApi.verify(id),
    onSuccess: (_, id) => { qc.invalidateQueries({ queryKey: ["report", id] }) },
  })
}

export function useUpdateStatus(onSuccess?: () => void) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status, note }: { id: string; status: string; note?: string }) => reportApi.updateStatus(id, status, note),
    onMutate: async ({ id, status }) => {
      await qc.cancelQueries({ queryKey: ["report", id] })
      await qc.cancelQueries({ queryKey: ["reports"] })
      const snapshot: QuerySnapshot = {
        report: qc.getQueryData(["report", id]),
        reports: qc.getQueriesData({ queryKey: ["reports"] }),
      }
      patchReportEverywhere(qc, id, (report) => optimisticStatus(report, status))
      return snapshot
    },
    onSuccess: (updatedReport, v) => {
      if (updatedReport?._id) {
        patchReportEverywhere(qc, v.id, (report) => ({
          ...report,
          status: updatedReport.status ?? v.status,
          statusHistory: updatedReport.statusHistory ?? report.statusHistory,
          updatedAt: updatedReport.updatedAt ?? report.updatedAt,
        }))
      }
      Alert.alert("Updated", `Status: ${v.status.replace(/_/g, " ")}`)
      onSuccess?.()
    },
    onError: (err: any, v, snapshot) => {
      if (snapshot?.report) qc.setQueryData(["report", v.id], snapshot.report)
      snapshot?.reports?.forEach(([key, value]) => qc.setQueryData(key as any, value))
      Alert.alert("Error", err.response?.data?.message || err.message)
    },
    onSettled: (_data, _err, v) => {
      qc.invalidateQueries({ queryKey: ["report", v.id] })
      qc.invalidateQueries({ queryKey: ["reports"] })
      qc.invalidateQueries({ queryKey: ["report", "timeline", v.id] })
    },
  })
}

export function useTimeline(id: string) {
  return useQuery({ queryKey: ["report", "timeline", id], queryFn: () => reportApi.getTimeline(id), enabled: !!id })
}

export function useMyReports() {
  return useQuery({ queryKey: ["my-reports"], queryFn: () => reportApi.myReports() })
}

export function useFollowReport() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => reportApi.follow(id),
    onSuccess: (_, id) => { qc.invalidateQueries({ queryKey: ["report", id] }) },
  })
}

export function useFollowingReports() {
  return useQuery({ queryKey: ["reports", "following"], queryFn: () => reportApi.following() })
}

export function useReportThread(reportId: string) {
  return useInfiniteQuery({
    queryKey: ["report", "thread", reportId],
    queryFn: ({ pageParam = 1 }) => reportApi.getThread(reportId, { page: pageParam, limit: 20 }),
    getNextPageParam: (lastPage) => {
      if (!lastPage.meta) return undefined
      const { page, totalPages } = lastPage.meta
      return page < totalPages ? page + 1 : undefined
    },
    initialPageParam: 1,
    enabled: !!reportId,
  })
}

export function useAddComment(reportId: string, onSuccess?: () => void) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ text, textHi, parentId }: { text: string; textHi?: string; parentId?: string }) => reportApi.addComment(reportId, text, textHi, parentId),
    onMutate: async ({ text, textHi, parentId }) => {
      await qc.cancelQueries({ queryKey: ["report", "thread", reportId] })
      await qc.cancelQueries({ queryKey: ["report", reportId] })
      const tempId = `temp-${Date.now()}`
      const previousThread = qc.getQueryData(["report", "thread", reportId])
      const previousReport = qc.getQueryData(["report", reportId])
      const existingComments = ((previousThread as any)?.pages || []).flatMap((page: any) => page.data || [])
      const parent = parentId ? existingComments.find((comment: any) => comment._id === parentId) : null
      const optimisticComment = {
        _id: tempId,
        reportId,
        parentId,
        author: currentAuthor(),
        text,
        textHi,
        images: [],
        likeCount: 0,
        likedBy: [],
        isLiked: false,
        isEdited: false,
        depth: parent ? Math.min((parent.depth || 0) + 1, 2) : 0,
        replies: [],
        createdAt: new Date().toISOString(),
        isOptimistic: true,
      }
      insertOptimisticComment(qc, reportId, optimisticComment)
      qc.setQueryData(["report", reportId], (old: any) => old ? { ...old, commentCount: (old.commentCount || 0) + 1 } : old)
      return { tempId, previousThread, previousReport }
    },
    onSuccess: (savedComment, _variables, context) => {
      const author = currentAuthor()
      const comment = savedComment?.author?.name?.startsWith?.("User ")
        ? { ...savedComment, author }
        : savedComment
      if (context?.tempId) replaceOptimisticComment(qc, reportId, context.tempId, comment)
      onSuccess?.()
    },
    onError: (err: any, _variables, context) => {
      if (context?.previousThread) qc.setQueryData(["report", "thread", reportId], context.previousThread)
      if (context?.previousReport) qc.setQueryData(["report", reportId], context.previousReport)
      if (context?.tempId) removeOptimisticComment(qc, reportId, context.tempId)
      Alert.alert("Error", err.response?.data?.message || err.message)
    },
    onSettled: () => { qc.invalidateQueries({ queryKey: ["report", "thread", reportId] }); qc.invalidateQueries({ queryKey: ["report", reportId] }) },
  })
}

export function useEditComment(reportId: string, onSuccess?: () => void) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ commentId, text, textHi }: { commentId: string; text: string; textHi?: string }) => reportApi.editComment(commentId, text, textHi),
    onSuccess: () => { onSuccess?.(); qc.invalidateQueries({ queryKey: ["report", "thread", reportId] }) },
    onError: (err: any) => Alert.alert("Error", err.response?.data?.message || err.message),
  })
}

export function useDeleteComment(reportId: string, onSuccess?: () => void) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (commentId: string) => reportApi.deleteComment(commentId),
    onSuccess: () => { onSuccess?.(); qc.invalidateQueries({ queryKey: ["report", "thread", reportId] }) },
    onError: (err: any) => Alert.alert("Error", err.response?.data?.message || err.message),
  })
}

export function useLikeComment(reportId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (commentId: string) => reportApi.likeComment(commentId),
    onMutate: async (commentId) => {
      await qc.cancelQueries({ queryKey: ["report", "thread", reportId] })
      const previousThread = qc.getQueryData(["report", "thread", reportId])
      patchThreadComment(qc, reportId, commentId, (comment) => {
        const isLiked = !comment.isLiked
        return {
          ...comment,
          isLiked,
          likeCount: Math.max(0, (comment.likeCount || 0) + (isLiked ? 1 : -1)),
        }
      })
      return { previousThread }
    },
    onError: (_err, _commentId, context) => {
      if (context?.previousThread) qc.setQueryData(["report", "thread", reportId], context.previousThread)
    },
    onSettled: () => { qc.invalidateQueries({ queryKey: ["report", "thread", reportId] }) },
  })
}
