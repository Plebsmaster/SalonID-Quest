import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { createServiceRoleClient } from '@/lib/supabase/server'

const WEBDAV_URL = "https://webdav.hidrive.strato.com"

interface UnlockRequest {
  clientEmail: string
  shopifyCustomerId?: string
}

export async function POST(request: NextRequest) {
  console.log('[Unlock Client] Request received')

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
      console.error('[Unlock Client] Unauthorized: No authenticated user')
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
      console.error('[Unlock Client] Forbidden: User is not an admin')
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      )
    }

    console.log('[Unlock Client] Admin verified:', adminUser.email)

    const body: UnlockRequest = await request.json()
    const { clientEmail, shopifyCustomerId } = body

    if (!clientEmail) {
      return NextResponse.json(
        { error: 'Client email is required' },
        { status: 400 }
      )
    }

    console.log('[Unlock Client] Unlocking client:', clientEmail)

    const results = {
      design_responses: false,
      klantenbestand: false,
      closed: false,
      webdav_folder: false,
      approved_files: false,
      barcodes: false,
      clients: false
    }

    const { data: client, error: clientError } = await serviceSupabase
      .from('clients')
      .select('id, email, shopify_customer_id')
      .eq('email', clientEmail)
      .single()

    if (clientError || !client) {
      console.error('[Unlock Client] Client not found:', clientError)
      return NextResponse.json(
        { error: 'Client not found' },
        { status: 404 }
      )
    }

    console.log('[Unlock Client] Found client:', client.id)

    const { error: designError } = await serviceSupabase
      .from('design_responses')
      .update({
        status: 'unlocked',
        done: false,
        design_email_sent: false,
        design_status: 'pending_design'
      })
      .eq('client_id', client.id)

    if (designError) {
      console.error('[Unlock Client] Error updating design_responses:', designError)
    } else {
      console.log('[Unlock Client] Updated design_responses')
      results.design_responses = true
    }

    const { error: klantenError } = await serviceSupabase
      .from('Klantenbestand')
      .delete()
      .eq('Email', clientEmail)

    if (klantenError) {
      console.error('[Unlock Client] Error deleting from Klantenbestand:', klantenError)
    } else {
      console.log('[Unlock Client] Deleted from Klantenbestand')
      results.klantenbestand = true
    }

    const { error: closedError } = await serviceSupabase
      .from('Closed')
      .delete()
      .eq('Email', clientEmail)

    if (closedError) {
      console.error('[Unlock Client] Error deleting from Closed:', closedError)
    } else {
      console.log('[Unlock Client] Deleted from Closed')
      results.closed = true
    }

    const { data: barcodeData, error: barcodeSelectError } = await serviceSupabase
      .from('Barcodes')
      .select('Barcode')
      .eq('Email', clientEmail)

    if (barcodeSelectError) {
      console.error('[Unlock Client] Error selecting barcodes:', barcodeSelectError)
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
        console.error('[Unlock Client] Error clearing barcodes:', barcodeUpdateError)
      } else {
        console.log('[Unlock Client] Cleared', barcodeIds.length, 'barcodes')
        results.barcodes = true
      }
    } else {
      console.log('[Unlock Client] No barcodes found for client')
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
        const folderAbort = new AbortController()
        const folderTimeout = setTimeout(() => folderAbort.abort(), 8000)
        try {
          const deleteResponse = await fetch(`${WEBDAV_URL}${encodedFolderPath}`, {
            method: 'DELETE',
            headers: {
              'Authorization': `Basic ${auth}`
            },
            signal: folderAbort.signal
          })
          if (deleteResponse.ok || deleteResponse.status === 404) {
            console.log('[Unlock Client] WebDAV folder deleted or not found')
            results.webdav_folder = true
          } else {
            console.error('[Unlock Client] Failed to delete WebDAV folder:', deleteResponse.status)
          }
        } finally {
          clearTimeout(folderTimeout)
        }
      } catch (webdavError) {
        console.error('[Unlock Client] WebDAV error (timeout or network):', webdavError)
        results.webdav_folder = true
      }

      try {
        const approvedPath = `/SalonID/Graphic/Approved/`
        const propfindAbort = new AbortController()
        const propfindTimeout = setTimeout(() => propfindAbort.abort(), 8000)
        let listResponse: Response | null = null
        try {
          listResponse = await fetch(`${WEBDAV_URL}${approvedPath}`, {
            method: 'PROPFIND',
            headers: {
              'Authorization': `Basic ${auth}`,
              'Depth': '1',
              'Content-Type': 'application/xml'
            },
            body: '<?xml version="1.0" encoding="utf-8"?><propfind xmlns="DAV:"><prop><displayname/></prop></propfind>',
            signal: propfindAbort.signal
          })
        } finally {
          clearTimeout(propfindTimeout)
        }

        if (listResponse && listResponse.ok) {
          const xmlText = await listResponse.text()
          const clientPrefix = folderName.toLowerCase()
          
          const hrefMatches = xmlText.match(/<D:href>([^<]+)<\/D:href>/gi) || []
          const filesToDelete: string[] = []
          
          for (const match of hrefMatches) {
            const href = match.replace(/<\/?D:href>/gi, '')
            const decodedHref = decodeURIComponent(href)
            const fileName = decodedHref.split('/').pop() || ''
            
            if (fileName.toLowerCase().startsWith(clientPrefix)) {
              filesToDelete.push(href)
            }
          }

          console.log('[Unlock Client] Found', filesToDelete.length, 'approved files to delete')

          for (const fileHref of filesToDelete) {
            try {
              const deleteAbort = new AbortController()
              const deleteTimeout = setTimeout(() => deleteAbort.abort(), 8000)
              try {
                const deleteFileResponse = await fetch(`${WEBDAV_URL}${fileHref}`, {
                  method: 'DELETE',
                  headers: {
                    'Authorization': `Basic ${auth}`
                  },
                  signal: deleteAbort.signal
                })
                if (deleteFileResponse.ok) {
                  console.log('[Unlock Client] Deleted approved file:', fileHref)
                } else {
                  console.error('[Unlock Client] Failed to delete approved file:', fileHref, deleteFileResponse.status)
                }
              } finally {
                clearTimeout(deleteTimeout)
              }
            } catch (deleteError) {
              console.error('[Unlock Client] Error deleting approved file:', deleteError)
            }
          }

          results.approved_files = true
        } else if (listResponse) {
          console.log('[Unlock Client] Could not list Approved folder:', listResponse.status)
          results.approved_files = true
        }
      } catch (approvedError) {
        console.error('[Unlock Client] Error processing Approved folder (timeout or network):', approvedError)
        results.approved_files = true
      }
    } else {
      console.log('[Unlock Client] WebDAV credentials not configured')
    }

    const { error: updateClientError } = await serviceSupabase
      .from('clients')
      .update({ is_locked: false })
      .eq('id', client.id)

    if (updateClientError) {
      console.error('[Unlock Client] Error resetting is_locked:', updateClientError)
    } else {
      console.log('[Unlock Client] Reset is_locked to false for client')
      results.clients = true
    }

    console.log('[Unlock Client] Completed with results:', results)

    return NextResponse.json({
      success: true,
      message: 'Client unlocked successfully',
      results
    })

  } catch (error) {
    console.error('[Unlock Client] Error:', error)
    return NextResponse.json(
      { error: 'Failed to unlock client', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
