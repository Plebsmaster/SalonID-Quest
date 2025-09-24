import { NextRequest, NextResponse } from 'next/server'
import { uploadLogoFile, generateFolderName, checkStorageHealth } from '@/lib/supabase-storage'

const ALLOWED_TYPES = ['application/pdf', 'image/eps', 'application/postscript', 'application/illustrator']
const ALLOWED_EXTENSIONS = ['.pdf', '.ai', '.eps']
const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB

interface UploadRequest {
  email: string
  shopifyCustomerId?: string
  isShopifyCustomer?: boolean
  shopifyRegistrationComplete?: boolean
}

export async function POST(request: NextRequest) {
  console.log('[Upload API] Logo upload request received')

  try {
    // Check storage health first
    const healthCheck = await checkStorageHealth()
    if (!healthCheck.success) {
      console.error('[Upload API] Storage health check failed:', healthCheck.error)
      return NextResponse.json(
        { success: false, error: 'Storage service unavailable' },
        { status: 503 }
      )
    }

    // Parse multipart form data
    const formData = await request.formData()
    const file = formData.get('file') as File
    const requestData = formData.get('data') as string

    if (!file) {
      return NextResponse.json(
        { success: false, error: 'No file provided' },
        { status: 400 }
      )
    }

    if (!requestData) {
      return NextResponse.json(
        { success: false, error: 'No request data provided' },
        { status: 400 }
      )
    }

    let userData: UploadRequest
    try {
      userData = JSON.parse(requestData)
    } catch (error) {
      return NextResponse.json(
        { success: false, error: 'Invalid request data format' },
        { status: 400 }
      )
    }

    const { email, shopifyCustomerId, isShopifyCustomer, shopifyRegistrationComplete } = userData

    if (!email) {
      return NextResponse.json(
        { success: false, error: 'Email is required' },
        { status: 400 }
      )
    }

    // Validate file type
    const fileExtension = file.name.toLowerCase().split('.').pop()
    if (!fileExtension || !ALLOWED_EXTENSIONS.includes(`.${fileExtension}`)) {
      return NextResponse.json(
        { success: false, error: 'Invalid file type. Only AI, EPS, and PDF files are allowed.' },
        { status: 400 }
      )
    }

    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { 
          success: false, 
          error: `File too large. Maximum size is ${MAX_FILE_SIZE / 1024 / 1024}MB.` 
        },
        { status: 400 }
      )
    }

    // Determine folder name based on user status
    let folderName: string
    let isTemporary = false

    if (isShopifyCustomer && shopifyCustomerId) {
      // Existing Shopify customer - use permanent folder
      folderName = generateFolderName(email, shopifyCustomerId)
      console.log('[Upload API] Using permanent folder for existing customer:', folderName)
    } else if (shopifyRegistrationComplete && shopifyCustomerId) {
      // New customer who completed registration - use permanent folder
      folderName = generateFolderName(email, shopifyCustomerId)
      console.log('[Upload API] Using permanent folder for registered customer:', folderName)
    } else {
      // User hasn't completed registration yet - use temporary folder
      folderName = generateFolderName(email) // This creates temp folder
      isTemporary = true
      console.log('[Upload API] Using temporary folder:', folderName)
    }

    // Upload file to Supabase storage
    const uploadResult = await uploadLogoFile(file, folderName)

    if (!uploadResult.success) {
      console.error('[Upload API] Upload failed:', uploadResult.error)
      return NextResponse.json(
        { success: false, error: uploadResult.error || 'Upload failed' },
        { status: 500 }
      )
    }

    console.log('[Upload API] File uploaded successfully:', {
      fileName: file.name,
      fileSize: file.size,
      folderName,
      isTemporary,
      url: uploadResult.url
    })

    return NextResponse.json({
      success: true,
      data: {
        fileName: file.name,
        fileSize: file.size,
        url: uploadResult.url,
        folderName,
        isTemporary
      }
    })

  } catch (error: any) {
    console.error('[Upload API] Unexpected error:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  // Health check endpoint
  try {
    const healthCheck = await checkStorageHealth()
    
    return NextResponse.json({
      success: healthCheck.success,
      message: healthCheck.success ? 'Storage service is healthy' : 'Storage service is unavailable',
      error: healthCheck.error
    })
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: 'Health check failed' },
      { status: 500 }
    )
  }
}