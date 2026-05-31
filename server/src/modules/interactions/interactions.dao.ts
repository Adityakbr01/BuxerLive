import Interaction, { type TargetType } from './interactions.model'

export async function findOne(
  userId: string,
  targetType: TargetType,
  targetId: string,
  type: 'like' | 'save' | 'share',
) {
  return Interaction.findOne({ userId, targetType, targetId, type })
}

export async function findAndDelete(
  userId: string,
  targetType: TargetType,
  targetId: string,
  type: 'like' | 'save' | 'share',
) {
  return Interaction.findOneAndDelete({ userId, targetType, targetId, type })
}

export async function create(params: {
  userId: string
  targetType: TargetType
  targetId: string
  type: 'like' | 'save' | 'share'
}) {
  return Interaction.create(params)
}

export async function countByTarget(
  targetType: TargetType,
  targetId: string,
  type: 'like' | 'save' | 'share',
) {
  return Interaction.countDocuments({ targetType, targetId, type })
}

export async function findRecentLikers(
  targetType: TargetType,
  targetId: string,
  limit = 20,
) {
  return Interaction.find({ targetType, targetId, type: 'like' })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate('userId', 'name avatar')
    .lean()
}

export async function findByUser(
  userId: string,
  targetType: TargetType,
  type: 'like' | 'save' | 'share',
  page = 1,
  limit = 20,
) {
  const skip = (page - 1) * limit
  const filter = { userId, targetType, type }
  const [items, total] = await Promise.all([
    Interaction.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Interaction.countDocuments(filter),
  ])
  return { items, total, page, limit, totalPages: Math.ceil(total / limit) }
}

export async function deleteByTarget(
  targetType: TargetType,
  targetId: string,
  type?: 'like' | 'save' | 'share',
) {
  const filter: Record<string, unknown> = { targetType, targetId }
  if (type) filter.type = type
  return Interaction.deleteMany(filter)
}
