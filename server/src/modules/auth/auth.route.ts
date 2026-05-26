import { Router } from 'express'
import { authMiddleware } from '@/middlewares/auth'
import { rateLimit } from 'express-rate-limit'
import * as authController from './auth.controller'

const router = Router()

const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 10, standardHeaders: true, legacyHeaders: false })

router.get('/google', authLimiter, authController.googleAuth)
router.get('/google/callback', authLimiter, authController.googleCallback)
router.post('/google/mobile', authLimiter, authController.googleMobile)
router.post('/refresh', authLimiter, authController.refresh)
router.get('/me', authMiddleware, authController.me)
router.post('/logout', authMiddleware, authController.logout)
router.delete('/account', authMiddleware, authController.deleteAccount)

export default router
