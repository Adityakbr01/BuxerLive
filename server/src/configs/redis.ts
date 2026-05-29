import Redis from 'ioredis'
import ENV from '@/configs/ENV'

const redisUrl = ENV.REDIS_URL

export const redisConnection = new Redis(redisUrl, {
  maxRetriesPerRequest: null,

  retryStrategy(times) {
    if (times > 3) return null
    return Math.min(times * 200, 2000)
  },
})

redisConnection.on('connect', () => {
  console.log('✅ Redis connected')
})

redisConnection.on('ready', () => {
  console.log('✅ Redis ready')
})

redisConnection.on('error', (err) => {
  console.error('❌ Redis error:', err)
})

redisConnection.on('close', () => {
  console.log('❌ Redis connection closed')
})

redisConnection.on('reconnecting', () => {
  console.log('🔄 Redis reconnecting...')
})
