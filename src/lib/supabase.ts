import { createClient, type SupabaseClient } from '@supabase/supabase-js'

// Initialize Supabase client safely (only when credentials are configured)
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY)

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null

function getSupabaseClient(): SupabaseClient | null {
  if (!supabase) {
    console.warn(
      'Supabase credentials not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local'
    )
  }
  return supabase
}

// Upload photo to Supabase Storage
export async function uploadPhoto(
  file: File,
  assessmentId: string,
  photoIndex: number
): Promise<string | null> {
  const client = getSupabaseClient()
  if (!client) return null

  try {
    // Generate unique filename
    const timestamp = Date.now()
    const filename = `${assessmentId}-photo-${photoIndex}-${timestamp}`
    const path = `assessments/${assessmentId}/${filename}`

    // Upload to Supabase Storage
    const { error } = await client.storage
      .from('bakauradar-photos')
      .upload(path, file, {
        cacheControl: '3600',
        upsert: false,
      })

    if (error) {
      console.error('Photo upload error:', error)
      return null
    }

    // Get public URL
    const { data: publicData } = client.storage
      .from('bakauradar-photos')
      .getPublicUrl(path)

    return publicData?.publicUrl || null
  } catch (err) {
    console.error('Photo upload exception:', err)
    return null
  }
}

// Delete photo from Supabase Storage
export async function deletePhoto(photoUrl: string): Promise<boolean> {
  const client = getSupabaseClient()
  if (!client) return false

  try {
    // Extract path from URL
    const rawPath = photoUrl.split('/bakauradar-photos/')[1]
    if (!rawPath) return false
    const path = decodeURIComponent(rawPath.split('?')[0])

    const { error } = await client.storage
      .from('bakauradar-photos')
      .remove([path])

    return !error
  } catch (err) {
    console.error('Photo delete exception:', err)
    return false
  }
}

// Get assessment photos
export async function getAssessmentPhotos(assessmentId: string): Promise<string[]> {
  const client = getSupabaseClient()
  if (!client) return []

  try {
    const { data, error } = await client.storage
      .from('bakauradar-photos')
      .list(`assessments/${assessmentId}`, {
        limit: 100,
        offset: 0,
        sortBy: { column: 'name', order: 'asc' },
      })

    if (error) {
      console.error('Get photos error:', error)
      return []
    }

    return (data || []).map((file) => {
      const { data: publicData } = client.storage
        .from('bakauradar-photos')
        .getPublicUrl(`assessments/${assessmentId}/${file.name}`)
      return publicData?.publicUrl || ''
    })
  } catch (err) {
    console.error('Get photos exception:', err)
    return []
  }
}

export default supabase
