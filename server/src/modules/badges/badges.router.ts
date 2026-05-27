import { Router } from 'express'
import { authMiddleware } from '@/middlewares/auth'
import * as badgesController from './badges.controller'

const router = Router()

router.get('/', badgesController.getAll)
router.get('/my', authMiddleware, badgesController.getMyBadges)
router.get('/leaderboard', badgesController.getLeaderboard)
router.get('/progress', authMiddleware, badgesController.getProgress)

export default router
