import { type NextRequest, NextResponse } from "next/server"
import { createServiceRoleClient } from "@/lib/supabase/server"
import { cookies } from "next/headers"

const WEBDAV_URL = "https://webdav.hidrive.strato.com"

interface DesignFile {
  name: string
  url: string
  size: number
  created_at: string
}

interface WebDAVFile {
  href: string
  displayname: string
  getcontentlength: string
  getlastmodified: string
  resourcetype: string
}

function parseWebDAVResponse(xml: string): WebDAVFile[] {
  const files: WebDAVFile[] = []
  const responseRegex = /<D:response[^>]*>([\s\S]*?)<\/D:response>/gi
  let match

  while ((match = responseRegex.exec(xml)) !== null) {
    const responseXml = match[1]
    
    const hrefMatch = /<D:href>([^<]*)<\/D:href>/i.exec(responseXml)
    const displaynameMatch = /<(?:D:|g0:|lp1:)?displayname>([^<]*)<\/(?:D:|g0:|lp1:)?displayname>/i.exec(responseXml)
    const contentlengthMatch = /<(?:D:|g0:|lp1:)?getcontentlength>([^<]*)<\/(?:D:|g0:|lp1:)?getcontentlength>/i.exec(responseXml)
    const lastmodifiedMatch = /<(?:D:|g0:|lp1:)?getlastmodified>([^<]*)<\/(?:D:|g0:|lp1:)?getlastmodified>/i.exec(responseXml)
    const isCollection = /<D:collection\s*\/>/i.test(responseXml)

    if (hrefMatch) {
      files.push({
        href: decodeURIComponent(hrefMatch[1]),
        displayname: displaynameMatch ? displaynameMatch[1] : '',
        getcontentlength: contentlengthMatch ? contentlengthMatch[1] : '0',
        getlastmodified: lastmodifiedMatch ? lastmodifiedMatch[1] : '',
        resourcetype: isCollection ? 'collection' : 'file'
      })
    }
  }

  return files
}

