import User from '@/modules/user/user.model'
import type { IUser } from '@/modules/user/user.model'

export async function findUserByGoogleId(googleId: string) {
  return User.findOne({ googleId })
}

export async function createUser(data: Partial<IUser>) {
  return User.create(data)
}

export async function findUserById(id: string) {
  return User.findById(id).select('-googleId')
}

export async function updateLastLogin(id: string) {
  return User.findByIdAndUpdate(id, { lastLogin: new Date() }, { new: true })
}

export async function deleteUserAccount(id: string) {
  return User.findByIdAndUpdate(id, { isActive: false, isBanned: true }, { new: true })
}
