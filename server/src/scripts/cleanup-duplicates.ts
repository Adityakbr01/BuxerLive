import mongoose from 'mongoose'
import User from '@/modules/user/user.model'
import ENV from '@/configs/ENV'

const ROLE_RANK: Record<string, number> = { superadmin: 3, admin: 2, user: 1 }

async function main() {
  const uri = ENV.MONGODB_URI || 'mongodb://127.0.0.1:27017/BuxerLive'
  await mongoose.connect(uri)
  console.log('Connected to MongoDB')

  // Find duplicate googleIds
  const duplicates = await User.aggregate([
    { $match: { googleId: { $exists: true, $ne: null } } },
    { $group: { _id: '$googleId', users: { $push: '$_id' }, count: { $sum: 1 } } },
    { $match: { count: { $gt: 1 } } },
  ])

  if (duplicates.length === 0) {
    console.log('No duplicate googleId found.')
    await mongoose.disconnect()
    return
  }

  let totalDeleted = 0

  for (const group of duplicates) {
    const ids = group.users as string[]
    const users = await User.find({ _id: { $in: ids } }).lean()

    // Sort: highest role rank first, then oldest joinedAt first
    users.sort((a, b) => {
      const roleDiff = (ROLE_RANK[b.role] || 0) - (ROLE_RANK[a.role] || 0)
      if (roleDiff !== 0) return roleDiff
      return new Date(a.joinedAt).getTime() - new Date(b.joinedAt).getTime()
    })

    const keep = users[0]!
    const remove = users.slice(1).map((u) => u._id)

    console.log(`googleId "${group._id}": keeping ${keep._id} (role: ${keep.role}), deleting ${remove.length} duplicate(s)`)

    if (remove.length > 0) {
      const del = await User.deleteMany({ _id: { $in: remove } })
      totalDeleted += del.deletedCount || 0
    }
  }

  console.log(`Deleted ${totalDeleted} duplicate user(s)`)

  // Create unique index on googleId
  try {
    await User.collection.createIndex({ googleId: 1 }, { unique: true })
    console.log('Created unique index on googleId')
  } catch (err) {
    console.error('Failed to create unique index:', err)
  }

  await mongoose.disconnect()
  console.log('Done')
}

main().catch((err) => {
  console.error('Script failed:', err)
  process.exit(1)
})
