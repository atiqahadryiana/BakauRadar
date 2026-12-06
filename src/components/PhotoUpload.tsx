'use client'

import React, { useState } from 'react'
import { Upload, Trash2, Image as ImageIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

interface PhotoUploadProps {
  onPhotosChange?: (files: File[]) => void
  maxFiles?: number
  maxSizeMB?: number
  className?: string
}

export function PhotoUpload({
  onPhotosChange,
  maxFiles = 5,
  maxSizeMB = 10,
  className,
}: PhotoUploadProps) {
  const [photos, setPhotos] = useState<File[]>([])
  const [previews, setPreviews] = useState<string[]>([])
  const [error, setError] = useState<string>('')

  const readFileAsDataUrl = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          resolve(reader.result)
        } else {
          reject(new Error(`Failed to read "${file.name}"`))
        }
      }
      reader.onerror = () => reject(new Error(`Failed to read "${file.name}"`))
      reader.readAsDataURL(file)
    })

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    e.target.value = ''
    setError('')

    // Validate number of files
    if (photos.length + files.length > maxFiles) {
      setError(`Maximum ${maxFiles} photos allowed`)
      return
    }

    // Validate file sizes and types
    const validFiles: File[] = []
    for (const file of files) {
      if (file.size > maxSizeMB * 1024 * 1024) {
        setError(`File "${file.name}" exceeds ${maxSizeMB}MB limit`)
        continue
      }
      if (!file.type.startsWith('image/')) {
        setError(`"${file.name}" is not an image file`)
        continue
      }
      validFiles.push(file)
    }

    if (validFiles.length === 0) return

    try {
      const newPreviews = await Promise.all(validFiles.map(readFileAsDataUrl))
      const updatedPhotos = [...photos, ...validFiles]
      setPreviews((prev) => [...prev, ...newPreviews])
      setPhotos(updatedPhotos)
      onPhotosChange?.(updatedPhotos)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load photo preview')
    }
  }

  const removePhoto = (index: number) => {
    const newPhotos = photos.filter((_, i) => i !== index)
    const newPreviews = previews.filter((_, i) => i !== index)
    setPhotos(newPhotos)
    setPreviews(newPreviews)
    setError('')
    onPhotosChange?.(newPhotos)
  }

  return (
    <div className={cn('space-y-4', className)}>
      {/* Upload Area */}
      <div className="token-bg-surface-2 border-2 border-dashed token-border-default rounded-lg p-6 text-center hover:border-[var(--color-primary)] token-transition-colors">
        <input
          type="file"
          multiple
          accept="image/*"
          capture="environment"
          onChange={handleFileSelect}
          disabled={photos.length >= maxFiles}
          className="hidden"
          id="photo-upload"
        />
        <label
          htmlFor="photo-upload"
          className={cn(
            'cursor-pointer flex flex-col items-center gap-2',
            photos.length >= maxFiles && 'opacity-50 cursor-not-allowed'
          )}
        >
          <Upload className="w-8 h-8 token-text-primary" />
          <div>
            <p className="font-medium token-text-primary">Drag & drop or click to upload</p>
            <p className="text-xs token-text-muted mt-1">
              Up to {maxFiles} photos, max {maxSizeMB} MB each
            </p>
          </div>
        </label>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 px-3 py-2 rounded text-sm">
          {error}
        </div>
      )}

      {/* Photo Previews */}
      {previews.length > 0 && (
        <div>
          <p className="text-sm font-medium token-text-primary mb-2">
            Uploaded Photos ({previews.length})
          </p>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {previews.map((preview, index) => (
              <div key={index} className="relative group">
                <img
                  src={preview}
                  alt={`Photo ${index + 1}`}
                  className="w-full h-24 object-cover rounded-lg border token-border-default"
                />
                <button
                  type="button"
                  aria-label={`Remove photo ${index + 1}`}
                  onClick={() => removePhoto(index)}
                  className="absolute top-1 right-1 bg-red-500 hover:bg-red-600 text-white p-1 rounded opacity-0 group-hover:opacity-100 token-transition-all"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <p className="text-xs token-text-muted mt-1 truncate">
                  {photos[index]?.name || 'Photo'}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Info Text */}
      <p className="text-xs token-text-muted">
        Photos will be securely stored in Supabase. Mobile camera capture supported.
      </p>
    </div>
  )
}

export default PhotoUpload
