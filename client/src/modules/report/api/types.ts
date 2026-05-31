export type ReportStatus = 'open' | 'under_review' | 'in_progress' | 'resolved' | 'closed' | 'rejected'

export type ReportCategory =
  | 'road_damage' | 'road_safety' | 'water_supply' | 'electricity'
  | 'cleanliness' | 'drainage' | 'traffic' | 'crime_safety'
  | 'government_services' | 'healthcare' | 'education'
  | 'public_infrastructure' | 'environment' | 'development' | 'employment'
  | 'other'

export type VerificationLevel = 'citizen_reported' | 'community_verified' | 'moderator_verified' | 'officially_verified'
export type UserLevel = 'citizen' | 'contributor' | 'reporter' | 'community_leader' | 'trusted_verifier'

export const CATEGORY_LABELS: Record<ReportCategory, string> = {
  road_damage: 'Road Damage', road_safety: 'Road Safety', water_supply: 'Water Supply',
  electricity: 'Electricity', cleanliness: 'Cleanliness', drainage: 'Drainage',
  traffic: 'Traffic', crime_safety: 'Crime & Safety', government_services: 'Government Services',
  healthcare: 'Healthcare', education: 'Education', public_infrastructure: 'Public Infrastructure',
  environment: 'Environment', development: 'Development', employment: 'Employment', other: 'Other',
}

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

export const categoryInfo: Record<ReportCategory, { label: string; color: string; icon: string }> = {
  road_damage: { label: 'Road Damage', color: '#FF5722', icon: 'alert-circle' },
  road_safety: { label: 'Road Safety', color: '#FF9800', icon: 'warning' },
  water_supply: { label: 'Water Supply', color: '#2196F3', icon: 'water' },
  electricity: { label: 'Electricity', color: '#FFEB3B', icon: 'flash' },
  cleanliness: { label: 'Cleanliness', color: '#4CAF50', icon: 'trash' },
  drainage: { label: 'Drainage', color: '#795548', icon: 'rainy' },
  traffic: { label: 'Traffic', color: '#607D8B', icon: 'car' },
  crime_safety: { label: 'Crime & Safety', color: '#E91E63', icon: 'shield' },
  government_services: { label: 'Govt Services', color: '#9C27B0', icon: 'business' },
  healthcare: { label: 'Healthcare', color: '#F44336', icon: 'medkit' },
  education: { label: 'Education', color: '#03A9F4', icon: 'school' },
  public_infrastructure: { label: 'Public Infrastructure', color: '#009688', icon: 'buildings' },
  environment: { label: 'Environment', color: '#8BC34A', icon: 'leaf' },
  development: { label: 'Development', color: '#FFC107', icon: 'construct' },
  employment: { label: 'Employment', color: '#00BCD4', icon: 'briefcase' },
  other: { label: 'Other', color: '#9E9E9E', icon: 'ellipsis-horizontal' },
}

export const subCategories = CATEGORY_SUBCATEGORIES

export const CATEGORY_ICONS: Record<ReportCategory, string> = {
  road_damage: 'alert-circle', road_safety: 'warning', water_supply: 'water', electricity: 'flash',
  cleanliness: 'trash', drainage: 'rainy', traffic: 'car', crime_safety: 'shield',
  government_services: 'business', healthcare: 'medkit', education: 'school',
  public_infrastructure: 'buildings', environment: 'leaf', development: 'construct', employment: 'briefcase', other: 'ellipsis-horizontal',
}

export const STATUS_LABELS: Record<ReportStatus, string> = {
  open: 'Open', under_review: 'Under Review', in_progress: 'In Progress', resolved: 'Resolved', closed: 'Closed', rejected: 'Rejected',
}

export const STATUS_COLORS: Record<ReportStatus, string> = {
  open: '#208AEF', under_review: '#FF9800', in_progress: '#FF6D00', resolved: '#4CAF50', closed: '#9E9E9E', rejected: '#E53935',
}

export const VERIFICATION_LABELS: Record<VerificationLevel, string> = {
  citizen_reported: 'Citizen Reported', community_verified: 'Community Verified', moderator_verified: 'Moderator Verified', officially_verified: 'Officially Verified',
}

export const USER_LEVEL_LABELS: Record<UserLevel, string> = {
  citizen: 'Citizen', contributor: 'Contributor', reporter: 'Reporter', community_leader: 'Community Leader', trusted_verifier: 'Trusted Verifier',
}

export interface ReportLocationInput {
  type: 'Point'
  coordinates: [number, number]
  address?: string
  district?: string
  area?: string
  locality?: string
  pincode?: string
}

export interface CreateReportData {
  title: string
  titleHi?: string
  description: string
  descriptionHi?: string
  category: ReportCategory
  subCategory?: string
  images?: string[]
  photos?: string[]
  video?: string
  location?: ReportLocationInput
  isAnonymous?: boolean
  tags?: string[]
}

export interface ReportListParams {
  status?: string
  category?: string
  subCategory?: string
  district?: string
  area?: string
  sort?: 'newest' | 'trending' | 'score'
  page?: number
  limit?: number
  tags?: string
}

export interface NearbyParams {
  lng: number
  lat: number
  maxDistance?: number
  limit?: number
  status?: string
}

export interface ReportData {
  _id: string
  userId: { _id: string; name: string; avatar?: string; reportReputation?: { level: string } }
  title: string
  titleHi?: string
  description: string
  descriptionHi?: string
  slug: string
  category: ReportCategory
  subCategory?: string
  images: string[]
  video?: string
  location: {
    type: string
    coordinates: [number, number]
    state: string
    district: string
    area?: string
    locality?: string
    pincode?: string
  }
  status: ReportStatus
  statusHistory: any[]
  upvotes: number
  downvotes: number
  upvotedBy: string[]
  downvotedBy: string[]
  score: number
  verificationLevel: VerificationLevel
  verifiedBy: string[]
  verificationCount: number
  isAnonymous: boolean
  tags: string[]
  followerCount: number
  followers: string[]
  commentCount: number
  convertedToNews: boolean
  linkedNewsId?: string
  isBreaking: boolean
  updatePhotos: any[]
  createdAt: string
  updatedAt: string
}

export interface ReportListItem extends ReportData {
  author: { _id: string; name: string; avatar?: string; reportReputation?: { level: number; xp: number } }
  upvoteCount: number
  downvoteCount: number
  isUpvoted?: boolean
  isDownvoted?: boolean
  isVerified?: boolean
  isFollowing?: boolean
  commentCount: number
  photos?: string[]
  location: {
    type: string
    coordinates: [number, number]
    address?: string
    placeName?: string
    state: string
    district: string
    area?: string
    locality?: string
    pincode?: string
  }
}

export interface ThreadComment {
  _id: string
  reportId: string
  parentId?: string
  author: { _id: string; name: string; avatar?: string; reportReputation?: { level: number } }
  text: string
  textHi?: string
  images: string[]
  likeCount: number
  likedBy: string[]
  isLiked?: boolean
  isEdited: boolean
  depth: number
  replies?: ThreadComment[]
  createdAt: string
}

export interface TimelineEntry {
  status: ReportStatus
  note?: string
  updatedBy?: string
  timestamp: string
}

export interface ThreadData {
  _id: string
  reportId: string
  parentId?: string
  userId: { _id: string; name: string; avatar?: string; reportReputation?: { level: string } }
  text: string
  textHi?: string
  images: string[]
  likes: number
  likedBy: string[]
  isEdited: boolean
  depth: number
  createdAt: string
}
