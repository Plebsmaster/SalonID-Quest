import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { createServiceRoleClient } from '@/lib/supabase/server'

interface UnlockApprovedRequest {
  clientEmail: string
}

export async function POST(request: NextRequest) {
  console.log('[Unlock Approved Client] Request received')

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
      console.error('[Unlock Approved Client] Unauthorized: No authenticated user')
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
      console.error('[Unlock Approved Client] Forbidden: User is not an admin')
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      )
    }

    console.log('[Unlock Approved Client] Admin verified:', adminUser.email)

    const body: UnlockApprovedRequest = await request.json()
    const { clientEmail } = body

    if (!clientEmail) {
      return NextResponse.json(
        { error: 'Client email is required' },
        { status: 400 }
      )
    }

    console.log('[Unlock Approved Client] Processing:', clientEmail)

    const results = {
      design_responses: false,
      klantenbestand: false,
      closed: false,
      clients: false
    }

    const { data: client, error: clientError } = await serviceSupabase
      .from('clients')
      .select('id, email')
      .eq('email', clientEmail)
      .single()

    if (clientError || !client) {
      console.error('[Unlock Approved Client] Client not found:', clientError)
      return NextResponse.json(
        { error: 'Client not found' },
        { status: 404 }
      )
    }

    console.log('[Unlock Approved Client] Found client:', client.id)

    const { error: designError } = await serviceSupabase
      .from('design_responses')
      .update({
        status: 'unlocked',
        done: false,
        design_email_sent: true
      })
      .eq('client_id', client.id)

    if (designError) {
      console.error('[Unlock Approved Client] Error updating design_responses:', designError)
    } else {
      console.log('[Unlock Approved Client] Updated design_responses (design_status unchanged)')
      results.design_responses = true
    }

    const { error: klantenError } = await serviceSupabase
      .from('Klantenbestand')
      .delete()
      .eq('Email', clientEmail)

    if (klantenError) {
      console.error('[Unlock Approved Client] Error deleting from Klantenbestand:', klantenError)
    } else {
      console.log('[Unlock Approved Client] Deleted from Klantenbestand')
      results.klantenbestand = true
    }

    const { error: closedError } = await serviceSupabase
      .from('Closed')
      .delete()
      .eq('Email', clientEmail)

    if (closedError) {
      console.error('[Unlock Approved Client] Error deleting from Closed:', closedError)
    } else {
      console.log('[Unlock Approved Client] Deleted from Closed')
      results.closed = true
    }

    const { error: updateClientError } = await serviceSupabase
      .from('clients')
      .update({ is_locked: false })
      .eq('id', client.id)

    if (updateClientError) {
      console.error('[Unlock Approved Client] Error resetting is_locked:', updateClientError)
    } else {
      console.log('[Unlock Approved Client] Reset is_locked to false for client')
      results.clients = true
    }

    console.log('[Unlock Approved Client] Completed with results:', results)

    return NextResponse.json({
      success: true,
      message: 'Klant vrijgemaakt voor herbestelling',
      results
    })

  } catch (error) {
    console.error('[Unlock Approved Client] Error:', error)
    return NextResponse.json(
      { error: 'Failed to unlock approved client', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
