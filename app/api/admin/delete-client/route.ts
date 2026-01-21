import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { createServiceRoleClient } from '@/lib/supabase/server'

const WEBDAV_URL = "https://webdav.hidrive.strato.com"

interface DeleteRequest {
  clientEmail: string
  shopifyCustomerId?: string
}

export async function POST(request: NextRequest) {
  console.log('[Delete Client] Request received')

  try {
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll()
          },
          setAll() {},
        },
      }
    )

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError || !user) {
      console.error('[Delete Client] Unauthorized: No authenticated user')
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const serviceSupabase = createServiceRoleClient()
    const { data: adminUser, error: adminError } = await serviceSupabase
      .from('admin_users')
      .select('id, email, is_active')
      .eq('email', user.email)
      .eq('is_active', true)
      .single()

    if (adminError || !adminUser) {
      console.error('[Delete Client] Forbidden: User is not an admin')
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      )
    }

    console.log('[Delete Client] Admin verified:', adminUser.email)

    const body: DeleteRequest = await request.json()
    const { clientEmail, shopifyCustomerId } = body

    if (!clientEmail) {
      return NextResponse.json(
        { error: 'Client email is required' },
        { status: 400 }
      )
    }

    console.log('[Delete Client] Deleting client:', clientEmail)

    const results = {
      design_responses: false,
      klantenbestand_open: false,
      klantenbestand: false,
      closed: false,
      webdav_folder: false,
      barcodes: false,
      clients: false
    }

    const { data: client, error: clientError } = await serviceSupabase
      .from('clients')
      .select('id, email, shopify_customer_id')
      .eq('email', clientEmail)
      .single()

    if (clientError || !client) {
      console.error('[Delete Client] Client not found:', clientError)
      return NextResponse.json(
        { error: 'Client not found' },
        { status: 404 }
      )
    }

    console.log('[Delete Client] Found client:', client.id)

    const { error: designError } = await serviceSupabase
      .from('design_responses')
      .delete()
      .eq('client_id', client.id)

    if (designError) {
      console.error('[Delete Client] Error deleting design_responses:', designError)
    } else {
      console.log('[Delete Client] Deleted design_responses')
      results.design_responses = true
    }

    const { error: klantenOpenError } = await serviceSupabase
      .from('klantenbestand_open')
      .delete()
      .eq('Email', clientEmail)

    if (klantenOpenError) {
      console.error('[Delete Client] Error deleting from klantenbestand_open:', klantenOpenError)
    } else {
      console.log('[Delete Client] Deleted from klantenbestand_open')
      results.klantenbestand_open = true
    }

    const { error: klantenError } = await serviceSupabase
      .from('klantenbestand')
      .delete()
      .eq('Email', clientEmail)

    if (klantenError) {
      console.error('[Delete Client] Error deleting from klantenbestand:', klantenError)
    } else {
      console.log('[Delete Client] Deleted from klantenbestand')
      results.klantenbestand = true
    }

    // Delete from Closed table (Email is NOT NULL, so we must delete rows)
    const { error: closedError } = await serviceSupabase
      .from('Closed')
      .delete()
      .eq('Email', clientEmail)

    if (closedError) {
      console.error('[Delete Client] Error deleting from Closed:', closedError)
    } else {
      console.log('[Delete Client] Deleted from Closed')
      results.closed = true
    }

    const { data: barcodeData, error: barcodeSelectError } = await serviceSupabase
      .from('Barcodes')
      .select('Barcode')
      .eq('Email', clientEmail)

    if (barcodeSelectError) {
      console.error('[Delete Client] Error selecting barcodes:', barcodeSelectError)
    } else if (barcodeData && barcodeData.length > 0) {
      const barcodeIds = barcodeData.map(b => b.Barcode)
      
      const { error: barcodeUpdateError } = await serviceSupabase
        .from('Barcodes')
        .update({
          Email: null,
          Product: null,
          Status: null,
          ID: null,
          Bedrijfsnaam: null,
          SKU: null,
          created_at: null,
          updated_at: null
        })
        .in('Barcode', barcodeIds)

      if (barcodeUpdateError) {
        console.error('[Delete Client] Error clearing barcodes:', barcodeUpdateError)
      } else {
        console.log('[Delete Client] Cleared', barcodeIds.length, 'barcodes')
        results.barcodes = true
      }
    } else {
      console.log('[Delete Client] No barcodes found for client')
      results.barcodes = true
    }

    const webdavUsername = process.env.WEBDAV_USERNAME
    const webdavPassword = process.env.WEBDAV_PASSWORD

    if (webdavUsername && webdavPassword) {
      const folderName = shopifyCustomerId || client.shopify_customer_id
        ? `${clientEmail} - ${shopifyCustomerId || client.shopify_customer_id}`
        : clientEmail
      
      const encodedFolderPath = `/SalonID/Graphic/Design/${encodeURIComponent(folderName)}/`
      const auth = Buffer.from(`${webdavUsername}:${webdavPassword}`).toString('base64')

      try {
        const deleteResponse = await fetch(`${WEBDAV_URL}${encodedFolderPath}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Basic ${auth}`
          }
        })

        if (deleteResponse.ok || deleteResponse.status === 404) {
          console.log('[Delete Client] WebDAV folder deleted or not found')
          results.webdav_folder = true
        } else {
          console.error('[Delete Client] Failed to delete WebDAV folder:', deleteResponse.status)
        }
      } catch (webdavError) {
        console.error('[Delete Client] WebDAV error:', webdavError)
      }
    } else {
      console.log('[Delete Client] WebDAV credentials not configured')
    }

    // Reset is_locked to allow client to fill out questionnaire again
    // Client record is preserved so they can restart the flow
    const { error: updateClientError } = await serviceSupabase
      .from('clients')
      .update({ is_locked: false })
      .eq('id', client.id)

    if (updateClientError) {
      console.error('[Delete Client] Error resetting is_locked:', updateClientError)
    } else {
      console.log('[Delete Client] Reset is_locked to false for client')
      results.clients = true
    }

    console.log('[Delete Client] Completed with results:', results)

    return NextResponse.json({
      success: true,
      message: 'Client deleted successfully',
      results
    })

  } catch (error) {
    console.error('[Delete Client] Error:', error)
    return NextResponse.json(
      { error: 'Failed to delete client', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
