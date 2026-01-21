import { type NextRequest, NextResponse } from "next/server"
import { createServiceRoleClient } from "@/lib/supabase/server"
import { cookies } from "next/headers"

const WEBDAV_URL = "https://webdav.hidrive.strato.com"

async function copyFilesToApproved(email: string, shopifyId: string): Promise<{ success: boolean; copiedFiles: string[]; error?: string }> {
  const copiedFiles: string[] = []
  const failedFiles: string[] = []
  
  try {
    const username = process.env.WEBDAV_USERNAME
    const password = process.env.WEBDAV_PASSWORD

    if (!username || !password) {
      console.log("[Design Status] Missing WebDAV credentials")
      return { success: false, copiedFiles }
    }

    const authHeader = Buffer.from(`${username}:${password}`).toString("base64")
    const folderName = `${email} - ${shopifyId}`
    const uploadedPath = `/users/salonid.design/SalonID/Graphic/Design/${folderName}/Uploaded`
    const approvedPath = `/users/salonid.design/SalonID/Graphic/Approved`

    console.log("[Design Status] Copying files from:", uploadedPath, "to:", approvedPath)

    // First, list files in Uploaded folder
    const propfindXml = `<?xml version="1.0" encoding="utf-8"?>
<D:propfind xmlns:D="DAV:">
  <D:prop>
    <D:displayname/>
    <D:resourcetype/>
  </D:prop>
</D:propfind>`

    const listResponse = await fetch(`${WEBDAV_URL}${encodeURI(uploadedPath)}`, {
      method: "PROPFIND",
      headers: {
        "Authorization": `Basic ${authHeader}`,
        "Content-Type": "application/xml",
        "Depth": "1"
      },
      body: propfindXml
    })

    if (!listResponse.ok) {
      console.log("[Design Status] Failed to list Uploaded folder:", listResponse.status)
      return { success: false, copiedFiles }
    }

    const xml = await listResponse.text()
    console.log("[Design Status] PROPFIND response received, length:", xml.length)

    // Parse file names from XML - extract hrefs and filter for PDFs
    // Match both <D:href> and <d:href> (case-insensitive namespace)
    const hrefMatches = xml.match(/<[dD]:href>([^<]+)<\/[dD]:href>/gi) || 
                        xml.match(/<href>([^<]+)<\/href>/gi) || []
    const files: string[] = []
    
    console.log("[Design Status] Found", hrefMatches.length, "href entries")
    
    for (const match of hrefMatches) {
      // Remove any namespace prefix and tags
      const href = match.replace(/<\/?[^>]+>/gi, '')
      const decodedHref = decodeURIComponent(href)
      
      // Extract filename from the end of the path
      const fileName = decodedHref.split('/').filter(s => s).pop() || ''
      
      // Only include PDF files (skip directories and non-PDF files)
      if (fileName && fileName.toLowerCase().endsWith('.pdf')) {
        files.push(fileName)
        console.log("[Design Status] Found PDF file:", fileName)
      }
    }

    console.log("[Design Status] Total PDF files to copy:", files.length)

    if (files.length === 0) {
      console.log("[Design Status] No PDF files found to copy")
      return { success: true, copiedFiles }
    }

    // Ensure Approved folder exists
    await fetch(`${WEBDAV_URL}${encodeURI(approvedPath)}`, {
      method: "MKCOL",
      headers: {
        "Authorization": `Basic ${authHeader}`
      }
    })

    // Copy each file to Approved folder
    for (const fileName of files) {
      const sourceUrl = `${WEBDAV_URL}${encodeURI(uploadedPath)}/${encodeURIComponent(fileName)}`
      const destUrl = `${WEBDAV_URL}${encodeURI(approvedPath)}/${encodeURIComponent(fileName)}`

      console.log("[Design Status] Copying:", fileName, "from", sourceUrl, "to", destUrl)

      const copyResponse = await fetch(sourceUrl, {
        method: "COPY",
        headers: {
          "Authorization": `Basic ${authHeader}`,
          "Destination": destUrl,
          "Overwrite": "T"
        }
      })

      if (copyResponse.ok || copyResponse.status === 201 || copyResponse.status === 204) {
        copiedFiles.push(fileName)
        console.log("[Design Status] Successfully copied:", fileName)
      } else {
        failedFiles.push(fileName)
        const errorText = await copyResponse.text().catch(() => '')
        console.log("[Design Status] Failed to copy:", fileName, "status:", copyResponse.status, "error:", errorText.substring(0, 200))
      }
    }

    // Success only if we found files and copied all of them
    const allCopied = failedFiles.length === 0
    const hasFiles = files.length > 0
    
    if (!hasFiles) {
      console.log("[Design Status] No PDF files found in Uploaded folder")
      return { success: true, copiedFiles, error: 'No PDF files found' }
    }
    
    if (!allCopied) {
      console.log("[Design Status] Some files failed to copy:", failedFiles)
      return { success: false, copiedFiles, error: `Failed to copy: ${failedFiles.join(', ')}` }
    }

    return { success: true, copiedFiles }
  } catch (error) {
    console.error("[Design Status] Error copying files:", error)
    return { success: false, copiedFiles, error: String(error) }
  }
}

