import mongoose, { type Document, type Model, Schema } from 'mongoose'

export interface IReporter extends Document {
  userId: mongoose.Types.ObjectId; name: string; nameHindi?: string; bio?: string; avatar?: string; phone?: string; email?: string
  beat: string[]; coverageArea: string[]; isVerified: boolean; isActive: boolean
  stats: { totalNews: number; totalViews: number; totalShares: number }
  socialLinks: { twitter?: string; facebook?: string; instagram?: string }
}

const ReporterSchema = new Schema<IReporter>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    name: { type: String, required: true }, nameHindi: String, bio: String, avatar: String, phone: String, email: String,
    beat: [String], coverageArea: [String],
    isVerified: { type: Boolean, default: false }, isActive: { type: Boolean, default: true },
    stats: { totalNews: { type: Number, default: 0 }, totalViews: { type: Number, default: 0 }, totalShares: { type: Number, default: 0 } },
    socialLinks: { twitter: String, facebook: String, instagram: String },
  },
  { timestamps: true },
)

const Reporter: Model<IReporter> = mongoose.model<IReporter>('Reporter', ReporterSchema)
export default Reporter
