import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { createServiceRoleClient } from '@/lib/supabase/server'

interface ResetRequest {
  clientEmail: string
  resetToStatus?: 'pending_design' | 'afwachten'
}

export async function POST(request: NextRequest) {
  console.log('[Reset Design Status] Request received')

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
      console.error('[Reset Design Status] Unauthorized: No authenticated user')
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
      console.error('[Reset Design Status] Forbidden: User is not an admin')
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      )
    }

    console.log('[Reset Design Status] Admin verified:', adminUser.email)

    const body: ResetRequest = await request.json()
    const { clientEmail, resetToStatus = 'pending_design' } = body

    if (!clientEmail) {
      return NextResponse.json(
        { error: 'Client email is required' },
        { status: 400 }
      )
    }

    console.log('[Reset Design Status] Resetting for:', clientEmail)

    const { data: client, error: clientError } = await serviceSupabase
      .from('clients')
      .select('id')
      .eq('email', clientEmail)
      .single()

    if (clientError || !client) {
      console.error('[Reset Design Status] Client not found:', clientError)
      return NextResponse.json(
        { error: 'Client not found' },
        { status: 404 }
      )
    }

    const { error: updateError } = await serviceSupabase
      .from('design_responses')
      .update({ 
        design_email_sent: false,
        design_status: resetToStatus,
        design_feedback: null
      })
      .eq('client_id', client.id)

    if (updateError) {
      console.error('[Reset Design Status] Failed to reset:', updateError)
      return NextResponse.json(
        { error: 'Failed to reset design status' },
        { status: 500 }
      )
    }

    console.log('[Reset Design Status] Successfully reset for:', clientEmail)

    return NextResponse.json({
      success: true,
      message: 'Design status reset successfully'
    })

  } catch (error) {
    console.error('[Reset Design Status] Error:', error)
    return NextResponse.json(
      { error: 'Failed to reset design status', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
