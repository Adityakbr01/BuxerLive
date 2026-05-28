import { redisConnection } from '@/configs/redis'

const AUTH_PROFILE_TTL_SECONDS = 15 * 60

function profileKey(userId: string) {
  return `auth:profile:${userId}`
}

function canUseRedis() {
  return redisConnection.status === 'ready'
}

export async function getCachedAuthProfile<T>(userId: string) {
  if (!canUseRedis()) return null

  try {
    const raw = await redisConnection.get(profileKey(userId))
    if (!raw) return null
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}

export async function setCachedAuthProfile(userId: string, profile: unknown) {
  if (!canUseRedis()) return

  try {
    await redisConnection.set(profileKey(userId), JSON.stringify(profile), 'EX', AUTH_PROFILE_TTL_SECONDS)
  } catch {}
}

export async function invalidateCachedAuthProfile(userId: string) {
  if (!canUseRedis()) return

  try {
    await redisConnection.del(profileKey(userId))
  } catch {}
}
