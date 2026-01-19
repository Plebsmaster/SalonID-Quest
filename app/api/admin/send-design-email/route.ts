import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { createServiceRoleClient } from '@/lib/supabase/server'

const POSTMARK_API_URL = 'https://api.postmarkapp.com/email'

interface EmailRequest {
  clientEmail: string
  clientName: string
}

export async function POST(request: NextRequest) {
  console.log('[Send Design Email] Request received')

  try {
    // Verify admin authentication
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
      console.error('[Send Design Email] Unauthorized: No authenticated user')
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Verify user is an admin
    const serviceSupabase = createServiceRoleClient()
    const { data: adminUser, error: adminError } = await serviceSupabase
      .from('admin_users')
      .select('id, email, is_active')
      .eq('email', user.email)
      .eq('is_active', true)
      .single()

    if (adminError || !adminUser) {
      console.error('[Send Design Email] Forbidden: User is not an admin')
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      )
    }

    console.log('[Send Design Email] Admin verified:', adminUser.email)

    const postmarkToken = process.env.POSTMARK_TOKEN
    if (!postmarkToken) {
      console.error('[Send Design Email] Missing POSTMARK_TOKEN')
      return NextResponse.json(
        { error: 'Server configuration error' },
        { status: 500 }
      )
    }

    const body: EmailRequest = await request.json()
    const { clientEmail, clientName } = body

    if (!clientEmail) {
      return NextResponse.json(
        { error: 'Client email is required' },
        { status: 400 }
      )
    }

    console.log('[Send Design Email] Sending to:', clientEmail)

    const dashboardUrl = 'https://design.salonid.com/dashboard'
    const firstName = clientName?.split(' ')[0] || 'Klant'

    const htmlBody = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Jouw SalonID Design is Klaar!</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f5f5f5;">
  <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="background-color: #f5f5f5;">
    <tr>
      <td style="padding: 40px 20px;">
        <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="600" style="margin: 0 auto; background-color: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
          
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #8B5CF6 0%, #AB8FE9 100%); padding: 40px 40px 30px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: 700;">SalonID Design</h1>
              <p style="margin: 10px 0 0; color: rgba(255,255,255,0.9); font-size: 16px;">Jouw Eigen Productlijn</p>
            </td>
          </tr>
          
          <!-- Content -->
          <tr>
            <td style="padding: 40px;">
              <h2 style="margin: 0 0 20px; color: #1a1a1a; font-size: 24px; font-weight: 600;">
                Hoi ${firstName}! 👋
              </h2>
              
              <p style="margin: 0 0 20px; color: #4a4a4a; font-size: 16px; line-height: 1.6;">
                Geweldig nieuws! Jouw gepersonaliseerde design is klaar en wacht op je in het SalonID Design dashboard.
              </p>
              
              <p style="margin: 0 0 30px; color: #4a4a4a; font-size: 16px; line-height: 1.6;">
                Bekijk je unieke ontwerp, controleer de details en ontdek hoe jouw eigen productlijn eruit gaat zien.
              </p>
              
              <!-- CTA Button -->
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin: 0 auto;">
                <tr>
                  <td style="border-radius: 8px; background: linear-gradient(135deg, #8B5CF6 0%, #AB8FE9 100%);">
                    <a href="${dashboardUrl}" target="_blank" style="display: inline-block; padding: 16px 40px; color: #ffffff; text-decoration: none; font-size: 16px; font-weight: 600; border-radius: 8px;">
                      Bekijk Mijn Design →
                    </a>
                  </td>
                </tr>
              </table>
              
              <p style="margin: 30px 0 0; color: #888888; font-size: 14px; line-height: 1.6; text-align: center;">
                Of kopieer deze link naar je browser:<br>
                <a href="${dashboardUrl}" style="color: #8B5CF6; text-decoration: underline;">${dashboardUrl}</a>
              </p>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="background-color: #f9f9f9; padding: 30px 40px; border-top: 1px solid #eeeeee;">
              <p style="margin: 0 0 10px; color: #888888; font-size: 14px; text-align: center;">
                Vragen? Neem contact met ons op via WhatsApp: 085-8001993
              </p>
              <p style="margin: 0; color: #aaaaaa; font-size: 12px; text-align: center;">
                © ${new Date().getFullYear()} SalonID Design. Alle rechten voorbehouden.
              </p>
            </td>
          </tr>
          
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`

    const textBody = `
Hoi ${firstName}!

Geweldig nieuws! Jouw gepersonaliseerde design is klaar en wacht op je in het SalonID Design dashboard.

Bekijk je unieke ontwerp, controleer de details en ontdek hoe jouw eigen productlijn eruit gaat zien.

Bekijk je design hier: ${dashboardUrl}

Vragen? Neem contact met ons op via WhatsApp: 085-8001993

© ${new Date().getFullYear()} SalonID Design. Alle rechten voorbehouden.
`

    const emailPayload = {
      From: 'design@salonid.com',
      To: clientEmail,
      Subject: 'Jouw SalonID Design is Klaar! 🎨',
      HtmlBody: htmlBody,
      TextBody: textBody,
      MessageStream: 'outbound'
    }

    const postmarkResponse = await fetch(POSTMARK_API_URL, {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'X-Postmark-Server-Token': postmarkToken
      },
      body: JSON.stringify(emailPayload)
    })

    if (!postmarkResponse.ok) {
      const errorText = await postmarkResponse.text()
      console.error('[Send Design Email] Postmark error:', postmarkResponse.status, errorText)
      return NextResponse.json(
        { error: 'Failed to send email', details: errorText },
        { status: 500 }
      )
    }

    const result = await postmarkResponse.json()
    console.log('[Send Design Email] Email sent successfully:', result.MessageID)

    // Update design_email_sent flag and storage_folder in database
    const { data: client, error: clientError } = await serviceSupabase
      .from('clients')
      .select('id, shopify_customer_id')
      .eq('email', clientEmail)
      .single()

    let dbUpdateSuccess = false

    if (clientError) {
      console.error('[Send Design Email] Client not found:', clientError)
    } else if (client) {
      const storageFolder = client.shopify_customer_id 
        ? `${clientEmail}-${client.shopify_customer_id}`
        : clientEmail

      const { data: updateData, error: updateError, count } = await serviceSupabase
        .from('design_responses')
        .update({ 
          design_email_sent: true,
          storage_folder: storageFolder,
          design_status: 'afwachten',
          design_feedback: null
        })
        .eq('client_id', client.id)
        .select()

      if (updateError) {
        console.error('[Send Design Email] Failed to update design_email_sent:', updateError)
      } else if (!updateData || updateData.length === 0) {
        console.error('[Send Design Email] No design_responses record found for client:', clientEmail)
      } else {
        dbUpdateSuccess = true
        console.log('[Send Design Email] design_email_sent and storage_folder set for client:', clientEmail, storageFolder)
      }
    }

    return NextResponse.json({
      success: true,
      messageId: result.MessageID,
      message: 'Email sent successfully',
      dbUpdateSuccess
    })

  } catch (error) {
    console.error('[Send Design Email] Error:', error)
    return NextResponse.json(
      { error: 'Failed to send email', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
