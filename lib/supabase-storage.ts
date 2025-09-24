// Server-only storage utilities - DO NOT use on client side
import { createClient } from '@supabase/supabase-js'

// Initialize Supabase client for storage operations - SERVER ONLY
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error('Missing required Supabase environment variables')
}

export const supabaseStorage = createClient(supabaseUrl, supabaseServiceKey)

// Storage bucket name
export const STORAGE_BUCKET = 'salonid'

/**
 * Generate folder name based on user email and Shopify ID
 */
export function generateFolderName(email: string, shopifyId?: string): string {
  if (shopifyId) {
    return `${email}-${shopifyId}`
  }
  // Temporary folder for users without Shopify ID yet
  return `temp-${email}-${Date.now()}`
}

/**
 * Upload file to Supabase storage
 */
export async function uploadLogoFile(
  file: File, 
  folderName: string, 
  fileName?: string
): Promise<{ success: boolean; url?: string; error?: string }> {
  try {
    const fileExtension = file.name.split('.').pop()
    const uploadFileName = fileName || `logo.${fileExtension}`
    const filePath = `${folderName}/${uploadFileName}`

    console.log('[Storage] Uploading file:', { filePath, fileSize: file.size, fileType: file.type })

    // Upload file to Supabase storage
    const { data, error } = await supabaseStorage.storage
      .from(STORAGE_BUCKET)
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: true // Overwrite if file exists
      })

    if (error) {
      console.error('[Storage] Upload error:', error)
      return { success: false, error: error.message }
    }

    // Get public URL
    const { data: urlData } = supabaseStorage.storage
      .from(STORAGE_BUCKET)
      .getPublicUrl(filePath)

    console.log('[Storage] File uploaded successfully:', urlData.publicUrl)

    return {
      success: true,
      url: urlData.publicUrl
    }
  } catch (error: any) {
    console.error('[Storage] Upload exception:', error)
    return { success: false, error: error.message }
  }
}

/**
 * Move file from temp folder to permanent folder
 */
export async function migrateLogoFile(
  email: string,
  tempFolderName: string,
  newShopifyId: string
): Promise<{ success: boolean; newUrl?: string; error?: string }> {
  try {
    const newFolderName = generateFolderName(email, newShopifyId)
    
    // List files in temp folder
    const { data: files, error: listError } = await supabaseStorage.storage
      .from(STORAGE_BUCKET)
      .list(tempFolderName)

    if (listError || !files || files.length === 0) {
      console.error('[Storage] No files found in temp folder:', tempFolderName)
      return { success: false, error: 'No files found to migrate' }
    }

    // Assume first file is the logo (should only be one)
    const logoFile = files[0]
    const oldPath = `${tempFolderName}/${logoFile.name}`
    const newPath = `${newFolderName}/${logoFile.name}`

    console.log('[Storage] Migrating file:', { oldPath, newPath })

    // Copy file to new location
    const { error: copyError } = await supabaseStorage.storage
      .from(STORAGE_BUCKET)
      .copy(oldPath, newPath)

    if (copyError) {
      console.error('[Storage] Copy error:', copyError)
      return { success: false, error: copyError.message }
    }

    // Delete old file
    const { error: deleteError } = await supabaseStorage.storage
      .from(STORAGE_BUCKET)
      .remove([oldPath])

    if (deleteError) {
      console.warn('[Storage] Delete old file error:', deleteError)
      // Continue even if deletion fails
    }

    // Get public URL for new file
    const { data: urlData } = supabaseStorage.storage
      .from(STORAGE_BUCKET)
      .getPublicUrl(newPath)

    console.log('[Storage] File migrated successfully:', urlData.publicUrl)

    return {
      success: true,
      newUrl: urlData.publicUrl
    }
  } catch (error: any) {
    console.error('[Storage] Migration exception:', error)
    return { success: false, error: error.message }
  }
}

/**
 * Delete logo file from storage
 */
export async function deleteLogoFile(folderName: string): Promise<{ success: boolean; error?: string }> {
  try {
    // List files in folder
    const { data: files, error: listError } = await supabaseStorage.storage
      .from(STORAGE_BUCKET)
      .list(folderName)

    if (listError) {
      return { success: false, error: listError.message }
    }

    if (!files || files.length === 0) {
      return { success: true } // No files to delete
    }

    // Delete all files in folder
    const filesToDelete = files.map(file => `${folderName}/${file.name}`)
    
    const { error: deleteError } = await supabaseStorage.storage
      .from(STORAGE_BUCKET)
      .remove(filesToDelete)

    if (deleteError) {
      return { success: false, error: deleteError.message }
    }

    console.log('[Storage] Files deleted successfully:', filesToDelete)
    return { success: true }
  } catch (error: any) {
    console.error('[Storage] Delete exception:', error)
    return { success: false, error: error.message }
  }
}

/**
 * Check if storage bucket exists and is accessible
 */
export async function checkStorageHealth(): Promise<{ success: boolean; error?: string }> {
  try {
    const { data, error } = await supabaseStorage.storage.getBucket(STORAGE_BUCKET)
    
    if (error) {
      return { success: false, error: error.message }
    }

    return { success: true }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}