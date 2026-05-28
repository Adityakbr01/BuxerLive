import User from '@/modules/user/user.model'
import type { IUser } from '@/modules/user/user.model'

const AUTH_PROFILE_SELECT =
  '_id name email avatar username bio phone role location preferredCategories preferredLanguage isVerified wallet referral stats streak points level isActive isBanned joinedAt lastLogin createdAt updatedAt'

export async function findUserByGoogleId(googleId: string) {
  return User.findOne({ googleId })
}

export async function createUser(data: Partial<IUser>) {
  return User.create(data)
}

export async function findUserById(id: string) {
  return User.findById(id).select(AUTH_PROFILE_SELECT)
}

export async function findUserByIdWithHash(id: string) {
  return User.findById(id).select('email role isActive isBanned +refreshTokenHash')
}

export async function updateLastLogin(id: string) {
  return User.findByIdAndUpdate(id, { lastLogin: new Date() }, { returnDocument: 'after' })
}

export async function updateRefreshTokenHash(id: string, hash: string) {
  return User.findByIdAndUpdate(id, { refreshTokenHash: hash }, { returnDocument: 'after' })
}

export async function clearRefreshTokenHash(id: string) {
  return User.findByIdAndUpdate(id, { $unset: { refreshTokenHash: '' } }, { returnDocument: 'after' })
}

export async function deleteUserAccount(id: string) {
  return User.findByIdAndUpdate(
    id,
    { $set: { isActive: false, isBanned: true }, $unset: { refreshTokenHash: '' } },
    { returnDocument: 'after' },
  )
}

export async function updateUserProfile(id: string, data: Partial<IUser>) {
  const allowed = ['name', 'username', 'bio', 'phone', 'location', 'preferredCategories', 'preferredLanguage', 'avatar']
  const update: Record<string, unknown> = {}
  for (const key of allowed) {
    if (key in data) {
      (update as any)[key] = (data as any)[key]
    }
  }
  return User.findByIdAndUpdate(id, update, { returnDocument: 'after' }).select(AUTH_PROFILE_SELECT)
}
