import { Router } from 'express'
import { authMiddleware } from '@/middlewares/auth'
import * as userController from './user.controller'

const router = Router()

router.get('/profile', authMiddleware, userController.getProfile)
router.get('/saved', authMiddleware, userController.getSaved)
router.get('/history', authMiddleware, userController.getHistory)
router.delete('/history', authMiddleware, userController.clearHistory)
router.get('/stats', authMiddleware, userController.getStats)

router.put('/profile', authMiddleware, userController.updateProfile)
router.put('/preferences', authMiddleware, userController.updatePreferences)
router.put('/location', authMiddleware, userController.updateLocation)
router.put('/fcm-token', authMiddleware, userController.updateFcmToken)

router.get('/:id/profile', userController.getPublicProfile)

export default router
