import { NextRequest, NextResponse } from 'next/server'
import { migrateLogoFile, generateFolderName } from '@/lib/supabase-storage'

interface MigrationRequest {
  email: string
  tempFolderName: string
  newShopifyId: string
}

export async function POST(request: NextRequest) {
  console.log('[Migration API] Logo migration request received')

  try {
    const body = await request.json()
    const { email, tempFolderName, newShopifyId }: MigrationRequest = body

    // Validate required fields
    if (!email || !tempFolderName || !newShopifyId) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Missing required fields: email, tempFolderName, and newShopifyId are required' 
        },
        { status: 400 }
      )
    }

    console.log('[Migration API] Migration request:', {
      email,
      tempFolderName,
      newShopifyId,
      expectedNewFolder: generateFolderName(email, newShopifyId)
    })

    // Perform file migration
    const migrationResult = await migrateLogoFile(email, tempFolderName, newShopifyId)

    if (!migrationResult.success) {
      console.error('[Migration API] Migration failed:', migrationResult.error)
      return NextResponse.json(
        { success: false, error: migrationResult.error || 'Migration failed' },
        { status: 500 }
      )
    }

    console.log('[Migration API] Migration completed successfully:', {
      newUrl: migrationResult.newUrl,
      newFolderName: generateFolderName(email, newShopifyId)
    })

    return NextResponse.json({
      success: true,
      data: {
        newUrl: migrationResult.newUrl,
        newFolderName: generateFolderName(email, newShopifyId),
        migratedFrom: tempFolderName
      }
    })

  } catch (error: any) {
    console.error('[Migration API] Unexpected error:', error)
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    )
  }
}