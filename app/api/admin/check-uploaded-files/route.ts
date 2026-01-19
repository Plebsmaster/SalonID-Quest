import { type NextRequest, NextResponse } from "next/server"
import { createServerClient } from "@supabase/ssr"
import { createServiceRoleClient } from "@/lib/supabase/server"

const WEBDAV_URL = "https://webdav.hidrive.strato.com"

export async function GET(request: NextRequest) {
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
      return NextResponse.json({ hasFiles: false })
    }

    const serviceSupabase = createServiceRoleClient()
    const { data: adminUser } = await serviceSupabase
      .from('admin_users')
      .select('id')
      .eq('email', user.email)
      .eq('is_active', true)
      .single()

    if (!adminUser) {
      return NextResponse.json({ hasFiles: false })
    }

    const { searchParams } = new URL(request.url)
    const email = searchParams.get("email")
    const shopifyId = searchParams.get("shopify_id")

    if (!email || !shopifyId) {
      return NextResponse.json({ success: false, message: "Missing parameters" }, { status: 400 })
    }

    const folderName = `${email} - ${shopifyId}`
    const regularPath = `/users/salonid.design/SalonID/Graphic/Design/${folderName}/Regular`

    const username = process.env.WEBDAV_USERNAME
    const password = process.env.WEBDAV_PASSWORD

    if (!username || !password) {
      return NextResponse.json({ hasFiles: false })
    }

    const authHeader = Buffer.from(`${username}:${password}`).toString("base64")

    const propfindXml = `<?xml version="1.0" encoding="utf-8"?>
<D:propfind xmlns:D="DAV:">
  <D:prop>
    <D:displayname/>
    <D:resourcetype/>
  </D:prop>
</D:propfind>`

    const response = await fetch(`${WEBDAV_URL}${encodeURI(regularPath)}`, {
      method: "PROPFIND",
      headers: {
        "Authorization": `Basic ${authHeader}`,
        "Content-Type": "application/xml",
        "Depth": "1"
      },
      body: propfindXml
    })

    if (!response.ok) {
      return NextResponse.json({ hasFiles: false })
    }

    const xml = await response.text()
    const responseMatches = xml.match(/<D:response>/gi) || []
    const hasFiles = responseMatches.length > 1

    return NextResponse.json({ hasFiles })

  } catch (error) {
    console.error("[Check Uploaded Files] Error:", error)
    return NextResponse.json({ hasFiles: false })
  }
}
