import { type NextRequest, NextResponse } from "next/server"
import { createServiceRoleClient } from "@/lib/supabase/server"
import { cookies } from "next/headers"

const WEBDAV_URL = "https://webdav.hidrive.strato.com"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const fileName = searchParams.get('file')

    if (!fileName) {
      return NextResponse.json({ error: "No file specified" }, { status: 400 })
    }

    if (!fileName.toLowerCase().endsWith('.pdf')) {
      return NextResponse.json({ error: "Only PDF files allowed" }, { status: 400 })
    }

    if (fileName.includes('/') || fileName.includes('\\') || fileName.includes('..')) {
      return NextResponse.json({ error: "Invalid filename" }, { status: 400 })
    }

    const cookieStore = await cookies()
    const sessionCookie = cookieStore.get("sid_client")

    if (!sessionCookie?.value) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const supabase = createServiceRoleClient()

    const { data: client, error: clientError } = await supabase
      .from("clients")
      .select("id, email, shopify_customer_id")
      .eq("id", sessionCookie.value)
      .single()

    if (clientError || !client) {
      return NextResponse.json({ error: "Client not found" }, { status: 404 })
    }

    const { data: designResponse } = await supabase
      .from("design_responses")
      .select("design_email_sent")
      .eq("client_id", client.id)
      .single()

    if (!designResponse?.design_email_sent) {
      return NextResponse.json({ error: "Design files not yet available" }, { status: 403 })
    }

    const folderName = client.shopify_customer_id 
      ? `${client.email} - ${client.shopify_customer_id}`
      : client.email
    
    const encodedFolderPath = `/SalonID/Graphic/Design/${encodeURIComponent(folderName)}/Regular/Uploaded/`
    const encodedFilePath = `${encodedFolderPath}${encodeURIComponent(fileName)}`

    const webdavUsername = process.env.WEBDAV_USERNAME
    const webdavPassword = process.env.WEBDAV_PASSWORD

    if (!webdavUsername || !webdavPassword) {
      return NextResponse.json({ error: "Storage configuration missing" }, { status: 500 })
    }

    const auth = Buffer.from(`${webdavUsername}:${webdavPassword}`).toString('base64')

    const response = await fetch(`${WEBDAV_URL}${encodedFilePath}`, {
      method: 'GET',
      headers: {
        'Authorization': `Basic ${auth}`
      }
    })

    if (!response.ok) {
      console.error(`[Design Files View] Failed to fetch file: ${response.status}`)
      return NextResponse.json({ error: "File not found" }, { status: 404 })
    }

    const fileData = await response.arrayBuffer()

    console.log(`[Design Files View] Serving PDF: ${fileName}, size: ${fileData.byteLength} bytes`)

    return new NextResponse(fileData, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `inline; filename="${fileName}"`,
        'Content-Length': fileData.byteLength.toString(),
        'Cache-Control': 'private, max-age=3600',
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'SAMEORIGIN',
        'Content-Security-Policy': "frame-ancestors 'self'"
      }
    })

  } catch (error) {
    console.error("[Design Files View] Error:", error)
    return NextResponse.json(
      { error: "Failed to view file" },
      { status: 500 }
    )
  }
}
