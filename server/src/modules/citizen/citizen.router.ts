import { Router } from 'express'
import { authMiddleware } from '@/middlewares/auth'
import { adminMiddleware } from '@/middlewares/admin'
import * as citizenController from './citizen.controller'

const router = Router()
const adminRouter = Router({ mergeParams: true })

router.post('/submit', authMiddleware, citizenController.submit)
router.get('/my-submissions', authMiddleware, citizenController.getMySubmissions)
router.get('/submission/:id', authMiddleware, citizenController.getDetails)

// Admin paths
adminRouter.get('/pending', authMiddleware, adminMiddleware, citizenController.adminGetPending)
adminRouter.get('/submission/:id', authMiddleware, adminMiddleware, citizenController.adminGetDetails)
adminRouter.put('/submission/:id/review', authMiddleware, adminMiddleware, citizenController.adminReview)

export { adminRouter }
export default router
