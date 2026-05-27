import { Router } from 'express'
import { authMiddleware } from '@/middlewares/auth'
import { rateLimit } from 'express-rate-limit'
import * as authController from './auth.controller'

const router = Router()

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 10, standardHeaders: true, legacyHeaders: false })

router.post('/google/mobile', authLimiter, authController.googleMobile)
router.post('/test-login', authController.testLogin)
router.post('/refresh', authLimiter, authController.refresh)
router.get('/me', authMiddleware, authController.me)
router.put('/profile', authMiddleware, authController.updateProfileHandler)
router.post('/logout', authMiddleware, authController.logout)
router.delete('/account', authMiddleware, authController.deleteAccount)

export default router
