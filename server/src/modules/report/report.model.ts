import mongoose, { type Document, type Model, Schema } from 'mongoose'

export type ReportStatus = 'open' | 'under_review' | 'in_progress' | 'resolved' | 'closed' | 'rejected'
export type ReportCategory =
  | 'road_damage' | 'road_safety' | 'water_supply' | 'electricity'
  | 'cleanliness' | 'drainage' | 'traffic' | 'crime_safety'
  | 'government_services' | 'healthcare' | 'education'
  | 'public_infrastructure' | 'environment' | 'development' | 'employment'
  | 'other'
export type VerificationLevel = 'citizen_reported' | 'community_verified' | 'moderator_verified' | 'officially_verified'

export const CATEGORY_SUBCATEGORIES: Record<ReportCategory, string[]> = {
  road_damage: ['pothole', 'broken_road', 'uneven_surface', 'missing_road_sign', 'other'],
  road_safety: ['missing_speedbreaker', 'broken_traffic_light', 'dangerous_intersection', 'no_footpath', 'other'],
  water_supply: ['no_water', 'low_pressure', 'broken_pipe', 'contaminated_water', 'water_tank_issue', 'other'],
  electricity: ['power_cut', 'voltage_fluctuation', 'broken_pole', 'faulty_meter', 'street_light_issue', 'other'],
  cleanliness: ['garbage_dumping', 'waste_not_collected', 'overflowing_dustbin', 'public_toilet_issue', 'other'],
  drainage: ['blocked_drain', 'open_drain', 'sewage_leak', 'flooding', 'other'],
  traffic: ['traffic_jam', 'wrong_parking', 'no_parking_zone', 'illegal_road_use', 'other'],
  crime_safety: ['suspicious_activity', 'street_light_needed', 'unsafe_area', 'harassment', 'other'],
  government_services: ['ration_card', 'aadhaar_issue', 'panchayat_issue', 'bpl_certificate', 'other'],
  healthcare: ['hospital_issue', 'ambulance_unavailable', 'medicine_shortage', 'clinic_needed', 'other'],
  education: ['school_issue', 'teacher_absent', 'lack_of_facilities', 'scholarship_issue', 'other'],
  public_infrastructure: ['park_damage', 'community_hall_issue', 'library_needed', 'playground_issue', 'other'],
  environment: ['tree_damage', 'air_pollution', 'water_pollution', 'illegal_mining', 'other'],
  development: ['road_construction_needed', 'bridge_repair', 'market_development', 'wifi_zone', 'other'],
  employment: ['job_opportunity', 'skill_training_needed', 'local_hiring', 'other'],
  other: ['other'],
}

export interface IUpdatePhoto {
  url: string
  uploadedBy: mongoose.Types.ObjectId
  caption?: string
  createdAt: Date
}

export interface IStatusHistoryEntry {
  status: ReportStatus
  updatedBy: mongoose.Types.ObjectId
  note?: string
  isAdminAction: boolean
  timestamp: Date
}

export interface IReport extends Document {
  userId: mongoose.Types.ObjectId
  title: string
  titleHi?: string
  description: string
  descriptionHi?: string
  slug: string
  category: ReportCategory
  subCategory?: string
  images: string[]
  video?: string
  updatePhotos: IUpdatePhoto[]
  location: {
    type: 'Point'
    coordinates: [number, number]
    state: string
    district: string
    area?: string
    locality?: string
    pincode?: string
  }
  status: ReportStatus
  statusHistory: IStatusHistoryEntry[]
  upvotes: number
  downvotes: number
  upvotedBy: mongoose.Types.ObjectId[]
  downvotedBy: mongoose.Types.ObjectId[]
  score: number
  verificationLevel: VerificationLevel
  verifiedBy: mongoose.Types.ObjectId[]
  verificationCount: number
  isAnonymous: boolean
  tags: string[]
  followerCount: number
  followers: mongoose.Types.ObjectId[]
  commentCount: number
  convertedToNews: boolean
  linkedNewsId?: mongoose.Types.ObjectId
  isBreaking: boolean
}

const UpdatePhotoSchema = new Schema<IUpdatePhoto>(
  {
    url: { type: String, required: true },
    uploadedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    caption: String,
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false },
)

const StatusHistoryEntrySchema = new Schema<IStatusHistoryEntry>(
  {
    status: { type: String, enum: ['open', 'under_review', 'in_progress', 'resolved', 'closed', 'rejected'], required: true },
    updatedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    note: String,
    isAdminAction: { type: Boolean, default: false },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false },
)

const ReportSchema = new Schema<IReport>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    titleHi: { type: String, trim: true, maxlength: 200 },
    description: { type: String, required: true, maxlength: 10000 },
    descriptionHi: { type: String, maxlength: 10000 },
    slug: { type: String, unique: true },
    category: {
      type: String,
      enum: ['road_damage', 'road_safety', 'water_supply', 'electricity', 'cleanliness', 'drainage', 'traffic', 'crime_safety', 'government_services', 'healthcare', 'education', 'public_infrastructure', 'environment', 'development', 'employment', 'other'],
      required: true,
    },
    subCategory: String,
    images: [{ type: String }],
    video: String,
    updatePhotos: [UpdatePhotoSchema],
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], required: true },
      state: { type: String, default: 'Bihar' },
      district: { type: String, required: true },
      area: String,
      locality: String,
      pincode: String,
    },
    status: { type: String, enum: ['open', 'under_review', 'in_progress', 'resolved', 'closed', 'rejected'], default: 'open' },
    statusHistory: [StatusHistoryEntrySchema],
    upvotes: { type: Number, default: 0 },
    downvotes: { type: Number, default: 0 },
    upvotedBy: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    downvotedBy: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    score: { type: Number, default: 0 },
    verificationLevel: { type: String, enum: ['citizen_reported', 'community_verified', 'moderator_verified', 'officially_verified'], default: 'citizen_reported' },
    verifiedBy: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    verificationCount: { type: Number, default: 0 },
    isAnonymous: { type: Boolean, default: false },
    tags: [String],
    followerCount: { type: Number, default: 0 },
    followers: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    commentCount: { type: Number, default: 0 },
    convertedToNews: { type: Boolean, default: false },
    linkedNewsId: { type: Schema.Types.ObjectId, ref: 'News' },
    isBreaking: { type: Boolean, default: false },
  },
  { timestamps: true },
)

ReportSchema.index({ location: '2dsphere' })
ReportSchema.index({ status: 1, score: -1, createdAt: -1 })
ReportSchema.index({ category: 1, status: 1 })
ReportSchema.index({ district: 1, status: 1 })
ReportSchema.index({ 'location.district': 1, 'location.area': 1 })

ReportSchema.pre('save', function () {
  if (this.isModified('upvotes') || this.isModified('downvotes')) {
    this.score = this.upvotes - this.downvotes
  }
  if (!this.slug) {
    this.slug = `${this.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}-${Date.now()}`
  }
})

const Report: Model<IReport> = mongoose.model<IReport>('Report', ReportSchema)
export default Report
