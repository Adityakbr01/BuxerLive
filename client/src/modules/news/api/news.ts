import { useQuery, useMutation, useQueryClient, infiniteQueryOptions } from '@tanstack/react-query'
import api from '@/lib/api'
import type { NewsItem, PaginatedResponse, ViewResult, ShareResult, LikeResult, SaveResult, NewsCategory } from '../utils/types'

const BASE = '/news'

export function useNewsFeedQuery() {
  return useQuery({
    queryKey: ['news', 'feed'],
    queryFn: async ({ pageParam = 1 }) => {
      const { data } = await api.get(`${BASE}?page=${pageParam}&limit=10`)
      const res = data.data
      return {
        items: res.data || [],
        total: res.meta?.total || 0,
        page: res.meta?.page || 1,
        limit: res.meta?.limit || 10,
        totalPages: res.meta?.totalPages || 1,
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
      const res = data.data
      return {
        items: res.data || [],
        total: res.meta?.total || 0,
        page: res.meta?.page || 1,
        limit: res.meta?.limit || 20,
        totalPages: res.meta?.totalPages || 1,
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
    onSuccess: (_result, newsId) => {
      queryClient.invalidateQueries({ queryKey: ['news', 'slug', newsId] })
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
    onSuccess: (_result, newsId) => {
      queryClient.invalidateQueries({ queryKey: ['news', 'slug', newsId] })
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
    onSuccess: (_result, newsId) => {
      queryClient.invalidateQueries({ queryKey: ['news', 'slug', newsId] })
    },
  })
}

export function useShareNewsMutation() {
  return useMutation({
    mutationFn: async (newsId: string) => {
      const { data } = await api.post(`${BASE}/${newsId}/share`)
      return (data.data ?? data) as ShareResult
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

