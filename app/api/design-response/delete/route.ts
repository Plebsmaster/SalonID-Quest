import { type NextRequest, NextResponse } from "next/server"
import { createServiceRoleClient } from "@/lib/supabase/server"
import { cookies } from "next/headers"
import { getCookieDomain } from "@/lib/cookies"

async function syncHubSpotStatus(clientId: string) {
  const edgeFunctionUrl = process.env.SUPABASE_EDGE_FUNCTION_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!edgeFunctionUrl || !serviceRoleKey) {
    console.warn("[Delete Design] Missing SUPABASE_EDGE_FUNCTION_URL or SUPABASE_SERVICE_ROLE_KEY - skipping HubSpot sync")
    return
  }

  try {
    const response = await fetch(edgeFunctionUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${serviceRoleKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ clientId })
    })

    if (response.ok) {
      const result = await response.json()
      console.log("[Delete Design] HubSpot sync successful:", result)
    } else {
      const errorText = await response.text()
      console.error("[Delete Design] HubSpot sync failed:", response.status, errorText)
    }
  } catch (error) {
    console.error("[Delete Design] HubSpot sync error:", error)
  }
}

export async function DELETE(request: NextRequest) {
  try {
    // Get client ID from session cookie
    const cookieStore = await cookies()
    const clientId = cookieStore.get("sid_client")?.value

    if (!clientId) {
      return NextResponse.json({ 
        success: false, 
        message: "Not authenticated" 
      }, { status: 401 })
    }

    // Create Supabase service role client
    const supabase = createServiceRoleClient()

    // Delete the design_response for this client
    const { error } = await supabase
      .from("design_responses")
      .delete()
      .eq("client_id", clientId)

    if (error) {
      console.error("[Delete Design] Error deleting design response:", error)
      return NextResponse.json({ 
        success: false, 
        message: "Failed to delete design" 
      }, { status: 500 })
    }

    console.log("[Delete Design] Successfully deleted design for client:", clientId)

    // Sync with HubSpot to update the design status flag
    await syncHubSpotStatus(clientId)

    // Clear the session cookies to ensure clean restart
    const response = NextResponse.json({ 
      success: true, 
      message: "Design deleted successfully" 
    })

    // Clear session cookies with proper domain for subdomains
    const host = request.headers.get("host") || "localhost"
    const cookieDomain = getCookieDomain(host)
    
    response.cookies.set("sid_client", "", {
      path: "/",
      expires: new Date(0),
      domain: cookieDomain,
    })
    response.cookies.set("sid_verified", "", {
      path: "/",
      expires: new Date(0),
      domain: cookieDomain,
    })

    return response

  } catch (error) {
    console.error("[Delete Design] Unexpected error:", error)
    return NextResponse.json({ 
      success: false, 
      message: "An unexpected error occurred" 
    }, { status: 500 })
  }
}