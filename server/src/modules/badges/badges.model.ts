import mongoose, { type Document, type Model, Schema } from 'mongoose'

export interface IBadge extends Document {
  code: string; name: string; nameHindi?: string; description?: string; icon?: string; color?: string
  category: 'reading' | 'sharing' | 'streak' | 'referral' | 'commenting' | 'level' | 'special' | 'location'
  rarity: 'common' | 'rare' | 'epic' | 'legendary'
  requirement: { type: string; count: number; extra?: object }
  pointsReward: number; coinsReward: number; isActive: boolean
}

const BadgeSchema = new Schema<IBadge>(
  {
    code: { type: String, unique: true, required: true },
    name: { type: String, required: true }, nameHindi: String, description: String, icon: String, color: String,
    category: { type: String, enum: ['reading', 'sharing', 'streak', 'referral', 'commenting', 'level', 'special', 'location'] },
    rarity: { type: String, enum: ['common', 'rare', 'epic', 'legendary'], default: 'common' },
    requirement: { type: { type: String }, count: Number, extra: Schema.Types.Mixed },
    pointsReward: { type: Number, default: 0 }, coinsReward: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
)

const Badge: Model<IBadge> = mongoose.model<IBadge>('Badge', BadgeSchema)
export default Badge
