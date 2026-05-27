import { Router } from 'express'
import { authMiddleware } from '@/middlewares/auth'
import { adminMiddleware } from '@/middlewares/admin'
import * as userController from './user.controller'

const router = Router()

router.get('/', authMiddleware, adminMiddleware, userController.getUsersList)
router.put('/:id/ban', authMiddleware, adminMiddleware, userController.banUser)

export default router
