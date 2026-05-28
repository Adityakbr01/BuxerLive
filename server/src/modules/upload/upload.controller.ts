import type { Request, Response } from 'express'
import { asyncHandler } from '@/middlewares/asyncHandler'
import { ApiResponse } from '@/utils/ApiResponse'
import { ApiError } from '@/utils/ApiError'
import * as imagekitService from '@/services/imagekit.service'

export const uploadSingleImage = asyncHandler(async (req: Request, res: Response) => {
  const file = req.file
  if (!file) {
    throw new ApiError({ statusCode: 400, message: 'No image file provided' })
  }

  const folder = (req.body.folder as string) || '/news'
  const result = await imagekitService.uploadImage(file.buffer, file.originalname, folder)

  return ApiResponse.success(res, {
    data: result,
    message: 'Image uploaded successfully',
  })
})

export const uploadMultipleImages = asyncHandler(async (req: Request, res: Response) => {
  const files = req.files as Express.Multer.File[]
  if (!files || files.length === 0) {
    throw new ApiError({ statusCode: 400, message: 'No image files provided' })
  }

  const folder = (req.body.folder as string) || '/news'
  const results = await Promise.all(
    files.map((f) => imagekitService.uploadImage(f.buffer, f.originalname, folder)),
  )

  return ApiResponse.success(res, {
    data: results,
    message: `${results.length} images uploaded successfully`,
  })
})

export const deleteUploadedImage = asyncHandler(async (req: Request, res: Response) => {
  const { fileId } = req.params
  if (!fileId) {
    throw new ApiError({ statusCode: 400, message: 'fileId is required' })
  }

  await imagekitService.deleteImage(fileId)
  return ApiResponse.success(res, { message: 'Image deleted successfully' })
})

export const getAuthParams = asyncHandler(async (_req: Request, res: Response) => {
  const params = imagekitService.getAuthenticationParameters()
  return ApiResponse.success(res, { data: params })
})
