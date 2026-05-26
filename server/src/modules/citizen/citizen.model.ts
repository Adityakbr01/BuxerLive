import mongoose, { type Document, type Model, Schema } from 'mongoose'

export interface ICitizenSubmission extends Document {
  userId: mongoose.Types.ObjectId; title: string; description: string
  images: string[]; video?: string; location: { district: string; area?: string }; category?: string
  status: 'pending' | 'reviewing' | 'approved' | 'rejected' | 'published'
  reviewedBy?: mongoose.Types.ObjectId; reviewNote?: string; publishedNews?: mongoose.Types.ObjectId; coinsAwarded: number
}

const CitizenSubmissionSchema = new Schema<ICitizenSubmission>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true }, description: { type: String, required: true },
    images: [String], video: String, location: { district: String, area: String }, category: String,
    status: { type: String, enum: ['pending', 'reviewing', 'approved', 'rejected', 'published'], default: 'pending' },
    reviewedBy: { type: Schema.Types.ObjectId, ref: 'User' }, reviewNote: String,
    publishedNews: { type: Schema.Types.ObjectId, ref: 'News' }, coinsAwarded: { type: Number, default: 0 },
  },
  { timestamps: true },
)

const CitizenSubmission: Model<ICitizenSubmission> = mongoose.model<ICitizenSubmission>('CitizenSubmission', CitizenSubmissionSchema)
export default CitizenSubmission