export async function GET(request: NextRequest) {
  try {
    console.log("[Design Files] Request received")

    const cookieStore = await cookies()
    const sessionCookie = cookieStore.get("sid_client")

    if (!sessionCookie?.value) {
      console.log("[Design Files] No session cookie, returning 401")
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 })
    }

    const supabase = createServiceRoleClient()

    const { data: client, error: clientError } = await supabase
      .from("clients")
      .select("id, email, shopify_customer_id")
      .eq("id", sessionCookie.value)
      .single()

    if (clientError || !client) {
      console.error("[Design Files] Client not found:", clientError)
      return NextResponse.json({ success: false, message: "Client not found" }, { status: 404 })
    }

    const { data: designResponse, error: designError } = await supabase
      .from("design_responses")
      .select("design_email_sent, storage_folder")
      .eq("client_id", client.id)
      .single()

    if (designError || !designResponse) {
      console.log("[Design Files] No design response found")
      return NextResponse.json({ 
        success: true, 
        files: [],
        design_email_sent: false 
      })
    }

    if (!designResponse.design_email_sent) {
      console.log("[Design Files] Design email not sent yet")
      return NextResponse.json({ 
        success: true, 
        files: [],
        design_email_sent: false 
      })
    }

    const folderName = client.shopify_customer_id 
      ? `${client.email} - ${client.shopify_customer_id}`
      : client.email
    const folderPath = `/SalonID/Graphic/Design/${folderName}/Regular/Uploaded/`
    
    const encodedFolderPath = `/SalonID/Graphic/Design/${encodeURIComponent(folderName)}/Regular/Uploaded/`

    console.log("[Design Files] Using WebDAV path:", folderPath)
    console.log("[Design Files] Encoded path:", encodedFolderPath)

    let designFiles: DesignFile[] = []

    try {
      const webdavUsername = process.env.WEBDAV_USERNAME
      const webdavPassword = process.env.WEBDAV_PASSWORD

      if (!webdavUsername || !webdavPassword) {
        console.error("[Design Files] WebDAV credentials not configured")
        return NextResponse.json({
          success: true,
          files: [],
          design_email_sent: true,
          error: "Storage configuration missing"
        })
      }

      const auth = Buffer.from(`${webdavUsername}:${webdavPassword}`).toString('base64')

      const propfindBody = `<?xml version="1.0" encoding="utf-8"?>
<d:propfind xmlns:d="DAV:">
  <d:prop>
    <d:displayname/>
    <d:getcontentlength/>
    <d:getlastmodified/>
    <d:resourcetype/>
  </d:prop>
</d:propfind>`

      const webdavFullUrl = `${WEBDAV_URL}${encodedFolderPath}`
      console.log("[Design Files] Full WebDAV URL:", webdavFullUrl)

      const response = await fetch(webdavFullUrl, {
        method: 'PROPFIND',
        headers: {
          'Authorization': `Basic ${auth}`,
          'Content-Type': 'application/xml',
          'Depth': '1'
        },
        body: propfindBody
      })

      const webdavStatus = response.status

      if (!response.ok) {
        console.log(`[Design Files] WebDAV PROPFIND failed:`, response.status)
        return NextResponse.json({
          success: true,
          files: [],
          design_email_sent: true,
          debug: {
            webdavStatus,
            path: folderPath,
            encodedPath: encodedFolderPath,
            clientEmail: client.email,
            shopifyId: client.shopify_customer_id
          }
        })
      }

      const xmlText = await response.text()
      console.log("[Design Files] WebDAV response length:", xmlText.length)
      console.log("[Design Files] WebDAV response preview:", xmlText.substring(0, 500))
      
      const allFiles = parseWebDAVResponse(xmlText)
      console.log("[Design Files] Parsed files count:", allFiles.length)
      
      if (allFiles.length === 0 && xmlText.length > 0) {
        return NextResponse.json({
          success: true,
          files: [],
          design_email_sent: true,
          debug: {
            path: folderPath,
            encodedPath: encodedFolderPath,
            clientEmail: client.email,
            shopifyId: client.shopify_customer_id,
            xmlPreview: xmlText.substring(0, 1000),
            xmlLength: xmlText.length
          }
        })
      }

      designFiles = allFiles
        .filter(file => {
          const isFile = file.resourcetype !== 'collection'
          const fileName = file.href.split('/').pop() || ''
          return isFile && fileName && !fileName.startsWith('.')
        })
        .map(file => {
          const fileName = decodeURIComponent(file.href.split('/').pop() || '')
          const downloadUrl = `/api/client/design-files/download?file=${encodeURIComponent(fileName)}`
          
          return {
            name: fileName,
            url: downloadUrl,
            size: parseInt(file.getcontentlength) || 0,
            created_at: file.getlastmodified || new Date().toISOString()
          }
        })

      console.log(`[Design Files] Found ${designFiles.length} files in WebDAV`)

    } catch (err) {
      console.error(`[Design Files] Error fetching from WebDAV:`, err)
      return NextResponse.json({
        success: true,
        files: [],
        design_email_sent: true,
        debug: {
          error: err instanceof Error ? err.message : 'Unknown error',
          path: folderPath,
          encodedPath: encodedFolderPath,
          clientEmail: client.email,
          shopifyId: client.shopify_customer_id
        }
      })
    }

    console.log("[Design Files] Returning files:", designFiles.length)

    return NextResponse.json({
      success: true,
      files: designFiles,
      design_email_sent: true,
      debug: {
        path: folderPath,
        encodedPath: encodedFolderPath,
        filesFound: designFiles.length,
        clientEmail: client.email,
        shopifyId: client.shopify_customer_id
      }
    })

  } catch (error) {
    console.error("[Design Files] Error:", error)
    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch design files",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    )
  }
}
