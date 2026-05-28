import ENV from '@/configs/ENV'
import { ImageKit, toFile } from '@imagekit/nodejs'

const imagekit = new ImageKit({
  privateKey: ENV.IMAGEKIT_PRIVATE_KEY!,
  urlEndpoint: ENV.IMAGEKIT_URL_ENDPOINT!,
  publicKey: ENV.IMAGEKIT_PUBLIC_KEY!,
})

export async function uploadImage(
  file: Buffer | string,
  fileName: string,
  folder = '/news',
): Promise<{ url: string; fileId: string; thumbnailUrl?: string }> {
  const uploadFile = file instanceof Buffer ? await toFile(file, fileName) : file
  const result = await imagekit.files.upload({
    file: uploadFile,
    fileName,
    folder,
    useUniqueFileName: true,
  })
  return {
    url: result.url!,
    fileId: result.fileId!,
    thumbnailUrl: result.thumbnailUrl,
  }
}

export async function deleteImage(fileId: string): Promise<void> {
  await imagekit.files.delete(fileId)
}

export function getImageUrl(path: string, queryParams?: Record<string, string>): string {
  return imagekit.helper.buildSrc({
    src: path,
    urlEndpoint: ENV.IMAGEKIT_URL_ENDPOINT!,
    transformationPosition: 'query',
    ...(queryParams ? { queryParameters: queryParams } : {}),
  })
}

export function getAuthenticationParameters(token?: string, expire?: number) {
  return imagekit.helper.getAuthenticationParameters(token, expire)
}

export { imagekit }
