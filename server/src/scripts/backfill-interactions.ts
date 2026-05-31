import mongoose from 'mongoose'
import Interaction from '@/modules/interactions/interactions.model'
import User from '@/modules/user/user.model'
import News from '@/modules/news/news.model'
import ENV from '@/configs/ENV'

async function main() {
  const uri = ENV.MONGODB_URI || 'mongodb://127.0.0.1:27017/BuxerLive'
  await mongoose.connect(uri)
  console.log('Connected to MongoDB')

  // Step 1: Delete old readHistory entries from User (they used ObjectId arrays)
  // Not needed — readHistory stays on User model

  // Step 2: Check if there's already data in Interaction to avoid duplicates
  const existingCount = await Interaction.countDocuments()
  console.log(`Existing Interaction records: ${existingCount}`)

  if (existingCount === 0) {
    // Step 3: Backfill likes — find all users with likedNews
    const usersWithLikes = await User.find({ likedNews: { $exists: true, $not: { $size: 0 } } })
      .select('_id likedNews')
      .lean()

    console.log(`Users with likedNews: ${usersWithLikes.length}`)

    let likeInteractions = 0
    for (const user of usersWithLikes) {
      const likedNews = (user as any).likedNews || []
      if (likedNews.length === 0) continue

      const docs = likedNews.map((newsId: mongoose.Types.ObjectId) => ({
        userId: user._id,
        targetType: 'news' as const,
        targetId: newsId,
        type: 'like' as const,
      }))

      try {
        await Interaction.insertMany(docs, { ordered: false })
        likeInteractions += docs.length
      } catch (err: unknown) {
        const mongoErr = err as { writeErrors?: { code: number }[] }
        if (mongoErr?.writeErrors) {
          likeInteractions += docs.length - mongoErr.writeErrors.length
        } else {
          console.error('Error inserting likes:', err)
        }
      }
    }
    console.log(`Backfilled ${likeInteractions} like interactions`)

    // Step 4: Backfill saves — find all users with savedNews
    const usersWithSaves = await User.find({ savedNews: { $exists: true, $not: { $size: 0 } } })
      .select('_id savedNews')
      .lean()

    console.log(`Users with savedNews: ${usersWithSaves.length}`)

    let saveInteractions = 0
    for (const user of usersWithSaves) {
      const savedNews = (user as any).savedNews || []
      if (savedNews.length === 0) continue

      const docs = savedNews.map((newsId: mongoose.Types.ObjectId) => ({
        userId: user._id,
        targetType: 'news' as const,
        targetId: newsId,
        type: 'save' as const,
      }))

      try {
        await Interaction.insertMany(docs, { ordered: false })
        saveInteractions += docs.length
      } catch (err: unknown) {
        const mongoErr = err as { writeErrors?: { code: number }[] }
        if (mongoErr?.writeErrors) {
          saveInteractions += docs.length - mongoErr.writeErrors.length
        } else {
          console.error('Error inserting saves:', err)
        }
      }
    }
    console.log(`Backfilled ${saveInteractions} save interactions`)
  }

  // Step 5: Backfill likedBy on News documents
  const batchSize = 100
  let processed = 0
  const totalNews = await News.countDocuments({ likes: { $gt: 0 } })
  console.log(`News with likes > 0: ${totalNews}`)

  const cursor = News.find({ likes: { $gt: 0 } }).select('_id').batchSize(batchSize).cursor()

  for await (const news of cursor) {
    const interactions = await Interaction.find({
      targetType: 'news',
      targetId: news._id,
      type: 'like',
    })
      .sort({ createdAt: -1 })
      .limit(20)
      .select('userId')
      .lean()

    const likedBy = interactions.map((i) => i.userId)

    await News.findByIdAndUpdate(news._id, { $set: { likedBy } })

    processed++
    if (processed % batchSize === 0) {
      console.log(`Updated likedBy for ${processed}/${totalNews} news articles`)
    }
  }

  console.log(`Completed: updated likedBy for ${processed} news articles`)

  // Step 6: Update saves count on News from Interaction model
  const newsWithSaves = await Interaction.aggregate([
    { $match: { targetType: 'news', type: 'save' } },
    { $group: { _id: '$targetId', count: { $sum: 1 } } },
  ])

  let savesUpdated = 0
  for (const entry of newsWithSaves) {
    await News.findByIdAndUpdate(entry._id, { $set: { saves: entry.count } })
    savesUpdated++
  }
  console.log(`Updated saves count for ${savesUpdated} news articles`)

  await mongoose.disconnect()
  console.log('Migration complete')
}

main().catch((err) => {
  console.error('Migration failed:', err)
  process.exit(1)
})
