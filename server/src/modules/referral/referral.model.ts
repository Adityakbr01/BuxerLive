import mongoose, { type Document, type Model, Schema } from 'mongoose'

export interface IReferralTransaction extends Document {
  referrer: mongoose.Types.ObjectId; referred: mongoose.Types.ObjectId; referralCode?: string
  referrerCoins: number; referredCoins: number; milestoneBonus: number
  status: 'pending' | 'completed' | 'invalid'; completedAt?: Date
}

const ReferralTransactionSchema = new Schema<IReferralTransaction>(
  {
    referrer: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    referred: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    referralCode: String, referrerCoins: { type: Number, default: 50 }, referredCoins: { type: Number, default: 20 },
    milestoneBonus: { type: Number, default: 0 },
    status: { type: String, enum: ['pending', 'completed', 'invalid'], default: 'pending' },
    completedAt: Date,
  },
  { timestamps: true },
)

const ReferralTransaction: Model<IReferralTransaction> = mongoose.model<IReferralTransaction>('ReferralTransaction', ReferralTransactionSchema)
export default ReferralTransaction