export async function POST(request: NextRequest) {
  console.log("[Design Status POST] Request received")
  try {
    const cookieStore = await cookies()
    const sessionCookie = cookieStore.get("sid_client")
    console.log("[Design Status POST] Session cookie:", sessionCookie?.value ? `${sessionCookie.value.substring(0, 8)}...` : 'MISSING')

    if (!sessionCookie?.value) {
      console.log("[Design Status POST] Unauthorized - no session cookie")
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { status, feedback } = body
    console.log("[Design Status POST] Request body:", { status, feedback: feedback ? `${feedback.substring(0, 20)}...` : null })

    if (!status || !['goedgekeurd', 'afgekeurd'].includes(status)) {
      console.log("[Design Status POST] Invalid status:", status)
      return NextResponse.json({ success: false, message: "Invalid status" }, { status: 400 })
    }

    if (status === 'afgekeurd' && (!feedback || feedback.trim().length === 0)) {
      console.log("[Design Status POST] Missing feedback for rejection")
      return NextResponse.json({ success: false, message: "Feedback is required for rejection" }, { status: 400 })
    }

    const supabase = createServiceRoleClient()

    const { data: client, error: clientError } = await supabase
      .from("clients")
      .select("id, email, shopify_customer_id")
      .eq("id", sessionCookie.value)
      .single()

    console.log("[Design Status POST] Client lookup:", { found: !!client, email: client?.email, shopify_customer_id: client?.shopify_customer_id, error: clientError?.message })

    if (clientError || !client) {
      console.log("[Design Status POST] Client not found for session:", sessionCookie.value)
      return NextResponse.json({ success: false, message: "Client not found" }, { status: 404 })
    }

    const updateData: { design_status: string; design_feedback?: string; design_email_sent?: boolean } = {
      design_status: status
    }

    if (status === 'afgekeurd') {
      updateData.design_feedback = feedback.trim()
      updateData.design_email_sent = false
    } else {
      updateData.design_feedback = null as any
    }

    const { data: latestResponse, error: fetchError } = await supabase
      .from("design_responses")
      .select("id")
      .eq("client_id", client.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .single()

    console.log("[Design Status POST] Design response lookup:", { found: !!latestResponse, id: latestResponse?.id, error: fetchError?.message })

    if (fetchError || !latestResponse) {
      console.log("[Design Status POST] No design response found for client:", client.id)
      return NextResponse.json({ success: false, message: "No design response found" }, { status: 404 })
    }

    console.log("[Design Status POST] Updating design_responses with:", updateData)
    const { error: updateError } = await supabase
      .from("design_responses")
      .update(updateData)
      .eq("id", latestResponse.id)

    if (updateError) {
      console.error("[Design Status POST] Update error:", updateError)
      return NextResponse.json({ success: false, message: "Failed to update status" }, { status: 500 })
    }

    console.log("[Design Status POST] Successfully updated design status to:", status)

    let copyResult: { success: boolean; copiedFiles: string[]; error?: string } | null = null

    // If approved, copy PDF files to Approved folder
    if (status === 'goedgekeurd') {
      // Try to get shopify_customer_id from design_responses if missing from clients
      let shopifyCustomerId = client.shopify_customer_id
      
      if (!shopifyCustomerId && client.email) {
        console.log("[Design Status POST] shopify_customer_id missing from clients, trying design_responses...")
        const { data: designData } = await supabase
          .from("design_responses")
          .select("data")
          .eq("client_id", client.id)
          .order("created_at", { ascending: false })
          .limit(1)
          .single()
        
        shopifyCustomerId = designData?.data?.shopify_customer_id
        console.log("[Design Status POST] shopify_customer_id from design_responses:", shopifyCustomerId)
      }

      if (client.email && shopifyCustomerId) {
        console.log("[Design Status POST] Copying files to Approved folder...")
        copyResult = await copyFilesToApproved(client.email, shopifyCustomerId)
        console.log("[Design Status POST] Copy result:", copyResult)
      } else {
        console.warn("[Design Status POST] Cannot copy files - missing email or shopify_customer_id:", {
          email: client.email,
          shopify_customer_id: shopifyCustomerId
        })
        copyResult = { 
          success: false, 
          copiedFiles: [], 
          error: 'Missing client identifier for file copy' 
        }
      }
    }

    return NextResponse.json({ 
      success: true, 
      message: status === 'goedgekeurd' ? 'Design goedgekeurd!' : 'Feedback verzonden',
      copySuccess: copyResult?.success ?? null,
      filesCopied: copyResult?.copiedFiles || [],
      copyError: copyResult?.error || null
    })

  } catch (error) {
    console.error("[Design Status POST] Error:", error)
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    const sessionCookie = cookieStore.get("sid_client")

    if (!sessionCookie?.value) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 })
    }

    const supabase = createServiceRoleClient()

    const { data: designResponse, error } = await supabase
      .from("design_responses")
      .select("design_status, design_feedback")
      .eq("client_id", sessionCookie.value)
      .order("created_at", { ascending: false })
      .limit(1)
      .single()

    if (error) {
      return NextResponse.json({ 
        success: true, 
        design_status: 'afwachten',
        design_feedback: null
      })
    }

    return NextResponse.json({
      success: true,
      design_status: designResponse?.design_status || 'afwachten',
      design_feedback: designResponse?.design_feedback || null
    })

  } catch (error) {
    console.error("[Design Status] Error:", error)
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 })
  }
}
