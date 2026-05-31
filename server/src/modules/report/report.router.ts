import { Router } from 'express'
import { authMiddleware, optionalAuth } from '@/middlewares/auth'
import { adminMiddleware } from '@/middlewares/admin'
import * as reportController from './report.controller'

const router = Router()
const adminRouter = Router({ mergeParams: true })

// Public / optional auth
router.get('/', optionalAuth, reportController.getReports)
router.get('/trending', optionalAuth, reportController.getTrendingReports)
router.get('/nearby', optionalAuth, reportController.getNearbyReports)
router.get('/district/:district', optionalAuth, reportController.getReportsByDistrict)
router.get('/my-reports', authMiddleware, reportController.getMyReports)
router.get('/following', authMiddleware, reportController.getFollowedReports)
router.get('/:id', optionalAuth, reportController.getReportById)
router.get('/:id/timeline', reportController.getTimeline)
router.get('/:id/thread', optionalAuth, reportController.getThread)

// Auth required
router.post('/', authMiddleware, reportController.createReport)
router.put('/:id', authMiddleware, reportController.updateReport)
router.delete('/:id', authMiddleware, reportController.deleteReport)
router.post('/:id/upvote', authMiddleware, reportController.toggleUpvote)
router.post('/:id/downvote', authMiddleware, reportController.toggleDownvote)
router.post('/:id/verify', authMiddleware, reportController.toggleVerify)
router.put('/:id/status', authMiddleware, reportController.updateStatus)
router.post('/:id/updates', authMiddleware, reportController.addUpdatePhoto)
router.post('/:id/follow', authMiddleware, reportController.toggleFollow)
router.post('/:id/thread', authMiddleware, reportController.addComment)
router.put('/thread/:commentId', authMiddleware, reportController.editComment)
router.delete('/thread/:commentId', authMiddleware, reportController.deleteComment)
router.post('/thread/:commentId/like', authMiddleware, reportController.toggleCommentLike)

// Admin
adminRouter.get('/', authMiddleware, adminMiddleware, reportController.adminGetAllReports)
adminRouter.put('/:id/status', authMiddleware, adminMiddleware, reportController.adminUpdateStatus)
adminRouter.delete('/:id', authMiddleware, adminMiddleware, reportController.adminDeleteReport)
adminRouter.put('/:id/verify', authMiddleware, adminMiddleware, reportController.adminSetVerification)
adminRouter.post('/:id/convert-news', authMiddleware, adminMiddleware, reportController.adminConvertToNews)

export { adminRouter }
export default router
