import { type NextRequest, NextResponse } from "next/server"
import { createServiceRoleClient } from "@/lib/supabase/server"

const WEBDAV_URL = "https://webdav.hidrive.strato.com"

async function deleteFilesFromApproved(email: string, shopifyId: string): Promise<{ success: boolean; deletedFiles: string[]; error?: string }> {
  const deletedFiles: string[] = []
  const failedFiles: string[] = []
  
  try {
    const username = process.env.WEBDAV_USERNAME
    const password = process.env.WEBDAV_PASSWORD

    if (!username || !password) {
      console.log("[Reject Approved] Missing WebDAV credentials")
      return { success: false, deletedFiles, error: "Missing WebDAV credentials" }
    }

    const authHeader = Buffer.from(`${username}:${password}`).toString("base64")
    const folderName = `${email} - ${shopifyId}`
    const uploadedPath = `/SalonID/Graphic/Design/${folderName}/Regular/Uploaded`
    const approvedPath = `/SalonID/Graphic/Approved`

    console.log("[Reject Approved] Looking for files to delete from:", approvedPath)
    console.log("[Reject Approved] Based on source folder:", uploadedPath)

    const propfindXml = `<?xml version="1.0" encoding="utf-8"?>
<D:propfind xmlns:D="DAV:">
  <D:prop>
    <D:displayname/>
    <D:resourcetype/>
  </D:prop>
</D:propfind>`

    const listUploadedResponse = await fetch(`${WEBDAV_URL}${encodeURI(uploadedPath)}`, {
      method: "PROPFIND",
      headers: {
        "Authorization": `Basic ${authHeader}`,
        "Content-Type": "application/xml",
        "Depth": "1"
      },
      body: propfindXml
    })

    if (!listUploadedResponse.ok) {
      console.log("[Reject Approved] Failed to list Uploaded folder:", listUploadedResponse.status)
      return { success: false, deletedFiles, error: "Could not list uploaded files" }
    }

    const uploadedXml = await listUploadedResponse.text()
    console.log("[Reject Approved] Uploaded folder XML length:", uploadedXml.length)

    const hrefMatches = uploadedXml.match(/<[^>]*href[^>]*>([^<]+)<\/[^>]*href[^>]*>/gi) || []
    const files: string[] = []
    
    for (const match of hrefMatches) {
      const hrefContent = match.replace(/<[^>]*>/g, '')
      const decodedHref = decodeURIComponent(hrefContent)
      
      if (decodedHref.toLowerCase().endsWith('.pdf')) {
        const fileName = decodedHref.split('/').pop()
        if (fileName) {
          files.push(fileName)
        }
      }
    }

    console.log("[Reject Approved] PDF files found in Uploaded:", files)

    if (files.length === 0) {
      console.log("[Reject Approved] No PDF files found to delete")
      return { success: true, deletedFiles, error: "No PDF files found" }
    }

    for (const fileName of files) {
      const fileUrl = `${WEBDAV_URL}${encodeURI(approvedPath)}/${encodeURIComponent(fileName)}`
      
      console.log("[Reject Approved] Deleting:", fileUrl)

      const deleteResponse = await fetch(fileUrl, {
        method: "DELETE",
        headers: {
          "Authorization": `Basic ${authHeader}`
        }
      })

      if (deleteResponse.ok || deleteResponse.status === 204 || deleteResponse.status === 404) {
        deletedFiles.push(fileName)
        console.log("[Reject Approved] Successfully deleted:", fileName, "status:", deleteResponse.status)
      } else {
        failedFiles.push(fileName)
        const errorText = await deleteResponse.text().catch(() => '')
        console.log("[Reject Approved] Failed to delete:", fileName, "status:", deleteResponse.status, "error:", errorText.substring(0, 200))
      }
    }

    if (failedFiles.length > 0) {
      return { success: false, deletedFiles, error: `Failed to delete: ${failedFiles.join(', ')}` }
    }

    return { success: true, deletedFiles }
  } catch (error) {
    console.error("[Reject Approved] Error deleting files:", error)
    return { success: false, deletedFiles, error: String(error) }
  }
}

export async function POST(request: NextRequest) {
  console.log("[Reject Approved] Request received")
  
  try {
    const { clientEmail } = await request.json()
    
    if (!clientEmail) {
      return NextResponse.json({ success: false, error: "Client email is required" }, { status: 400 })
    }

    console.log("[Reject Approved] Processing rejection for:", clientEmail)

    const supabase = createServiceRoleClient()

    const { data: client, error: clientError } = await supabase
      .from("clients")
      .select("id, email, shopify_customer_id")
      .eq("email", clientEmail)
      .single()

    if (clientError || !client) {
      console.log("[Reject Approved] Client not found:", clientError)
      return NextResponse.json({ success: false, error: "Client not found" }, { status: 404 })
    }

    let shopifyCustomerId = client.shopify_customer_id

    if (!shopifyCustomerId) {
      console.log("[Reject Approved] shopify_customer_id missing from clients, trying design_responses...")
      const { data: designData } = await supabase
        .from("design_responses")
        .select("data")
        .eq("client_id", client.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .single()
      
      shopifyCustomerId = designData?.data?.shopify_customer_id
      console.log("[Reject Approved] shopify_customer_id from design_responses:", shopifyCustomerId)
    }

    const { error: updateError } = await supabase
      .from("design_responses")
      .update({ 
        design_status: "afgekeurd",
        design_feedback: "Status teruggedraaid door admin",
        design_email_sent: false
      })
      .eq("client_id", client.id)

    if (updateError) {
      console.error("[Reject Approved] Failed to update design_status:", updateError)
      return NextResponse.json({ success: false, error: "Failed to update status" }, { status: 500 })
    }

    console.log("[Reject Approved] Successfully updated design_status to afgekeurd")

    let deleteResult: { success: boolean; deletedFiles: string[]; error?: string } | null = null

    if (client.email && shopifyCustomerId) {
      console.log("[Reject Approved] Deleting files from Approved folder...")
      deleteResult = await deleteFilesFromApproved(client.email, shopifyCustomerId)
      console.log("[Reject Approved] Delete result:", deleteResult)
    } else {
      console.warn("[Reject Approved] Cannot delete files - missing email or shopify_customer_id")
      deleteResult = { success: false, deletedFiles: [], error: "Missing client identifier" }
    }

    return NextResponse.json({
      success: true,
      message: "Status teruggedraaid naar afgekeurd",
      deleteSuccess: deleteResult?.success ?? null,
      filesDeleted: deleteResult?.deletedFiles || [],
      deleteError: deleteResult?.error || null
    })

  } catch (error) {
    console.error("[Reject Approved] Error:", error)
    return NextResponse.json({ success: false, error: "Internal server error" }, { status: 500 })
  }
}
