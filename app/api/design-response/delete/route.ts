import { type NextRequest, NextResponse } from "next/server"
import { createServiceRoleClient } from "@/lib/supabase/server"
import { cookies } from "next/headers"
import { getCookieDomain } from "@/lib/cookies"
import { syncHubSpotVragenlijst } from "@/lib/hubspot/sync"

export async function DELETE(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    const clientId = cookieStore.get("sid_client")?.value

    if (!clientId) {
      return NextResponse.json({ success: false, message: "Not authenticated" }, { status: 401 })
    }

    const supabase = createServiceRoleClient()

    // Haal email op voor HubSpot sync
    const { data: clientData } = await supabase
      .from("clients")
      .select("email")
      .eq("id", clientId)
      .single()

    const { error } = await supabase
      .from("design_responses")
      .delete()
      .eq("client_id", clientId)

    if (error) {
      console.error("[Delete Design] Error deleting design response:", error)
      return NextResponse.json({ success: false, message: "Failed to delete design" }, { status: 500 })
    }

    console.log("[Delete Design] Successfully deleted design for client:", clientId)

    // Sync met HubSpot — zet vlag terug op No
    if (clientData?.email) {
      await syncHubSpotVragenlijst(clientData.email, "No")
    }

    const response = NextResponse.json({ success: true, message: "Design deleted successfully" })

    const host = request.headers.get("host") || "localhost"
    const cookieDomain = getCookieDomain(host)

    response.cookies.set("sid_client", "", { path: "/", expires: new Date(0), domain: cookieDomain })
    response.cookies.set("sid_verified", "", { path: "/", expires: new Date(0), domain: cookieDomain })

    return response
  } catch (error) {
    console.error("[Delete Design] Unexpected error:", error)
    return NextResponse.json({ success: false, message: "An unexpected error occurred" }, { status: 500 })
  }
}
