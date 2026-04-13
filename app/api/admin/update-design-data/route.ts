import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { createServiceRoleClient } from '@/lib/supabase/server'

interface UpdateDesignDataRequest {
  clientEmail: string
  newData: Record<string, unknown>
  mode?: 'approved' | 'pending'
}

export async function POST(request: NextRequest) {
  console.log('[Update Design Data] Request received')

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
      console.error('[Update Design Data] Unauthorized')
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const serviceSupabase = createServiceRoleClient()
    const { data: adminUser, error: adminError } = await serviceSupabase
      .from('admin_users')
      .select('id, email, is_active')
      .eq('email', user.email)
      .eq('is_active', true)
      .single()

    if (adminError || !adminUser) {
      console.error('[Update Design Data] Forbidden: not an admin')
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body: UpdateDesignDataRequest = await request.json()
    const { clientEmail, newData, mode = 'approved' } = body

    if (!clientEmail || !newData) {
      return NextResponse.json({ error: 'clientEmail and newData are required' }, { status: 400 })
    }

    console.log('[Update Design Data] Processing:', clientEmail, '| mode:', mode)

    const { data: client, error: clientError } = await serviceSupabase
      .from('clients')
      .select('id, email')
      .eq('email', clientEmail)
      .single()

    if (clientError || !client) {
      console.error('[Update Design Data] Client not found:', clientError)
      return NextResponse.json({ error: 'Client not found' }, { status: 404 })
    }

    const { data: designResponse, error: designFetchError } = await serviceSupabase
      .from('design_responses')
      .select('id, data')
      .eq('client_id', client.id)
      .single()

    if (designFetchError || !designResponse) {
      console.error('[Update Design Data] Design response not found:', designFetchError)
      return NextResponse.json({ error: 'Design response not found' }, { status: 404 })
    }

    const { error: historyError } = await serviceSupabase
      .from('design_responses_history')
      .insert({
        design_response_id: designResponse.id,
        client_email: clientEmail,
        data: designResponse.data,
        replaced_by: adminUser.email
      })

    if (historyError) {
      console.error('[Update Design Data] Failed to save history:', historyError)
      return NextResponse.json({ error: 'Failed to save backup' }, { status: 500 })
    }

    console.log('[Update Design Data] Old data backed up to history')

    const { error: updateDataError } = await serviceSupabase
      .from('design_responses')
      .update({ data: newData })
      .eq('id', designResponse.id)

    if (updateDataError) {
      console.error('[Update Design Data] Failed to update data:', updateDataError)
      return NextResponse.json({ error: 'Failed to update design data' }, { status: 500 })
    }

    console.log('[Update Design Data] design_responses.data updated')

    if (mode === 'pending') {
      console.log('[Update Design Data] Pending mode — skipping unlock steps')
      return NextResponse.json({
        success: true,
        message: 'JSON bijgewerkt voor pending klant',
        results: { data_updated: true }
      })
    }

    const results = {
      design_responses: false,
      klantenbestand: false,
      closed: false,
      clients: false
    }

    const { error: designStatusError } = await serviceSupabase
      .from('design_responses')
      .update({
        status: 'unlocked',
        done: false,
        design_email_sent: true
      })
      .eq('id', designResponse.id)

    if (!designStatusError) {
      results.design_responses = true
      console.log('[Update Design Data] design_responses unlocked')
    }

    const { error: klantenError } = await serviceSupabase
      .from('Klantenbestand')
      .delete()
      .eq('Email', clientEmail)

    if (!klantenError) {
      results.klantenbestand = true
      console.log('[Update Design Data] Deleted from Klantenbestand')
    }

    const { error: closedError } = await serviceSupabase
      .from('Closed')
      .delete()
      .eq('Email', clientEmail)

    if (!closedError) {
      results.closed = true
      console.log('[Update Design Data] Deleted from Closed')
    }

    const { error: clientLockError } = await serviceSupabase
      .from('clients')
      .update({ is_locked: false })
      .eq('id', client.id)

    if (!clientLockError) {
      results.clients = true
      console.log('[Update Design Data] is_locked reset to false')
    }

    console.log('[Update Design Data] Completed:', results)

    return NextResponse.json({
      success: true,
      message: 'JSON bijgewerkt en klant vrijgemaakt voor herbestelling',
      results
    })

  } catch (error) {
    console.error('[Update Design Data] Error:', error)
    return NextResponse.json(
      { error: 'Failed to update design data', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
