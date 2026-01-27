import { type NextRequest, NextResponse } from "next/server"
import { createServiceRoleClient } from "@/lib/supabase/server"
import { cookies } from "next/headers"

const WEBDAV_URL = "https://webdav.hidrive.strato.com"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const fileName = searchParams.get('file')
    const page = parseInt(searchParams.get('page') || '1')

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
      console.error(`[Design Files JPG] Failed to fetch file: ${response.status}`)
      return NextResponse.json({ error: "File not found" }, { status: 404 })
    }

    const pdfBuffer = await response.arrayBuffer()

    try {
      const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs')
      const { createCanvas } = await import('canvas')
      const sharp = (await import('sharp')).default
      
      const loadingTask = pdfjs.getDocument({ data: new Uint8Array(pdfBuffer) })
      const pdfDoc = await loadingTask.promise
      
      const pageNum = Math.min(Math.max(1, page), pdfDoc.numPages)
      const pdfPage = await pdfDoc.getPage(pageNum)
      
      const scale = 2.0
      const viewport = pdfPage.getViewport({ scale })
      
      const canvas = createCanvas(viewport.width, viewport.height)
      const context = canvas.getContext('2d')
      
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      await pdfPage.render({
        canvasContext: context as any,
        viewport: viewport
      } as any).promise
      
      const pngBuffer = canvas.toBuffer('image/png')
      
      const jpgBuffer = await sharp(pngBuffer)
        .jpeg({ quality: 85 })
        .toBuffer()

      console.log(`[Design Files JPG] Serving JPG for: ${fileName}, page: ${pageNum}, size: ${jpgBuffer.length} bytes`)

      return new NextResponse(new Uint8Array(jpgBuffer), {
        headers: {
          'Content-Type': 'image/jpeg',
          'Content-Disposition': `inline; filename="${fileName.replace('.pdf', '')}_page${pageNum}.jpg"`,
          'Content-Length': jpgBuffer.length.toString(),
          'Cache-Control': 'private, max-age=3600',
          'X-Content-Type-Options': 'nosniff',
          'X-Total-Pages': pdfDoc.numPages.toString()
        }
      })

    } catch (renderError) {
      console.error('[Design Files JPG] PDF rendering error:', renderError)
      return NextResponse.json({ 
        error: "Failed to convert PDF to image",
        details: renderError instanceof Error ? renderError.message : 'Unknown error'
      }, { status: 500 })
    }

  } catch (error) {
    console.error("[Design Files JPG] Error:", error)
    return NextResponse.json(
      { error: "Failed to view file" },
      { status: 500 }
    )
  }
}
