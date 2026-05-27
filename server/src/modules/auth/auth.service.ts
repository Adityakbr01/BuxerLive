import crypto from 'crypto'
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '@/utils/jwt'
import { ApiError } from '@/utils/ApiError'
import User from '@/modules/user/user.model'
import {
  findUserByGoogleId, createUser, findUserById, findUserByIdWithHash,
  updateLastLogin, updateRefreshTokenHash, clearRefreshTokenHash,
  updateUserProfile,
} from './auth.dao'

function hashToken(token: string) {
  return crypto.createHash('sha256').update(token).digest('hex')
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

  await updateLastLogin(String(user._id))

  const payload = { userId: String(user._id), email: user.email, role: user.role }
  const token = signAccessToken(payload)
  const refreshToken = signRefreshToken({ userId: String(user._id) })

  await updateRefreshTokenHash(String(user._id), hashToken(refreshToken))

  return { user, token, refreshToken }
}

export async function refreshTokens(refreshToken: string) {
  const decoded = verifyRefreshToken(refreshToken)
  const user = await findUserByIdWithHash(decoded.userId)
  if (!user) {
    throw new ApiError({ statusCode: 404, message: 'User not found' })
  }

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
  const user = await findUserById(userId)
  if (!user) {
    throw new ApiError({ statusCode: 404, message: 'User not found' })
  }
  return user
}

export async function updateProfile(userId: string, data: Record<string, unknown>) {
  const user = await updateUserProfile(userId, data)
  if (!user) {
    throw new ApiError({ statusCode: 404, message: 'User not found' })
  }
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

  await updateLastLogin(String(user._id))

  const payload = { userId: String(user._id), email: user.email, role: user.role }
  const token = signAccessToken(payload)
  const refreshToken = signRefreshToken({ userId: String(user._id) })

  await updateRefreshTokenHash(String(user._id), hashToken(refreshToken))

  return { user, token, refreshToken }
}
