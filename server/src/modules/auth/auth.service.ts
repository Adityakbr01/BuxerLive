import { signAccessToken, signRefreshToken, verifyRefreshToken } from '@/utils/jwt'
import { findUserByGoogleId, createUser, findUserById, updateLastLogin } from './auth.dao'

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

  return { user, token, refreshToken }
}

export async function refreshTokens(refreshToken: string) {
  const decoded = verifyRefreshToken(refreshToken)
  const user = await findUserById(decoded.userId)
  if (!user) {
    throw new Error('User not found')
  }

  const payload = { userId: String(user._id), email: user.email, role: user.role }
  const newToken = signAccessToken(payload)
  const newRefreshToken = signRefreshToken({ userId: String(user._id) })

  return { token: newToken, refreshToken: newRefreshToken }
}

export async function getProfile(userId: string) {
  const user = await findUserById(userId)
  if (!user) {
    throw new Error('User not found')
  }
  return user
}
