import mongoose, { type Document, type Model, Schema } from 'mongoose'

export interface IReportFollow extends Document {
  userId: mongoose.Types.ObjectId
  reportId: mongoose.Types.ObjectId
  createdAt: Date
}

const ReportFollowSchema = new Schema<IReportFollow>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    reportId: { type: Schema.Types.ObjectId, ref: 'Report', required: true },
  },
  { timestamps: true },
)

ReportFollowSchema.index({ userId: 1, reportId: 1 }, { unique: true })
ReportFollowSchema.index({ reportId: 1 })

const ReportFollow: Model<IReportFollow> = mongoose.model<IReportFollow>('ReportFollow', ReportFollowSchema)
export default ReportFollow
