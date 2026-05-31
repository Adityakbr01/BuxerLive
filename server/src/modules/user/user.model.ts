import mongoose, { type Document, type Model, Schema } from 'mongoose'

export interface IUser extends Document {
  googleId: string; email?: string; name: string; avatar?: string; isVerified: boolean
  username?: string; bio?: string; phone?: string
  location: { district: string; area?: string }
  preferredCategories: string[]; preferredLanguage: 'hindi' | 'english'
  role: 'user' | 'admin' | 'superadmin'
  readHistory: { news: mongoose.Types.ObjectId; readAt: Date }[]
  badges: { badgeId: mongoose.Types.ObjectId; earnedAt: Date; progress: number }[]
  points: number; level: number
  streak: { current: number; longest: number; lastVisit?: Date }
  stats: { totalNewsRead: number; totalShares: number; totalComments: number; totalLikes: number; categoriesRead: string[]; daysActive: number }
  referral: { code?: string; referredBy?: mongoose.Types.ObjectId; referredUsers: mongoose.Types.ObjectId[]; totalReferrals: number; totalEarned: number }
  wallet: { coins: number; withdrawn: number; pending: number }
  fcmToken?: string
  refreshTokenHash?: string
  notificationPreferences: { breaking: boolean; local: boolean; dailyDigest: boolean; weeklyRecap: boolean; badgeEarned: boolean; referralBonus: boolean; reportUpdates: boolean; reportComments: boolean; nearbyReports: boolean }
  reportReputation: { level: 'citizen' | 'contributor' | 'reporter' | 'community_leader' | 'trusted_verifier'; totalReports: number; totalResolved: number; totalUpvotesReceived: number; totalHelpfulComments: number; totalVerifications: number; experiencePoints: number }
  followedReports: mongoose.Types.ObjectId[]
  isActive: boolean; isBanned: boolean; banReason?: string; lastLogin?: Date; joinedAt: Date
}

const UserSchema = new Schema<IUser>(
  {
    googleId: { type: String, unique: true, required: true },
    email: { type: String, unique: true, sparse: true },
    name: { type: String, required: true },
    avatar: String, isVerified: { type: Boolean, default: true },
    username: { type: String, unique: true, sparse: true },
    bio: { type: String, maxlength: 150 }, phone: String,
    location: { district: { type: String, default: 'Buxar' }, area: String },
    preferredCategories: [String],
    preferredLanguage: { type: String, default: 'hindi', enum: ['hindi', 'english'] },
    role: { type: String, enum: ['user', 'admin', 'superadmin'], default: 'user' },
    readHistory: [{ news: { type: Schema.Types.ObjectId, ref: 'News' }, readAt: { type: Date, default: Date.now } }],
    badges: [{ badgeId: { type: Schema.Types.ObjectId, ref: 'Badge' }, earnedAt: { type: Date, default: Date.now }, progress: { type: Number, default: 100 } }],
    points: { type: Number, default: 0 }, level: { type: Number, default: 1 },
    streak: { current: { type: Number, default: 0 }, longest: { type: Number, default: 0 }, lastVisit: Date },
    stats: { totalNewsRead: { type: Number, default: 0 }, totalShares: { type: Number, default: 0 }, totalComments: { type: Number, default: 0 }, totalLikes: { type: Number, default: 0 }, categoriesRead: [String], daysActive: { type: Number, default: 0 } },
    referral: { code: { type: String, unique: true, sparse: true }, referredBy: { type: Schema.Types.ObjectId, ref: 'User' }, referredUsers: [{ type: Schema.Types.ObjectId, ref: 'User' }], totalReferrals: { type: Number, default: 0 }, totalEarned: { type: Number, default: 0 } },
    wallet: { coins: { type: Number, default: 0 }, withdrawn: { type: Number, default: 0 }, pending: { type: Number, default: 0 } },
    fcmToken: String,
    refreshTokenHash: { type: String, select: false },
    notificationPreferences: { breaking: { type: Boolean, default: true }, local: { type: Boolean, default: true }, dailyDigest: { type: Boolean, default: true }, weeklyRecap: { type: Boolean, default: true }, badgeEarned: { type: Boolean, default: true }, referralBonus: { type: Boolean, default: true }, reportUpdates: { type: Boolean, default: true }, reportComments: { type: Boolean, default: true }, nearbyReports: { type: Boolean, default: true } },
    reportReputation: { level: { type: String, enum: ['citizen', 'contributor', 'reporter', 'community_leader', 'trusted_verifier'], default: 'citizen' }, totalReports: { type: Number, default: 0 }, totalResolved: { type: Number, default: 0 }, totalUpvotesReceived: { type: Number, default: 0 }, totalHelpfulComments: { type: Number, default: 0 }, totalVerifications: { type: Number, default: 0 }, experiencePoints: { type: Number, default: 0 } },
    followedReports: [{ type: Schema.Types.ObjectId, ref: 'Report' }],
    isActive: { type: Boolean, default: true }, isBanned: { type: Boolean, default: false },
    banReason: String, lastLogin: Date, joinedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
)

UserSchema.pre('save', function (this: IUser) {
  if (!this.referral?.code) {
    this.set('referral.code', 'BUX' + String(this._id).slice(-6).toUpperCase())
  }
})

UserSchema.index({ points: -1 })

const User: Model<IUser> = mongoose.model<IUser>('User', UserSchema)
export default User
