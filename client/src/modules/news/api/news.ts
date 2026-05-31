import { useQuery, useMutation, useQueryClient, type QueryKey } from '@tanstack/react-query'
import api from '@/lib/api'
import type { NewsItem, PaginatedResponse, ViewResult, ShareResult, LikeResult, SaveResult, NewsCategory } from '../utils/types'

const BASE = '/news'

function updateMatchingCache(
  queryClient: ReturnType<typeof useQueryClient>,
  newsId: string,
  updater: (item: NewsItem) => NewsItem,
) {
  queryClient.setQueriesData({ queryKey: ['news'] }, (old: unknown) => {
    if (!old) return old
    if (Array.isArray(old)) {
      return old.map((item: unknown) => {
        const n = item as NewsItem
        return n._id === newsId ? updater(n) : n
      })
    }
    const item = old as NewsItem
    if (item._id === newsId) return updater(item)
    const paginated = old as PaginatedResponse<NewsItem>
    if (paginated.items) {
      return {
        ...paginated,
        items: paginated.items.map((i) =>
          i._id === newsId ? updater(i) : i,
        ),
      }
    }
    return old
  })
}

export function useNewsFeedQuery() {
  return useQuery({
    queryKey: ['news', 'feed'],
    queryFn: async ({ pageParam = 1 }) => {
      const { data } = await api.get(`${BASE}?page=${pageParam}&limit=10`)
      return {
        items: data.data || [],
        total: data.meta?.total || 0,
        page: data.meta?.page || 1,
        limit: data.meta?.limit || 10,
        totalPages: data.meta?.totalPages || 1,
      } as PaginatedResponse<NewsItem>
    },
  })
}

export function useBreakingNewsQuery() {
  return useQuery({
    queryKey: ['news', 'breaking'],
    queryFn: async () => {
      const { data } = await api.get(`${BASE}/breaking`)
      return (data.data ?? data) as NewsItem[]
    },
    staleTime: 60_000,
  })
}

export function useTrendingNewsQuery() {
  return useQuery({
    queryKey: ['news', 'trending'],
    queryFn: async () => {
      const { data } = await api.get(`${BASE}/trending`)
      return (data.data ?? data) as NewsItem[]
    },
    staleTime: 120_000,
  })
}

export function useNewsByCategoryQuery(category: NewsCategory | null) {
  return useQuery({
    queryKey: ['news', 'category', category],
    queryFn: async () => {
      const { data } = await api.get(`${BASE}/category/${category}`)
      return {
        items: data.data || [],
        total: data.meta?.total || 0,
        page: data.meta?.page || 1,
        limit: data.meta?.limit || 20,
        totalPages: data.meta?.totalPages || 1,
      } as PaginatedResponse<NewsItem>
    },
    enabled: !!category,
  })
}

export function useNewsBySlugQuery(slug: string) {
  return useQuery({
    queryKey: ['news', 'slug', slug],
    queryFn: async () => {
      const { data } = await api.get(`${BASE}/slug/${slug}`)
      return (data.data ?? data) as NewsItem
    },
    enabled: !!slug,
  })
}

export function useRelatedNewsQuery(id: string) {
  return useQuery({
    queryKey: ['news', 'related', id],
    queryFn: async () => {
      const { data } = await api.get(`${BASE}/${id}/related`)
      return (data.data ?? data) as NewsItem[]
    },
    enabled: !!id,
  })
}

export function useViewNewsMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (newsId: string) => {
      const { data } = await api.post(`${BASE}/${newsId}/view`)
      return (data.data ?? data) as ViewResult
    },
    onMutate: async (newsId) => {
      await queryClient.cancelQueries({ queryKey: ['news'] })
      const previous = queryClient.getQueriesData<unknown>({ queryKey: ['news'] })

      updateMatchingCache(queryClient, newsId, (item) => ({
        ...item,
        views: item.views + 1,
      }))

      return { previous }
    },
    onError: (_err, _newsId, context) => {
      if (context?.previous) {
        for (const [key, data] of context.previous) {
          queryClient.setQueryData(key, data)
        }
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['news'] })
    },
  })
}

export function useLikeNewsMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (newsId: string) => {
      const { data } = await api.post(`${BASE}/${newsId}/like`)
      return (data.data ?? data) as LikeResult
    },
    onMutate: async (newsId) => {
      await queryClient.cancelQueries({ queryKey: ['news'] })
      const previous = queryClient.getQueriesData<unknown>({ queryKey: ['news'] })

      updateMatchingCache(queryClient, newsId, (item) => {
        const newLiked = !item.isLiked
        return {
          ...item,
          isLiked: newLiked,
          likes: item.likes + (newLiked ? 1 : -1),
        }
      })

      return { previous }
    },
    onError: (_err, _newsId, context) => {
      if (context?.previous) {
        for (const [key, data] of context.previous) {
          queryClient.setQueryData(key, data)
        }
      }
    },
  })
}

export function useSaveNewsMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (newsId: string) => {
      const { data } = await api.post(`${BASE}/${newsId}/save`)
      return (data.data ?? data) as SaveResult
    },
    onMutate: async (newsId) => {
      await queryClient.cancelQueries({ queryKey: ['news'] })
      const previous = queryClient.getQueriesData<unknown>({ queryKey: ['news'] })

      updateMatchingCache(queryClient, newsId, (item) => {
        const newSaved = !item.isSaved
        return {
          ...item,
          isSaved: newSaved,
          saves: item.saves + (newSaved ? 1 : -1),
        }
      })

      return { previous }
    },
    onError: (_err, _newsId, context) => {
      if (context?.previous) {
        for (const [key, data] of context.previous) {
          queryClient.setQueryData(key, data)
        }
      }
    },
  })
}

export function useShareNewsMutation() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (newsId: string) => {
      const { data } = await api.post(`${BASE}/${newsId}/share`)
      return (data.data ?? data) as ShareResult
    },
    onMutate: async (newsId) => {
      await queryClient.cancelQueries({ queryKey: ['news'] })
      const previous = queryClient.getQueriesData<unknown>({ queryKey: ['news'] })

      updateMatchingCache(queryClient, newsId, (item) => ({
        ...item,
        shares: item.shares + 1,
      }))

      return { previous }
    },
    onError: (_err, _newsId, context) => {
      if (context?.previous) {
        for (const [key, data] of context.previous) {
          queryClient.setQueryData(key, data)
        }
      }
    },
  })
}

export function useFeaturedNewsQuery() {
  return useQuery({
    queryKey: ['news', 'featured'],
    queryFn: async () => {
      const { data } = await api.get(`${BASE}/featured`)
      return (data.data ?? data) as NewsItem[]
    },
    staleTime: 60_000,
  })
}
