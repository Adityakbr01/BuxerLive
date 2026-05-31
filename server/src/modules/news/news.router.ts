import { Router } from 'express'
import { authMiddleware, optionalAuth } from '@/middlewares/auth'
import { adminMiddleware } from '@/middlewares/admin'
import * as newsController from './news.controller'

const router = Router()
const adminRouter = Router({ mergeParams: true })

router.get('/', optionalAuth, newsController.getAll)
router.get('/breaking', optionalAuth, newsController.getBreaking)
router.get('/trending', optionalAuth, newsController.getTrending)
router.get('/featured', optionalAuth, newsController.getFeatured)
router.get('/for-you', authMiddleware, newsController.getForYou)
router.get('/slug/:slug', optionalAuth, newsController.getBySlug)
router.get('/category/:slug', optionalAuth, newsController.getByCategory)
router.get('/location/:district', optionalAuth, newsController.getByLocation)
router.get('/tag/:tag', optionalAuth, newsController.getByTag)
router.get('/:id', optionalAuth, newsController.getById)
router.get('/:id/related', optionalAuth, newsController.getRelated)
router.get('/:id/live', newsController.getLiveUpdates)
router.post('/:id/view', authMiddleware, newsController.trackView)
router.post('/:id/like', authMiddleware, newsController.toggleLike)
router.post('/:id/share', authMiddleware, newsController.trackShare)
router.post('/:id/save', authMiddleware, newsController.toggleSave)

adminRouter.get('/all-news', authMiddleware, adminMiddleware, newsController.getAllAdmin)
adminRouter.post('/', authMiddleware, adminMiddleware, newsController.create)
adminRouter.put('/:id', authMiddleware, adminMiddleware, newsController.update)
adminRouter.delete('/:id', authMiddleware, adminMiddleware, newsController.remove)
adminRouter.put('/:id/publish', authMiddleware, adminMiddleware, newsController.togglePublish)
adminRouter.put('/:id/breaking', authMiddleware, adminMiddleware, newsController.toggleBreaking)
adminRouter.put('/:id/featured', authMiddleware, adminMiddleware, newsController.toggleFeatured)
adminRouter.post('/:id/live', authMiddleware, adminMiddleware, newsController.addLiveUpdate)

export { adminRouter }
export default router
