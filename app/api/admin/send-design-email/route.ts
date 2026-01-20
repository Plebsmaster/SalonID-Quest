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
    const firstName = clientName?.split(' ')[0] || ''
    const currentYear = new Date().getFullYear()

    const htmlBody = `<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office" lang="nl">
<head>
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <meta name="x-apple-disable-message-reformatting">
  <meta name="format-detection" content="telephone=no,address=no,email=no,date=no,url=no">
  <!--[if gte mso 9]>
  <xml>
    <o:OfficeDocumentSettings>
      <o:AllowPNG/>
      <o:PixelsPerInch>96</o:PixelsPerInch>
    </o:OfficeDocumentSettings>
  </xml>
  <![endif]-->
  <title>Je design is klaar!</title>
  <!--[if mso]>
  <style type="text/css">
    body, table, td, p, a, h1, h2, h3, h4, h5, h6, span, div {
      font-family: Arial, Helvetica, sans-serif !important;
    }
    table {
      border-collapse: collapse;
    }
  </style>
  <![endif]-->
  <style type="text/css">
    body, table, td, p, a, li, blockquote {
      -webkit-text-size-adjust: 100%;
      -ms-text-size-adjust: 100%;
    }

    body {
      margin: 0 !important;
      padding: 0 !important;
      width: 100% !important;
      min-width: 100% !important;
    }

    table {
      border-collapse: collapse !important;
      mso-table-lspace: 0pt;
      mso-table-rspace: 0pt;
    }

    img {
      border: 0;
      outline: none;
      text-decoration: none;
      -ms-interpolation-mode: bicubic;
    }

    a[x-apple-data-detectors] {
      color: inherit !important;
      text-decoration: none !important;
    }

    @media only screen and (max-width: 620px) {
      .container {
        width: 100% !important;
        max-width: 100% !important;
      }
      .mobile-padding {
        padding-left: 24px !important;
        padding-right: 24px !important;
      }
      .mobile-header {
        padding: 32px 24px !important;
      }
      .mobile-h1 {
        font-size: 26px !important;
        line-height: 32px !important;
      }
      .mobile-body {
        font-size: 16px !important;
        line-height: 24px !important;
      }
      .mobile-cta {
        display: block !important;
        width: 100% !important;
        padding: 16px 24px !important;
        font-size: 16px !important;
        text-align: center !important;
      }
      .mobile-card {
        padding: 20px !important;
      }
      .mobile-footer {
        padding: 32px 24px !important;
      }
    }
  </style>
</head>
<body style="margin: 0; padding: 0; font-family: Arial, Helvetica, sans-serif; background-color: #f5f7fa; width: 100% !important;" bgcolor="#f5f7fa">

  <div style="display: none; max-height: 0px; overflow: hidden;">
    Geweldig nieuws! Je gepersonaliseerde labelontwerp staat klaar in je dashboard.
  </div>

  <!-- OUTER WRAPPER WITH GRADIENT BACKGROUND -->
  <!--[if mso]>
  <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" bgcolor="#f5f7fa">
  <![endif]-->
  <!--[if !mso]><!-->
  <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" bgcolor="#f5f7fa" style="background: linear-gradient(135deg, #f5f7fa 0%, #e8ecf0 100%); background-color: #f5f7fa;">
  <!--<![endif]-->
    <tr>
      <td align="center" style="padding: 40px 20px;">

        <!--[if (gte mso 9)|(IE)]>
        <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="600" align="center">
          <tr>
            <td>
        <![endif]-->

        <!-- MAIN CONTAINER -->
        <!--[if mso]>
        <table role="presentation" class="container" cellspacing="0" cellpadding="0" border="0" width="600" align="center" bgcolor="#ffffff">
        <![endif]-->
        <!--[if !mso]><!-->
        <table role="presentation" class="container" cellspacing="0" cellpadding="0" border="0" width="600" align="center" style="margin: 0 auto; max-width: 600px; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 10px 40px rgba(0,0,0,0.08);">
        <!--<![endif]-->

          <!-- HEADER MET GRADIENT (modern) / SOLID (Outlook) -->
          <tr>
            <!--[if mso]>
            <td align="center" bgcolor="#667eea" style="background-color: #667eea; padding: 40px 48px;">
            <![endif]-->
            <!--[if !mso]><!-->
            <td class="mobile-header" align="center" bgcolor="#667eea" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); background-color: #667eea; padding: 40px 48px;">
            <!--<![endif]-->
              <a href="https://salonid.com/pages/eigen-merk-haarproducten" target="_blank" style="text-decoration: none;">
                <img src="https://cdn.shopify.com/s/files/1/0754/0388/6933/files/SalonID-Wit.png?v=1762420272" alt="SalonID" width="180" height="auto" style="display: block; max-width: 180px; width: 180px; height: auto; border: 0; margin: 0 auto;" />
              </a>
            </td>
          </tr>

          <!-- STATUS BADGE -->
          <tr>
            <td align="center" bgcolor="#ffffff" style="padding: 40px 48px 20px 48px; background-color: #ffffff;">
              <!--[if mso]>
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center">
                <tr>
                  <td bgcolor="#10b981" style="background-color: #10b981; padding: 8px 20px;">
                    <span style="color: #ffffff; font-size: 13px; font-weight: bold; letter-spacing: 0.5px; font-family: Arial, sans-serif;">&#10003; DESIGN KLAAR</span>
                  </td>
                </tr>
              </table>
              <![endif]-->
              <!--[if !mso]><!-->
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center">
                <tr>
                  <td bgcolor="#10b981" style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); background-color: #10b981; padding: 8px 20px; border-radius: 50px;">
                    <span style="color: #ffffff; font-size: 13px; font-weight: bold; letter-spacing: 0.5px; font-family: Arial, Helvetica, sans-serif;">&#10003; DESIGN KLAAR</span>
                  </td>
                </tr>
              </table>
              <!--<![endif]-->
            </td>
          </tr>

          <!-- HEADING -->
          <tr>
            <td class="mobile-padding" align="center" bgcolor="#ffffff" style="padding: 20px 48px 16px 48px; background-color: #ffffff;">
              <h1 class="mobile-h1" style="margin: 0; font-size: 32px; line-height: 1.2; color: #1a1a1a; font-weight: bold; font-family: Arial, Helvetica, sans-serif;">
                ${firstName ? `${firstName}, je design is klaar! &#127912;` : 'Je design is klaar! &#127912;'}
              </h1>
            </td>
          </tr>

          <!-- INTRO TEXT -->
          <tr>
            <td class="mobile-padding" align="center" bgcolor="#ffffff" style="padding: 0 48px 32px 48px; background-color: #ffffff;">
              <p class="mobile-body" style="margin: 0; font-size: 17px; line-height: 1.6; color: #333333; font-family: Arial, Helvetica, sans-serif;">
                Onze ontwerpers hebben je gepersonaliseerde labelontwerp afgerond. Het staat nu klaar in je <a href="${dashboardUrl}" style="color: #667eea; font-weight: bold; text-decoration: none;">SalonID Dashboard</a> om te bekijken!
              </p>
            </td>
          </tr>

          <!-- INFO BOX -->
          <tr>
            <td class="mobile-padding" bgcolor="#ffffff" style="padding: 0 48px 32px 48px; background-color: #ffffff;">
              <!--[if mso]>
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="border: 2px solid #667eea;">
                <tr>
                  <td bgcolor="#f8f9fe" style="padding: 24px; background-color: #f8f9fe;">
              <![endif]-->
              <!--[if !mso]><!-->
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" width="100%" style="border: 2px solid #667eea; border-radius: 12px; overflow: hidden;">
                <tr>
                  <td class="mobile-card" bgcolor="#f8f9fe" style="padding: 24px; background: linear-gradient(135deg, #f8f9fe 0%, #eef1ff 100%); background-color: #f8f9fe;">
              <!--<![endif]-->
                    <p style="margin: 0 0 16px 0; font-size: 18px; color: #1a1a1a; font-weight: bold; font-family: Arial, Helvetica, sans-serif;">
                      Wat kun je nu doen?
                    </p>
                    <p style="margin: 0 0 10px 0; font-size: 15px; line-height: 1.5; color: #333333; font-family: Arial, Helvetica, sans-serif;">
                      <span style="color: #10b981; font-weight: bold;">&#10003;</span> Bekijk je ontwerp in het dashboard
                    </p>
                    <p style="margin: 0 0 10px 0; font-size: 15px; line-height: 1.5; color: #333333; font-family: Arial, Helvetica, sans-serif;">
                      <span style="color: #667eea; font-weight: bold;">1.</span> Goedkeuren als je tevreden bent
                    </p>
                    <p style="margin: 0 0 10px 0; font-size: 15px; line-height: 1.5; color: #333333; font-family: Arial, Helvetica, sans-serif;">
                      <span style="color: #667eea; font-weight: bold;">2.</span> Of geef feedback voor aanpassingen
                    </p>
                    <p style="margin: 0; font-size: 15px; line-height: 1.5; color: #333333; font-family: Arial, Helvetica, sans-serif;">
                      <span style="color: #667eea; font-weight: bold;">3.</span> Na goedkeuring starten we de productie
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- CTA BUTTON -->
          <tr>
            <td align="center" bgcolor="#ffffff" style="padding: 0 48px 48px 48px; background-color: #ffffff;">
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center">
                <tr>
                  <!--[if mso]>
                  <td align="center" bgcolor="#667eea" style="background-color: #667eea; padding: 16px 40px;">
                    <a href="${dashboardUrl}" target="_blank" style="font-size: 17px; font-weight: bold; color: #ffffff; text-decoration: none; font-family: Arial, sans-serif;">Bekijk mijn design &rarr;</a>
                  </td>
                  <![endif]-->
                  <!--[if !mso]><!-->
                  <td align="center" bgcolor="#667eea" style="border-radius: 10px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); background-color: #667eea; box-shadow: 0 4px 15px rgba(102,126,234,0.4);">
                    <a href="${dashboardUrl}" target="_blank" class="mobile-cta" style="display: inline-block; padding: 18px 44px; font-size: 17px; font-weight: bold; color: #ffffff; text-decoration: none; font-family: Arial, Helvetica, sans-serif;">
                      Bekijk mijn design &#8594;
                    </a>
                  </td>
                  <!--<![endif]-->
                </tr>
              </table>
            </td>
          </tr>

          <!-- P.S. SECTION -->
          <tr>
            <td class="mobile-padding" bgcolor="#fff5e6" style="padding: 24px 48px; background-color: #fff5e6; border-top: 3px solid #ff9800;">
              <p style="margin: 0; font-size: 15px; line-height: 1.6; color: #1a1a1a; font-family: Arial, Helvetica, sans-serif;">
                <strong>P.S.</strong> Vragen over je ontwerp? Reply direct op deze email of stuur een WhatsApp naar <a href="https://wa.me/31207821993" target="_blank" style="color: #667eea; text-decoration: none; font-weight: bold;">+31 20 782 1993</a>. We helpen je graag!
              </p>
            </td>
          </tr>

          <!-- FOOTER -->
          <tr>
            <td class="mobile-footer" align="center" bgcolor="#1a1a1a" style="padding: 40px 48px; background-color: #1a1a1a;">

              <p style="margin: 0 0 16px 0; font-size: 13px; line-height: 1.6; color: #b3b3b3; font-family: Arial, Helvetica, sans-serif; text-align: center;">
                <strong style="color: #ffffff; font-size: 15px;">SalonID</strong><br>
                Keizersgracht 520<br>
                1017 EK Amsterdam, Nederland<br>
                KvK Nummer: 64232018
              </p>

              <p style="margin: 0 0 20px 0; font-size: 13px; line-height: 1.6; color: #b3b3b3; font-family: Arial, Helvetica, sans-serif; text-align: center;">
                <a href="mailto:design@salonid.com" target="_blank" style="color: #667eea; text-decoration: none;">design@salonid.com</a><br>
                <a href="tel:+31858001993" target="_blank" style="color: #667eea; text-decoration: none;">+31 85 800 19 93</a>
              </p>

              <!-- Social icons -->
              <table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center" style="margin: 0 auto 24px auto;">
                <tr>
                  <td style="padding: 0 6px;">
                    <a href="https://www.instagram.com/salonid_com" target="_blank">
                      <img src="https://cdn.shopify.com/s/files/1/0754/0388/6933/files/instagram.png?v=1762250772" alt="Instagram" width="32" height="32" style="display: block; border: 0;">
                    </a>
                  </td>
                  <td style="padding: 0 6px;">
                    <a href="https://www.tiktok.com/@salonid.com" target="_blank">
                      <img src="https://cdn.shopify.com/s/files/1/0754/0388/6933/files/tiktok.png?v=1762250772" alt="TikTok" width="32" height="32" style="display: block; border: 0;">
                    </a>
                  </td>
                  <td style="padding: 0 6px;">
                    <a href="https://www.facebook.com/salonid.amsterdam" target="_blank">
                      <img src="https://cdn.shopify.com/s/files/1/0754/0388/6933/files/facebook.png?v=1762250772" alt="Facebook" width="32" height="32" style="display: block; border: 0;">
                    </a>
                  </td>
                  <td style="padding: 0 6px;">
                    <a href="https://x.com/SalonID_com" target="_blank">
                      <img src="https://cdn.shopify.com/s/files/1/0754/0388/6933/files/x.png?v=1762250772" alt="X" width="32" height="32" style="display: block; border: 0;">
                    </a>
                  </td>
                  <td style="padding: 0 6px;">
                    <a href="https://wa.me/31207821993" target="_blank">
                      <img src="https://cdn.shopify.com/s/files/1/0754/0388/6933/files/whatsapp.png?v=1762250773" alt="WhatsApp" width="32" height="32" style="display: block; border: 0;">
                    </a>
                  </td>
                </tr>
              </table>

              <p style="margin: 0; font-size: 12px; line-height: 1.6; color: #808080; font-family: Arial, Helvetica, sans-serif; text-align: center;">
                Je ontvangt deze email omdat je een bestelling hebt geplaatst bij SalonID.<br>
                &copy; ${currentYear} SalonID. Alle rechten voorbehouden.
              </p>

            </td>
          </tr>

        </table>

        <!--[if (gte mso 9)|(IE)]>
            </td>
          </tr>
        </table>
        <![endif]-->

      </td>
    </tr>
  </table>

</body>
</html>`

    const textBody = `${firstName ? `${firstName}, je design is klaar!` : 'Je design is klaar!'}

Geweldig nieuws! Je gepersonaliseerde labelontwerp staat klaar in je dashboard.

Onze ontwerpers hebben je gepersonaliseerde labelontwerp afgerond. Het staat nu klaar in je SalonID Dashboard om te bekijken!

Wat kun je nu doen?
- Bekijk je ontwerp in het dashboard
1. Goedkeuren als je tevreden bent
2. Of geef feedback voor aanpassingen
3. Na goedkeuring starten we de productie

Bekijk je design hier: ${dashboardUrl}

P.S. Vragen over je ontwerp? Reply direct op deze email of stuur een WhatsApp naar +31 20 782 1993. We helpen je graag!

---
SalonID
Keizersgracht 520
1017 EK Amsterdam, Nederland
KvK Nummer: 64232018

design@salonid.com
+31 85 800 19 93

Je ontvangt deze email omdat je een bestelling hebt geplaatst bij SalonID.
${currentYear} SalonID. Alle rechten voorbehouden.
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