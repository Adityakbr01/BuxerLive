import app from '@/app'
import ENV from './configs/ENV'
import mongoose from 'mongoose'

async function main() {
  await mongoose.connect(ENV.MONGODB_URI)
  console.log('Connected to MongoDB')

  app.listen(ENV.PORT, () => {
    console.log(`Server is running on port ${ENV.PORT}`)
  })
}

main().catch((err) => {
  console.error('Failed to start server:', err)
  process.exit(1)
})
