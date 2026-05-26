import { mock } from 'bun:test'

mock.module('@/configs/ENV', () => ({
  default: {
    NODE_ENV: 'test',
    PORT: '5000',
    JWT_SECRET: 'test-jwt-secret-at-least-32-chars-long!!',
    JWT_REFRESH_SECRET: 'test-refresh-secret-at-least-32-chars!!',
    MONGODB_URI: 'mongodb://localhost:27017/test',
    REDIS_URL: 'redis://localhost:6379',
    COIN_READ_REWARD: 2,
    COIN_SHARE_REWARD: 5,
    COIN_COMMENT_REWARD: 3,
    COIN_REFERRER_REWARD: 50,
    COIN_REFERRED_REWARD: 20,
    COIN_DAILY_READ_LIMIT: 50,
    MIN_WITHDRAWAL_COINS: 500,
    COINS_TO_INR_RATE: 10,
  },
}))
