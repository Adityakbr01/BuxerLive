import crypto from 'crypto'
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '@/utils/jwt'
import { ApiError } from '@/utils/ApiError'
import User from '@/modules/user/user.model'
import { getCachedAuthProfile, invalidateCachedAuthProfile, setCachedAuthProfile } from './auth.cache'
import {
  findUserByGoogleId, createUser, findUserById, findUserByIdWithHash,
  updateLastLogin, updateRefreshTokenHash, clearRefreshTokenHash,
  updateUserProfile, deleteUserAccount,
} from './auth.dao'

function hashToken(token: string) {
  return crypto.createHash('sha256').update(token).digest('hex')
}

function toPlainProfile(user: unknown) {
  if (user && typeof (user as { toJSON?: unknown }).toJSON === 'function') {
    return (user as { toJSON: () => unknown }).toJSON()
  }
  return user
}

function assertAccountUsable(user: { isActive?: boolean; isBanned?: boolean }) {
  if (user.isActive === false || user.isBanned) {
    throw new ApiError({ statusCode: 403, message: 'Account disabled hai' })
  }
}

export async function handleGoogleLogin(profile: { id: string; displayName: string; email?: string; photo?: string }) {
  let user = await findUserByGoogleId(profile.id)

  if (!user) {
    user = await createUser({
      googleId: profile.id,
      name: profile.displayName,
      email: profile.email,
      avatar: profile.photo,
      isVerified: true,
      joinedAt: new Date(),
    })
  }

  assertAccountUsable(user)
  user = (await updateLastLogin(String(user._id))) ?? user

  const payload = { userId: String(user._id), email: user.email, role: user.role }
  const token = signAccessToken(payload)
  const refreshToken = signRefreshToken({ userId: String(user._id) })

  await updateRefreshTokenHash(String(user._id), hashToken(refreshToken))
  await setCachedAuthProfile(String(user._id), toPlainProfile(user))

  return { user, token, refreshToken }
}

export async function refreshTokens(refreshToken: string) {
  const decoded = verifyRefreshToken(refreshToken)
  const user = await findUserByIdWithHash(decoded.userId)
  if (!user) {
    throw new ApiError({ statusCode: 404, message: 'User not found' })
  }
  assertAccountUsable(user)

  const storedHash = user.refreshTokenHash
  const incomingHash = hashToken(refreshToken)

  if (!storedHash || storedHash !== incomingHash) {
    await clearRefreshTokenHash(String(user._id))
    throw new ApiError({ statusCode: 401, message: 'Refresh token reused or invalid — please login again' })
  }

  const payload = { userId: String(user._id), email: user.email, role: user.role }
  const newToken = signAccessToken(payload)
  const newRefreshToken = signRefreshToken({ userId: String(user._id) })

  await updateRefreshTokenHash(String(user._id), hashToken(newRefreshToken))

  return { token: newToken, refreshToken: newRefreshToken }
}

export async function getProfile(userId: string) {
  const cachedUser = await getCachedAuthProfile(userId)
  if (cachedUser) return cachedUser

  const user = await findUserById(userId)
  if (!user) {
    throw new ApiError({ statusCode: 404, message: 'User not found' })
  }
  assertAccountUsable(user)

  const profile = toPlainProfile(user)
  await setCachedAuthProfile(userId, profile)
  return profile
}

export async function updateProfile(userId: string, data: Record<string, unknown>) {
  const user = await updateUserProfile(userId, data)
  if (!user) {
    throw new ApiError({ statusCode: 404, message: 'User not found' })
  }
  assertAccountUsable(user)

  const profile = toPlainProfile(user)
  await setCachedAuthProfile(userId, profile)
  return profile
}

export async function logoutUser(userId: string) {
  await clearRefreshTokenHash(userId)
  await invalidateCachedAuthProfile(userId)
}

export async function deleteOwnAccount(userId: string) {
  const user = await deleteUserAccount(userId)
  if (!user) {
    throw new ApiError({ statusCode: 404, message: 'User not found' })
  }
  await invalidateCachedAuthProfile(userId)
  return user
}

export async function handleTestLogin(role: 'user' | 'admin' | 'superadmin') {
  const googleId = `test-${role}-id`
  const email = `${role}@buxarlive.com`
  const name = `Test ${role.charAt(0).toUpperCase() + role.slice(1)}`

  let user = await User.findOne({ googleId })

  if (!user) {
    user = await User.create({
      googleId,
      email,
      name,
      role,
      isVerified: true,
      joinedAt: new Date(),
    })
  }

  assertAccountUsable(user)
  user = (await updateLastLogin(String(user._id))) ?? user

  const payload = { userId: String(user._id), email: user.email, role: user.role }
  const token = signAccessToken(payload)
  const refreshToken = signRefreshToken({ userId: String(user._id) })

  await updateRefreshTokenHash(String(user._id), hashToken(refreshToken))
  await setCachedAuthProfile(String(user._id), toPlainProfile(user))

  return { user, token, refreshToken }
}
