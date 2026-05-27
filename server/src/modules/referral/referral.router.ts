import { Router } from 'express'
import { authMiddleware } from '@/middlewares/auth'
import * as referralController from './referral.controller'

const router = Router()

router.get('/stats', authMiddleware, referralController.getStats)
router.get('/history', authMiddleware, referralController.getHistory)
router.post('/apply', authMiddleware, referralController.apply)
router.get('/leaderboard', referralController.getLeaderboard)

export default router
