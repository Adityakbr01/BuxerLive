import { Router } from 'express'
import { authMiddleware } from '@/middlewares/auth'
import * as commentsController from './comments.controller'

const router = Router()

router.get('/news/:newsId', commentsController.getComments)
router.post('/news/:newsId', authMiddleware, commentsController.addComment)
router.put('/:id', authMiddleware, commentsController.editComment)
router.delete('/:id', authMiddleware, commentsController.deleteComment)
router.post('/:id/like', authMiddleware, commentsController.likeComment)
router.post('/:id/report', authMiddleware, commentsController.reportComment)

export default router
