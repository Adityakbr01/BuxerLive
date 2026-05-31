export type NewsCategory =
  | 'local' | 'crime' | 'politics' | 'education' | 'sports' | 'health'
  | 'employment' | 'weather' | 'accident' | 'development' | 'religion' | 'entertainment'

export const CATEGORIES: { key: NewsCategory; label: string }[] = [
  { key: 'local', label: 'Local' },
  { key: 'crime', label: 'Crime' },
  { key: 'politics', label: 'Politics' },
  { key: 'education', label: 'Education' },
  { key: 'sports', label: 'Sports' },
  { key: 'health', label: 'Health' },
  { key: 'employment', label: 'Employment' },
  { key: 'weather', label: 'Weather' },
  { key: 'accident', label: 'Accident' },
  { key: 'development', label: 'Development' },
  { key: 'religion', label: 'Religion' },
  { key: 'entertainment', label: 'Entertainment' },
]

export interface FeaturedImage {
  url: string
  publicId: string
  caption?: string
  width?: number
  height?: number
}

export interface NewsLocation {
  district: string
  area?: string
  coordinates?: { lat: number; lng: number }
}

export interface LiveBlogUpdate {
  content: string
  addedAt: string
  addedBy: string
}

export interface NewsItem {
  _id: string
  title: string
  isLiked?: boolean
  isSaved?: boolean
  titleHindi?: string
  slug: string
  summary?: string
  summaryHindi?: string
  content: string
  contentHindi?: string
  featuredImage?: FeaturedImage
  images: { url: string; caption?: string }[]
  video?: { url: string; thumbnail?: string; duration?: number }
  audio?: { url: string; duration: number; language: string }
  category: NewsCategory
  subcategory?: string
  tags: string[]
  location: NewsLocation
  reporter?: string
  reporterName?: string
  submittedBy?: string
  isBreaking: boolean
  isFeatured: boolean
  isPublished: boolean
  isVerified: boolean
  isTrending: boolean
  isSponsored: boolean
  isLiveBlog: boolean
  views: number
  uniqueViews: number
  shares: number
  likes: number
  saves: number
  comments: number
  readTime?: number
  trendScore: number
  coinsOnRead: number
  aiSummary?: string
  aiCategory?: string
  aiTags: string[]
  aiScore?: number
  fakeScore?: number
  publishedAt?: string
  scheduledAt?: string
  expiresAt?: string
  liveBlogUpdates: LiveBlogUpdate[]
  createdAt: string
  updatedAt: string
}

export interface PaginatedResponse<T> {
  items: T[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export interface ViewResult {
  coinsEarned: number
  dailyLimitReached: boolean
  totalReads: number
}

export interface ShareResult {
  coinsEarned: number
}

export interface LikeResult {
  liked: boolean
}

export interface SaveResult {
  saved: boolean
}
