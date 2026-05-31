import mongoose, { type Document, type Model, Schema } from 'mongoose'

export interface IPoll extends Document {
  question: string; questionHindi?: string
  options: { text: string; textHindi?: string; votes: number; voters: mongoose.Types.ObjectId[] }[]
  newsId?: mongoose.Types.ObjectId; createdBy: mongoose.Types.ObjectId; totalVotes: number; expiresAt?: Date; isActive: boolean; coinsReward: number
}

const PollSchema = new Schema<IPoll>(
  {
    question: { type: String, required: true }, questionHindi: String,
    options: [{ text: String, textHindi: String, votes: { type: Number, default: 0 }, voters: [{ type: Schema.Types.ObjectId, ref: 'User' }] }],
    newsId: { type: Schema.Types.ObjectId, ref: 'News' },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
    totalVotes: { type: Number, default: 0 }, expiresAt: Date, isActive: { type: Boolean, default: true }, coinsReward: { type: Number, default: 1 },
  },
  { timestamps: true },
)

const Poll: Model<IPoll> = mongoose.model<IPoll>('Poll', PollSchema)
export default Poll
