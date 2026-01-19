import { type NextRequest, NextResponse } from "next/server"
import { createServiceRoleClient } from "@/lib/supabase/server"
import { cookies } from "next/headers"

const STORAGE_BUCKET = 'salonid'

interface DesignFile {
  name: string
  url: string
  size: number
  created_at: string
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

    const baseFolders: string[] = []
    
    if (designResponse.storage_folder) {
      baseFolders.push(designResponse.storage_folder)
      console.log("[Design Files] Using stored folder path:", designResponse.storage_folder)
    }
    
    if (client.shopify_customer_id) {
      baseFolders.push(`${client.email}-${client.shopify_customer_id}`)
      baseFolders.push(`${client.email} - ${client.shopify_customer_id}`)
    }
    
    const { data: orders } = await supabase
      .from('shopify_orders')
      .select('shopify_order_id')
      .eq('client_id', client.id)
      .order('created_at', { ascending: false })
      .limit(5)

    if (orders && orders.length > 0) {
      for (const order of orders) {
        if (order.shopify_order_id) {
          baseFolders.push(`${client.email}-${order.shopify_order_id}`)
          baseFolders.push(`${client.email} - ${order.shopify_order_id}`)
        }
      }
    }
    
    baseFolders.push(client.email)

    const possibleFolders: string[] = []
    for (const base of baseFolders) {
      possibleFolders.push(base)
      possibleFolders.push(`${base}/Regular/Uploaded`)
      possibleFolders.push(`${base}/Regular`)
      possibleFolders.push(`${base}/Uploaded`)
    }

    console.log("[Design Files] Checking folders:", possibleFolders)

    let allDesignFiles: DesignFile[] = []

    for (const folderPath of possibleFolders) {
      try {
        const { data: files, error: listError } = await supabase.storage
          .from(STORAGE_BUCKET)
          .list(folderPath)

        if (listError) {
          console.log(`[Design Files] No files in ${folderPath}:`, listError.message)
          continue
        }

        if (files && files.length > 0) {
          console.log(`[Design Files] Found ${files.length} files in ${folderPath}`)
          
          const filesFromFolder = files
            .filter(file => !file.name.startsWith('.') && file.name !== '.emptyFolderPlaceholder')
            .map(file => {
              const { data: urlData } = supabase.storage
                .from(STORAGE_BUCKET)
                .getPublicUrl(`${folderPath}/${file.name}`)

              return {
                name: file.name,
                url: urlData.publicUrl,
                size: file.metadata?.size || 0,
                created_at: file.created_at || new Date().toISOString()
              }
            })
          
          allDesignFiles = [...allDesignFiles, ...filesFromFolder]
        }
      } catch (err) {
        console.log(`[Design Files] Error checking ${folderPath}:`, err)
      }
    }

    const designFiles = allDesignFiles

    console.log("[Design Files] Found files:", designFiles.length)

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
