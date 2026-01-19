import { type NextRequest, NextResponse } from "next/server"
import { cookies } from "next/headers"

const WEBDAV_URL = "https://webdav.hidrive.strato.com"

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    const adminToken = cookieStore.get("admin_token")

    if (!adminToken?.value) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const email = searchParams.get("email")
    const shopifyId = searchParams.get("shopify_id")

    if (!email || !shopifyId) {
      return NextResponse.json({ success: false, message: "Missing parameters" }, { status: 400 })
    }

    const folderName = `${email} - ${shopifyId}`
    const uploadedPath = `/users/salonid.design/SalonID/Graphic/Design/${folderName}/Regular/Uploaded`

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

    const response = await fetch(`${WEBDAV_URL}${encodeURI(uploadedPath)}`, {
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
    const pdfMatches = xml.match(/\.pdf/gi) || []
    const hasFiles = pdfMatches.length > 0

    return NextResponse.json({ hasFiles })

  } catch (error) {
    console.error("[Check Uploaded Files] Error:", error)
    return NextResponse.json({ hasFiles: false })
  }
}
