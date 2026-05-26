import app from '@/app'
import ENV from './configs/ENV'
import mongoose from 'mongoose'

const LOCAL_URI = 'mongodb://127.0.0.1:27017/BuxerLive'

async function main() {
  try {
    await mongoose.connect(ENV.MONGODB_URI, { serverSelectionTimeoutMS: 5000 })
    console.log('Connected to MongoDB')
  } catch {
    console.warn('MongoDB Atlas unreachable, trying local MongoDB...')
    await mongoose.connect(LOCAL_URI)
    console.log('Connected to local MongoDB')
  }

  app.listen(ENV.PORT, () => {
    console.log(`Server is running on port ${ENV.PORT}`)
  })
}

main().catch((err) => {
  console.error('Failed to start server:', err)
  process.exit(1)
})
