import { Router } from 'express'
import { authMiddleware } from '@/middlewares/auth'
import { superAdminMiddleware } from '@/middlewares/superadmin'
import * as pollsController from './polls.controller'

const router = Router()
const adminRouter = Router({ mergeParams: true })

router.get('/active', pollsController.getActive)
router.get('/:id/results', pollsController.getResults)
router.post('/:id/vote', authMiddleware, pollsController.vote)

// Super Admin paths
adminRouter.get('/all-polls', authMiddleware, superAdminMiddleware, pollsController.getAllPolls)
adminRouter.get('/:id', authMiddleware, superAdminMiddleware, pollsController.getPoll)
adminRouter.post('/', authMiddleware, superAdminMiddleware, pollsController.create)
adminRouter.put('/:id', authMiddleware, superAdminMiddleware, pollsController.update)
adminRouter.delete('/:id', authMiddleware, superAdminMiddleware, pollsController.remove)

export { adminRouter }
export default router
