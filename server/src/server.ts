import app from '@/app'
import ENV from './configs/ENV'
import mongoose from 'mongoose'
import { logger } from '@/utils/logger'
import { seedBadges } from '@/modules/badges/badges.service'
// import { seedNewsAndPolls } from '@/configs/seedData'
import '@/jobs/scheduler'

const LOCAL_URI = 'mongodb://127.0.0.1:27017/BuxerLive'

process.on('uncaughtException', (err) => {
  logger.error('UNCAUGHT EXCEPTION', { err, stack: err.stack })
  process.exit(1)
})

process.on('unhandledRejection', (reason) => {
  logger.error('UNHANDLED REJECTION', { reason })
})

async function main() {
  try {
    await mongoose.connect(ENV.MONGODB_URI, { serverSelectionTimeoutMS: 5000 })
    logger.info('Connected to MongoDB Atlas')
  } catch {
    logger.warn('MongoDB Atlas unreachable, trying local MongoDB...')
    await mongoose.connect(LOCAL_URI)
    logger.info('Connected to local MongoDB')
  }

  // Sync mongoose indexes (unique constraints, etc.)
  try {
    await mongoose.syncIndexes()
    logger.info('MongoDB indexes synced')
  } catch (err) {
    logger.warn('Index sync failed (may be due to duplicates), skipping...', {
      err: String(err),
    })
  }

  // Seed badge catalog
  await seedBadges()

  // Seed news and polls catalog
  // await seedNewsAndPolls()

  app.listen(ENV.PORT, () => {
    logger.info(`Server running on port ${ENV.PORT}`)
  })
}

main().catch((err) => {
  logger.error('Failed to start server', { err: String(err) })
  process.exit(1)
})
