import mongoose, { type Document, type Model, Schema } from 'mongoose'

export interface IComment extends Document {
  newsId: mongoose.Types.ObjectId; userId: mongoose.Types.ObjectId; parentId?: mongoose.Types.ObjectId
  text: string; likes: number; likedBy: mongoose.Types.ObjectId[]
  isEdited: boolean; isDeleted: boolean; isHidden: boolean
  reports: { userId: mongoose.Types.ObjectId; reason: string; at: Date }[]
}

const CommentSchema = new Schema<IComment>(
  {
    newsId: { type: Schema.Types.ObjectId, ref: 'News', required: true, index: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    parentId: { type: Schema.Types.ObjectId, ref: 'Comment' },
    text: { type: String, required: true, maxlength: 500 },
    likes: { type: Number, default: 0 }, likedBy: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    isEdited: { type: Boolean, default: false }, isDeleted: { type: Boolean, default: false }, isHidden: { type: Boolean, default: false },
    reports: [{ userId: { type: Schema.Types.ObjectId, ref: 'User' }, reason: String, at: { type: Date, default: Date.now } }],
  },
  { timestamps: true },
)

const Comment: Model<IComment> = mongoose.model<IComment>('Comment', CommentSchema)
export default Comment
