import { type NextRequest, NextResponse } from "next/server"
import { createServiceRoleClient } from "@/lib/supabase/server"
import { cookies } from "next/headers"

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

    // Clear the session cookies to ensure clean restart
    const response = NextResponse.json({ 
      success: true, 
      message: "Design deleted successfully" 
    })

    // Clear session cookies
    response.cookies.set("sid_client", "", {
      path: "/",
      expires: new Date(0),
    })
    response.cookies.set("sid_verified", "", {
      path: "/",
      expires: new Date(0),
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