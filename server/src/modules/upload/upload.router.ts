import { Router } from 'express'
import { authMiddleware } from '@/middlewares/auth'
import { adminMiddleware } from '@/middlewares/admin'
import { uploadSingle, uploadMultiple } from '@/middlewares/upload'
import * as uploadController from './upload.controller'

const router = Router()

router.get('/auth', authMiddleware, uploadController.getAuthParams)
router.post('/', authMiddleware, uploadSingle, uploadController.uploadSingleImage)
router.post('/multiple', authMiddleware, uploadMultiple, uploadController.uploadMultipleImages)
router.delete('/:fileId', authMiddleware, adminMiddleware, uploadController.deleteUploadedImage)

export default router
