import News from './news.model'

function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim()
    .slice(0, 100) + '-' + Date.now().toString(36)
}

export async function findAll({
  page = 1, limit = 20, category, district, search, isPublished = true,
}: {
  page?: number; limit?: number; category?: string; district?: string; search?: string; isPublished?: boolean | null
}) {
  const filter: Record<string, unknown> = {}
  if (isPublished !== null) {
    filter.isPublished = isPublished
  }
  if (category) filter.category = category
  if (district) filter['location.district'] = district
  if (search) filter.$text = { $search: search }

  const skip = (page - 1) * limit
  const [items, total] = await Promise.all([
    News.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    News.countDocuments(filter),
  ])
  return { items, total, page, limit, totalPages: Math.ceil(total / limit) }
}

export async function findBreaking() {
  return News.find({ isBreaking: true, isPublished: true }).sort({ publishedAt: -1 }).limit(10).lean()
}

export async function findTrending() {
  return News.find({ isPublished: true }).sort({ trendScore: -1, views: -1 }).limit(20).lean()
}

export async function findFeatured() {
  return News.find({ isFeatured: true, isPublished: true }).sort({ publishedAt: -1 }).limit(10).lean()
}

export async function findForYou(categories: string[], page = 1, limit = 20) {
  const filter: Record<string, unknown> = {
    isPublished: true,
    ...(categories.length > 0 ? { category: { $in: categories } } : {}),
  }
  const skip = (page - 1) * limit
  const [items, total] = await Promise.all([
    News.find(filter).sort({ trendScore: -1, publishedAt: -1 }).skip(skip).limit(limit).lean(),
    News.countDocuments(filter),
  ])
  return { items, total, page, limit, totalPages: Math.ceil(total / limit) }
}

export async function findById(id: string) {
  return News.findById(id).lean()
}

export async function findBySlug(slug: string) {
  return News.findOne({ slug }).lean()
}

export async function findRelated(newsId: string, category: string, limit = 6) {
  return News.find({ _id: { $ne: newsId }, category, isPublished: true })
    .sort({ publishedAt: -1 })
    .limit(limit)
    .lean()
}

export async function findByCategory(category: string, page = 1, limit = 20) {
  const skip = (page - 1) * limit
  const filter = { category, isPublished: true }
  const [items, total] = await Promise.all([
    News.find(filter).sort({ publishedAt: -1 }).skip(skip).limit(limit).lean(),
    News.countDocuments(filter),
  ])
  return { items, total, page, limit, totalPages: Math.ceil(total / limit) }
}

export async function findByLocation(district: string, page = 1, limit = 20) {
  const skip = (page - 1) * limit
  const filter = { 'location.district': district, isPublished: true }
  const [items, total] = await Promise.all([
    News.find(filter).sort({ publishedAt: -1 }).skip(skip).limit(limit).lean(),
    News.countDocuments(filter),
  ])
  return { items, total, page, limit, totalPages: Math.ceil(total / limit) }
}

export async function findByTag(tag: string, page = 1, limit = 20) {
  const skip = (page - 1) * limit
  const filter = { tags: tag, isPublished: true }
  const [items, total] = await Promise.all([
    News.find(filter).sort({ publishedAt: -1 }).skip(skip).limit(limit).lean(),
    News.countDocuments(filter),
  ])
  return { items, total, page, limit, totalPages: Math.ceil(total / limit) }
}

export async function create(data: Record<string, unknown>) {
  const slug = generateSlug(String(data.title))
  return News.create({ ...data, slug })
}

export async function updateById(id: string, data: Record<string, unknown>) {
  const news = await News.findById(id)
  if (!news) return null
  Object.assign(news, data)
  return (await news.save()).toObject()
}

export async function deleteById(id: string) {
  return News.findByIdAndDelete(id).lean()
}

export async function incrementView(id: string) {
  return News.findByIdAndUpdate(id, { $inc: { views: 1 } }, { returnDocument: 'after' }).lean()
}

export async function incrementShare(id: string) {
  return News.findByIdAndUpdate(id, { $inc: { shares: 1 } }, { returnDocument: 'after' }).lean()
}

export async function togglePublish(id: string) {
  const news = await News.findById(id)
  if (!news) return null
  const isPublishing = !news.isPublished
  return News.findByIdAndUpdate(
    id,
    { $set: { isPublished: isPublishing, ...(isPublishing ? { publishedAt: new Date() } : {}) } },
    { returnDocument: 'after' },
  ).lean()
}

export async function toggleBreaking(id: string) {
  const news = await News.findById(id)
  if (!news) return null
  return News.findByIdAndUpdate(id, { $set: { isBreaking: !news.isBreaking } }, { returnDocument: 'after' }).lean()
}

export async function toggleFeatured(id: string) {
  const news = await News.findById(id)
  if (!news) return null
  return News.findByIdAndUpdate(id, { $set: { isFeatured: !news.isFeatured } }, { returnDocument: 'after' }).lean()
}

export async function setTrending(id: string, score: number) {
  return News.findByIdAndUpdate(id, { $set: { isTrending: true, trendScore: score } }, { returnDocument: 'after' }).lean()
}

export async function addLiveBlogUpdate(id: string, update: { content: string; addedBy: string }) {
  return News.findByIdAndUpdate(
    id,
    { $push: { liveBlogUpdates: { content: update.content, addedBy: update.addedBy, addedAt: new Date() } } },
    { returnDocument: 'after' },
  ).lean()
}

export async function getLiveUpdates(id: string, since?: Date) {
  const news = await News.findById(id).select('liveBlogUpdates').lean()
  if (!news) return []
  if (since) {
    return news.liveBlogUpdates.filter((u) => u.addedAt > since)
  }
  return news.liveBlogUpdates
}
