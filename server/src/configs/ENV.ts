import dotenv from 'dotenv'
import path from 'path'
import zod from 'zod'

// Load environment variables
if (process.env.NODE_ENV === 'production') {
  dotenv.config({
    path: path.resolve(process.cwd(), '.env.production'),
  })
} else {
  dotenv.config()
}

// Define a schema for environment variables
const envSchema = zod.object({
  // Server
  NODE_ENV: zod.enum(['development', 'production', 'test']).default('development'),
  PORT: zod.string().default('5000'),
  BASE_URL: zod.string().optional(),

  // MongoDB
  MONGODB_URI: zod.string().default('mongodb://localhost:27017/BuxerLive'),

  // Redis (Upstash)
  REDIS_URL: zod.string().default('redis://localhost:6379'),

  // JWT
  JWT_SECRET: zod.string().default('your-super-secret-jwt-key-min-32-chars'),
  JWT_REFRESH_SECRET: zod.string().default('your-refresh-secret-key-min-32-chars'),

  // Razorpay
  RAZORPAY_ACCOUNT_NUMBER: zod.string().optional(),
  RAZORPAY_KEY_ID: zod.string().optional(),
  RAZORPAY_KEY_SECRET: zod.string().optional(),

  // Cloudinary
  CLOUDINARY_CLOUD_NAME: zod.string().optional(),
  CLOUDINARY_API_KEY: zod.string().optional(),
  CLOUDINARY_API_SECRET: zod.string().optional(),

  // ImageKit
  IMAGEKIT_PUBLIC_KEY: zod.string().optional(),
  IMAGEKIT_PRIVATE_KEY: zod.string().optional(),
  IMAGEKIT_URL_ENDPOINT: zod.string().optional(),

  // Firebase (FCM)
  FIREBASE_PROJECT_ID: zod.string().optional(),
  FIREBASE_CLIENT_EMAIL: zod.string().optional(),
  FIREBASE_PRIVATE_KEY: zod.string().optional(),

  // Google OAuth (native mobile — webIdToken verification)
  GOOGLE_CLIENT_ID: zod.string().optional(),

  // GitHub OAuth
  GITHUB_CLIENT_ID: zod.string().optional(),
  GITHUB_CLIENT_SECRET: zod.string().optional(),
  GITHUB_CALLBACK_URL: zod.string().optional(),

  // AI
  ANTHROPIC_API_KEY: zod.string().optional(),
  GEMINI_API_KEY: zod.string().optional(),
  GEMINI_MODEL: zod.string().optional(),

  // Sentry
  SENTRY_DSN: zod.string().optional(),

  // Email
  RESEND_API_KEY: zod.string().optional(),

  // App coin config
  COIN_READ_REWARD: zod.coerce.number().default(2),
  COIN_SHARE_REWARD: zod.coerce.number().default(5),
  COIN_COMMENT_REWARD: zod.coerce.number().default(3),
  COIN_REFERRER_REWARD: zod.coerce.number().default(50),
  COIN_REFERRED_REWARD: zod.coerce.number().default(20),
  COIN_DAILY_READ_LIMIT: zod.coerce.number().default(50),
  MIN_WITHDRAWAL_COINS: zod.coerce.number().default(500),
  COINS_TO_INR_RATE: zod.coerce.number().default(10),

  // Deprecated (kept for backwards compat)
  DB_URL: zod.string().optional(),
  SALT_ROUNDS: zod.string().optional(),
})

// Validate and parse environment variables
const ENV = envSchema.safeParse(process.env)
if (!ENV.success) {
  console.error('Invalid environment variables:', ENV.error.format())
  process.exit(1)
}

export default ENV.data
