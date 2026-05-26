import mongoose, { type Document, type Model, Schema } from 'mongoose'

export interface IWithdrawal extends Document {
  userId: mongoose.Types.ObjectId; amount: number; coins: number; upi: string; name: string
  status: 'pending' | 'processing' | 'completed' | 'rejected'
  razorpayPayoutId?: string; rejectionReason?: string; processedAt?: Date; completedAt?: Date
}

export const WithdrawalSchema = new Schema<IWithdrawal>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    amount: { type: Number, required: true }, coins: { type: Number, required: true },
    upi: { type: String, required: true }, name: { type: String, required: true },
    status: { type: String, enum: ['pending', 'processing', 'completed', 'rejected'], default: 'pending' },
    razorpayPayoutId: String, rejectionReason: String, processedAt: Date, completedAt: Date,
  },
  { timestamps: true },
)

export interface ICoinTransaction extends Document {
  userId: mongoose.Types.ObjectId
  type: 'earned' | 'spent' | 'withdrawn' | 'bonus' | 'referral'
  amount: number; description?: string; reference?: string; balance?: number
}

export const CoinTransactionSchema = new Schema<ICoinTransaction>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, enum: ['earned', 'spent', 'withdrawn', 'bonus', 'referral'] },
    amount: { type: Number, required: true }, description: String, reference: String, balance: Number,
  },
  { timestamps: true },
)

export const Withdrawal = mongoose.model<IWithdrawal>('Withdrawal', WithdrawalSchema)
export const CoinTransaction = mongoose.model<ICoinTransaction>('CoinTransaction', CoinTransactionSchema)
