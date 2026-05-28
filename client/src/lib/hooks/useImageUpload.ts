import { useState, useCallback } from 'react'
import * as ImagePicker from 'expo-image-picker'
import api from '@/lib/api'

const BASE = (process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5000').replace(/\/+$/, '')

type UploadState = {
  uploading: boolean
  url: string | null
  fileId: string | null
  error: string | null
}

export function useImageUpload() {
  const [state, setState] = useState<UploadState>({
    uploading: false,
    url: null,
    fileId: null,
    error: null,
  })

  const pickAndUpload = useCallback(async (folder = '/news') => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync()
    if (!permission.granted) {
      setState((s) => ({ ...s, error: 'Gallery permission is required' }))
      return null
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [16, 9],
      quality: 0.8,
    })

    if (result.canceled || !result.assets?.[0]) {
      return null
    }

    const asset = result.assets[0]
    setState({ uploading: true, url: null, fileId: null, error: null })

    try {
      const formData = new FormData()
      formData.append('image', {
        uri: asset.uri,
        type: asset.mimeType || 'image/jpeg',
        name: asset.fileName || `photo_${Date.now()}.jpg`,
      } as any)
      if (folder) formData.append('folder', folder)

      const { data } = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })

      const uploaded = data.data
      setState({ uploading: false, url: uploaded.url, fileId: uploaded.fileId, error: null })
      return uploaded
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Upload failed'
      setState({ uploading: false, url: null, fileId: null, error: msg })
      return null
    }
  }, [])

  const reset = useCallback(() => {
    setState({ uploading: false, url: null, fileId: null, error: null })
  }, [])

  return { ...state, pickAndUpload, reset }
}
