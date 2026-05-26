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
