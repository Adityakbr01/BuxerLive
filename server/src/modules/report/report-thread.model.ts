import mongoose, { type Document, type Model, Schema } from 'mongoose'

export interface IReportThread extends Document {
  reportId: mongoose.Types.ObjectId
  parentId?: mongoose.Types.ObjectId
  userId: mongoose.Types.ObjectId
  text: string
  textHi?: string
  images: string[]
  likes: number
  likedBy: mongoose.Types.ObjectId[]
  isEdited: boolean
  isDeleted: boolean
  depth: number
}

const ReportThreadSchema = new Schema<IReportThread>(
  {
    reportId: { type: Schema.Types.ObjectId, ref: 'Report', required: true, index: true },
    parentId: { type: Schema.Types.ObjectId, ref: 'ReportThread' },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    text: { type: String, required: true, maxlength: 2000 },
    textHi: { type: String, maxlength: 2000 },
    images: [String],
    likes: { type: Number, default: 0 },
    likedBy: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    isEdited: { type: Boolean, default: false },
    isDeleted: { type: Boolean, default: false },
    depth: { type: Number, default: 0, max: 2 },
  },
  { timestamps: true },
)

ReportThreadSchema.index({ reportId: 1, parentId: 1 })
ReportThreadSchema.index({ reportId: 1, createdAt: -1 })

const ReportThread: Model<IReportThread> = mongoose.model<IReportThread>('ReportThread', ReportThreadSchema)
export default ReportThread
