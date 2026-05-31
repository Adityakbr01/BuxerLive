import mongoose, { type Document, type Model, Schema } from 'mongoose'

export type TargetType = 'news' | 'comment' | 'poll' | 'citizen-report'
export type InteractionType = 'like' | 'share' | 'save'

export interface IInteraction extends Document {
  userId: mongoose.Types.ObjectId
  targetType: TargetType
  targetId: mongoose.Types.ObjectId
  type: InteractionType
  createdAt: Date
  updatedAt: Date
}

const InteractionSchema = new Schema<IInteraction>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    targetType: {
      type: String,
      enum: ['news', 'comment', 'poll', 'citizen-report'],
      required: true,
    },
    targetId: { type: Schema.Types.ObjectId, required: true },
    type: {
      type: String,
      enum: ['like', 'share', 'save'],
      required: true,
    },
  },
  { timestamps: true },
)

InteractionSchema.index(
  { userId: 1, targetType: 1, targetId: 1, type: 1 },
  { unique: true },
)

InteractionSchema.index({ targetType: 1, targetId: 1, type: 1, createdAt: -1 })

const Interaction: Model<IInteraction> = mongoose.model<IInteraction>(
  'Interaction',
  InteractionSchema,
)

export default Interaction
