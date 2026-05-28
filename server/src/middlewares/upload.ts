import multer from 'multer'
import type { Request } from 'express'

const storage = multer.memoryStorage()

export const upload = multer({
  storage,
  fileFilter: (_req: Request, file: any, cb: (error: Error | null, accept: boolean) => void) => {
    const allowedMimes = [
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/avif',
      'image/gif',
    ]
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true)
    } else {
      cb(new Error(`Unsupported file type: ${file.mimetype}. Allowed: JPEG, PNG, WebP, AVIF, GIF`))
    }
  },
  limits: { fileSize: 10 * 1024 * 1024 },
})

export const uploadSingle = upload.single('image')
export const uploadMultiple = upload.array('images', 10)
