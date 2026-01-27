import { type NextRequest, NextResponse } from "next/server"
import { createServiceRoleClient } from "@/lib/supabase/server"
import { cookies } from "next/headers"

const WEBDAV_URL = "https://webdav.hidrive.strato.com"

interface DesignFile {
  name: string
  url: string
  jpgUrl: string
  size: number
  created_at: string
  barcode: string
  productName: string | null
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
          design_email_sent: true
        })
      }

      const xmlText = await response.text()
      console.log("[Design Files] WebDAV response length:", xmlText.length)
      console.log("[Design Files] WebDAV response preview:", xmlText.substring(0, 500))
      
      const allFiles = parseWebDAVResponse(xmlText)
      console.log("[Design Files] Parsed files count:", allFiles.length)
      
      if (allFiles.length === 0 && xmlText.length > 0) {
        console.log("[Design Files] No files parsed from XML, likely empty folder")
        return NextResponse.json({
          success: true,
          files: [],
          design_email_sent: true
        })
      }

      const pdfFiles = allFiles
        .filter(file => {
          const isFile = file.resourcetype !== 'collection'
          const fileName = file.href.split('/').pop() || ''
          const isPdf = fileName.toLowerCase().endsWith('.pdf')
          return isFile && fileName && !fileName.startsWith('.') && isPdf
        })
        .map(file => {
          const fileName = decodeURIComponent(file.href.split('/').pop() || '')
          const barcode = fileName.replace(/\.pdf$/i, '')
          const viewUrl = `/api/client/design-files/view?file=${encodeURIComponent(fileName)}`
          const jpgUrl = `/api/client/design-files/view-jpg?file=${encodeURIComponent(fileName)}`
          
          return {
            name: fileName,
            url: viewUrl,
            jpgUrl: jpgUrl,
            size: parseInt(file.getcontentlength) || 0,
            created_at: file.getlastmodified || new Date().toISOString(),
            barcode
          }
        })

      console.log(`[Design Files] Found ${pdfFiles.length} PDF files in WebDAV`)

      const barcodes = pdfFiles.map(f => f.barcode)
      console.log(`[Design Files] Looking up barcodes:`, barcodes)

      const { data: barcodeData, error: barcodeError } = await supabase
        .from('Barcodes')
        .select('Barcode, Product')
        .in('Barcode', barcodes)

      if (barcodeError) {
        console.error('[Design Files] Error fetching barcodes:', barcodeError)
      }

      const barcodeMap = new Map<string, string>()
      if (barcodeData) {
        for (const item of barcodeData) {
          barcodeMap.set(item.Barcode, item.Product)
        }
      }
      console.log(`[Design Files] Found ${barcodeMap.size} product names`)

      designFiles = pdfFiles.map(file => ({
        ...file,
        productName: barcodeMap.get(file.barcode) || null
      }))

      console.log(`[Design Files] Returning ${designFiles.length} files with product names`)

    } catch (err) {
      console.error(`[Design Files] Error fetching from WebDAV:`, err)
      return NextResponse.json({
        success: true,
        files: [],
        design_email_sent: true
      })
    }

    console.log("[Design Files] Returning files:", designFiles.length)

    return NextResponse.json({
      success: true,
      files: designFiles,
      design_email_sent: true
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
