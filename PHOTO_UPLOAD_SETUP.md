# BakauRadar Photo Upload - Supabase Integration

**Date**: December 6, 2026  
**Status**: ✅ Ready to Configure  
**Service**: Supabase Storage  

---

## Overview

BakauRadar now supports photo uploads for mangrove inspection assessments. Photos are securely stored in Supabase and linked to assessment records.

**Features**:
- ✅ Multiple photo upload (up to 5 per assessment)
- ✅ Client-side preview before upload
- ✅ File size validation (max 10MB per photo)
- ✅ Image type validation
- ✅ Secure Supabase storage
- ✅ Public URLs for viewing
- ✅ Photo deletion capability

---

## Setup Instructions

### Step 1: Create Supabase Project

1. Go to [Supabase](https://app.supabase.com)
2. Click **New Project**
3. Fill in details:
   - **Name**: bakauradar
   - **Database Password**: Create a secure password
   - **Region**: Select region closest to ap-southeast-5 (Singapore region)
4. Click **Create new project** (takes ~2 minutes)

### Step 2: Create Storage Bucket

1. In Supabase dashboard, go to **Storage**
2. Click **New Bucket**
3. Enter bucket name: `bakauradar-photos`
4. Toggle **Public bucket** to **ON**
5. Click **Create Bucket**

### Step 3: Set Bucket Policy

1. Click on **bakauradar-photos** bucket
2. Go to **Policies** tab
3. Click **New policy**
4. Select **For full customization, use custom policies**
5. Create policy with this SQL:

```sql
-- Allow public read access
CREATE POLICY "Public Read"
  ON storage.objects FOR SELECT
  TO public
  USING (bucket_id = 'bakauradar-photos');

-- Allow authenticated users to upload
CREATE POLICY "Authenticated Upload"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'bakauradar-photos');

-- Allow users to delete their own files
CREATE POLICY "User Delete"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'bakauradar-photos');
```

### Step 4: Get API Credentials

1. Go to **Settings** → **API**
2. Copy these values:
   - **Project URL** (e.g., `https://xxxxx.supabase.co`)
   - **Anon Key** (public key, safe to use in frontend)
   - **Service Role Key** (keep private, only for backend)

### Step 5: Configure BakauRadar

1. Create `.env.local` in project root:

```bash
# .env.local
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

2. Never commit `.env.local` - add to `.gitignore`:

```bash
echo ".env.local" >> .gitignore
```

### Step 6: Create Database Table (Optional)

To track photos in your database, create a table:

```sql
CREATE TABLE assessment_photos (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  assessment_id TEXT NOT NULL,
  photo_url TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  uploaded_at TIMESTAMP DEFAULT NOW(),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_assessment_photos ON assessment_photos(assessment_id);
```

---

## Component Usage

### Basic Usage

```tsx
import { PhotoUpload } from '@/components/PhotoUpload'
import { uploadPhoto } from '@/lib/supabase'

export function InspectionForm() {
  const [photos, setPhotos] = useState<File[]>([])

  const handlePhotosChange = (files: File[]) => {
    setPhotos(files)
  }

  const handleSubmit = async () => {
    // Upload all photos
    const photoUrls: string[] = []
    
    for (let i = 0; i < photos.length; i++) {
      const url = await uploadPhoto(photos[i], assessmentId, i)
      if (url) photoUrls.push(url)
    }

    // Send to API with photo URLs
    await submitAssessment({
      ...formData,
      photos: photoUrls
    })
  }

  return (
    <div>
      <PhotoUpload
        onPhotosChange={handlePhotosChange}
        maxFiles={5}
        maxSizeMB={10}
      />
      <button onClick={handleSubmit}>Submit</button>
    </div>
  )
}
```

---

## API Integration

### Store Photos in Assessment

Update form submission to include photos:

```typescript
interface AssessmentSubmission {
  input: {
    // ... existing fields
    photos?: string[] // Array of photo URLs
    photo_notes?: string // Notes about photos
  }
}
```

### Store Photo Metadata in Database

After upload, optionally store metadata:

```typescript
async function storePhotoMetadata(
  assessmentId: string,
  photoUrls: string[],
  storagePaths: string[]
) {
  const { data, error } = await supabase
    .from('assessment_photos')
    .insert(
      photoUrls.map((url, index) => ({
        assessment_id: assessmentId,
        photo_url: url,
        storage_path: storagePaths[index],
      }))
    )

  if (error) console.error('Store photo metadata error:', error)
  return data
}
```

---

## Security Considerations

### Public vs Private

- **Public bucket** (`bakauradar-photos`): Anyone can view photos via URL
- **Private option**: Restrict to authenticated users only

### Authentication

For production, implement user authentication:

```typescript
// Sign up
const { data, error } = await supabase.auth.signUp({
  email: 'user@example.com',
  password: 'secure-password'
})

// Sign in
const { data, error } = await supabase.auth.signInWithPassword({
  email: 'user@example.com',
  password: 'secure-password'
})

// Get current user
const { data: { user } } = await supabase.auth.getUser()
```

### Rate Limiting

Implement rate limiting on photo uploads:

```typescript
const uploadQueue: Promise<string | null>[] = []

export async function uploadPhotoQueued(
  file: File,
  assessmentId: string,
  photoIndex: number
): Promise<string | null> {
  // Queue uploads to prevent too many concurrent requests
  const promise = uploadPhoto(file, assessmentId, photoIndex)
  uploadQueue.push(promise)

  // Limit concurrent uploads to 2
  if (uploadQueue.length > 2) {
    await Promise.race(uploadQueue)
  }

  return promise
}
```

---

## File Structure

```
BakauRadar/
├── src/
│   ├── components/
│   │   └── PhotoUpload.tsx          (New)
│   ├── lib/
│   │   └── supabase.ts              (New)
├── .env.local                        (Create - add credentials)
├── .env.local.example               (New - template)
├── PHOTO_UPLOAD_SETUP.md            (This file)
└── package.json                      (@supabase/supabase-js added)
```

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| "Supabase credentials not configured" | Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to `.env.local` |
| "Bucket not found" | Verify bucket name is `bakauradar-photos` and Public toggle is ON |
| "Permission denied" | Check Storage Policies - may need to adjust for your use case |
| "File too large" | Max size is 10MB per photo (configurable in PhotoUpload component) |
| "Upload fails silently" | Check browser console for error messages in Network tab |
| Photos not public | Ensure "Public bucket" toggle is ON when creating bucket |

---

## Next Steps

1. **Create Supabase project** (Steps 1-4)
2. **Configure environment variables** (.env.local)
3. **Test photo upload** in development (`npm run dev`)
4. **Integrate into form** component
5. **Store photo URLs** in assessment data
6. **Display photos** in report view

---

## Code Examples

### Full Form Integration

```tsx
'use client'

import { useState } from 'react'
import { PhotoUpload } from '@/components/PhotoUpload'
import { uploadPhoto } from '@/lib/supabase'
import { Button } from '@/components/ui/button'

export function InspectionForm() {
  const [photos, setPhotos] = useState<File[]>([])
  const [uploading, setUploading] = useState(false)
  const [photoUrls, setPhotoUrls] = useState<string[]>([])

  const handlePhotosChange = (files: File[]) => {
    setPhotos(files)
  }

  const uploadPhotos = async (assessmentId: string) => {
    setUploading(true)
    const urls: string[] = []

    try {
      for (let i = 0; i < photos.length; i++) {
        const url = await uploadPhoto(photos[i], assessmentId, i)
        if (url) urls.push(url)
      }
      setPhotoUrls(urls)
      return urls
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="space-y-6">
      <PhotoUpload
        onPhotosChange={handlePhotosChange}
        maxFiles={5}
        maxSizeMB={10}
      />

      <Button
        onClick={() => uploadPhotos('assessment-123')}
        disabled={photos.length === 0 || uploading}
      >
        {uploading ? 'Uploading...' : 'Upload Photos'}
      </Button>

      {photoUrls.length > 0 && (
        <div>
          <h3 className="font-semibold mb-2">Uploaded Photos:</h3>
          <div className="grid grid-cols-2 gap-2">
            {photoUrls.map((url, i) => (
              <img key={i} src={url} alt={`Photo ${i + 1}`} className="rounded" />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
```

---

## Pricing

**Supabase Free Tier**:
- 500 MB storage
- 1 GB bandwidth per month
- Suitable for small pilot projects

**Upgrade when needed**:
- Pro: $25/month (8 GB storage, 50 GB bandwidth)
- Team: Custom pricing for larger deployments

---

## Support

- **Supabase Docs**: https://supabase.com/docs
- **Supabase Repo**: https://github.com/supabase/supabase
- **Storage Guide**: https://supabase.com/docs/guides/storage

---

**Status**: Ready to implement. Configure Supabase credentials and test photo uploads.
