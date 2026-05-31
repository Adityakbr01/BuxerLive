import mongoose, { type Document, type Model, Schema } from 'mongoose'

export interface INews extends Document {
  title: string; titleHindi?: string; slug: string
  summary?: string; summaryHindi?: string; content: string; contentHindi?: string
  featuredImage?: { url: string; publicId: string; caption?: string; width?: number; height?: number }
  images: { url: string; caption?: string }[]; video?: { url: string; thumbnail?: string; duration?: number }
  audio?: { url: string; duration: number; language: string }
  category: string; subcategory?: string; tags: string[]
  location: { district: string; area?: string; coordinates?: { lat: number; lng: number } }
  reporter?: mongoose.Types.ObjectId; reporterName?: string; submittedBy?: mongoose.Types.ObjectId
  isBreaking: boolean; isFeatured: boolean; isPublished: boolean; isVerified: boolean; isTrending: boolean; isSponsored: boolean; isLiveBlog: boolean
  views: number; uniqueViews: number; shares: number; likes: number; saves: number; comments: number
  likedBy: mongoose.Types.ObjectId[]; readTime?: number; trendScore: number; coinsOnRead: number
  metaTitle?: string; metaDescription?: string
  aiSummary?: string; aiCategory?: string; aiTags: string[]; aiScore?: number; fakeScore?: number
  publishedAt?: Date; scheduledAt?: Date; expiresAt?: Date
  liveBlogUpdates: { content: string; addedAt: Date; addedBy: mongoose.Types.ObjectId }[]
}

const NewsSchema = new Schema<INews>(
  {
    title: { type: String, required: true, maxlength: 200 }, titleHindi: String, slug: { type: String, unique: true },
    summary: { type: String, maxlength: 500 }, summaryHindi: String, content: { type: String, required: true }, contentHindi: String,
    featuredImage: { url: String, publicId: String, caption: String, width: Number, height: Number },
    images: [{ url: String, caption: String }], video: { url: String, thumbnail: String, duration: Number },
    audio: { url: String, duration: Number, language: String },
    category: { type: String, enum: ['local', 'crime', 'politics', 'education', 'sports', 'health', 'employment', 'weather', 'accident', 'development', 'religion', 'entertainment'], required: true },
    subcategory: String, tags: [String],
    location: { district: { type: String, default: 'Buxar' }, area: String, coordinates: { lat: Number, lng: Number } },
    reporter: { type: Schema.Types.ObjectId, ref: 'Reporter' }, reporterName: String, submittedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    isBreaking: { type: Boolean, default: false }, isFeatured: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: false }, isVerified: { type: Boolean, default: false },
    isTrending: { type: Boolean, default: false }, isSponsored: { type: Boolean, default: false }, isLiveBlog: { type: Boolean, default: false },
    views: { type: Number, default: 0 }, uniqueViews: { type: Number, default: 0 },
    shares: { type: Number, default: 0 }, likes: { type: Number, default: 0 },
    saves: { type: Number, default: 0 }, comments: { type: Number, default: 0 },
    likedBy: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    readTime: Number, trendScore: { type: Number, default: 0 }, coinsOnRead: { type: Number, default: 2 },
    metaTitle: String, metaDescription: String,
    aiSummary: String, aiCategory: String, aiTags: [String], aiScore: Number, fakeScore: { type: Number, min: 0, max: 100 },
    publishedAt: Date, scheduledAt: Date, expiresAt: Date,
    liveBlogUpdates: [{ content: String, addedAt: { type: Date, default: Date.now }, addedBy: { type: Schema.Types.ObjectId, ref: 'User' } }],
  },
  { timestamps: true },
)

NewsSchema.index({ category: 1, publishedAt: -1 }); NewsSchema.index({ 'location.district': 1 })
NewsSchema.index({ isBreaking: 1 }); NewsSchema.index({ isTrending: 1, trendScore: -1 })
NewsSchema.index({ title: 'text', content: 'text', tags: 'text' }); NewsSchema.index({ publishedAt: -1 })

const News: Model<INews> = mongoose.model<INews>('News', NewsSchema)
export default News
