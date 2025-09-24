import { type NextRequest, NextResponse } from "next/server"
import { createServiceRoleClient } from "@/lib/supabase/server"
import { cookies } from "next/headers"

export async function POST(request: NextRequest) {
  try {
    const { submissionId } = await request.json()

    if (!submissionId) {
      return NextResponse.json({ success: false, message: "Submission ID is required" }, { status: 400 })
    }

    // Get authenticated client session
    const cookieStore = await cookies()
    const sessionCookie = cookieStore.get("sid_client")

    if (!sessionCookie?.value) {
      return NextResponse.json({ success: false, message: "Unauthorized - no session" }, { status: 401 })
    }

    // Use service role to verify session and get client email
    const supabase = createServiceRoleClient()
    const { data: client, error: clientError } = await supabase
      .from("clients")
      .select("email")
      .eq("id", sessionCookie.value)
      .single()

    if (clientError || !client) {
      return NextResponse.json({ success: false, message: "Unauthorized - invalid session" }, { status: 401 })
    }

    const email = client.email
    console.log("[v0] Verifying design ownership for authenticated user:", { submissionId, email })

    // Get client's full record
    const { data: fullClient } = await supabase
      .from("clients")
      .select("*")
      .eq("email", email)
      .single()

    if (!fullClient) {
      return NextResponse.json({ success: false, message: "Client not found" }, { status: 404 })
    }

    // Verify the design response exists and belongs to the authenticated user
    const { data: verifyDesign, error: verifyError } = await supabase
      .from('design_responses')
      .select('id, client_id, status')
      .eq('id', submissionId)
      .eq('client_id', fullClient.id)
      .single()

    if (verifyError || !verifyDesign) {
      return NextResponse.json({ success: false, message: "Design not found or does not belong to user" }, { status: 404 })
    }

    if (verifyDesign.status === 'locked') {
      return NextResponse.json({ success: false, message: "Design is locked and cannot be modified" }, { status: 403 })
    }

    // Since we only have one design per client, this is essentially a no-op
    // We just update the timestamp to indicate recent activity
    const { data, error: updateError } = await supabase
      .from('design_responses')
      .update({ 
        updated_at: new Date().toISOString()
      })
      .eq('id', submissionId)
      .eq('client_id', fullClient.id)
      .select()

    if (updateError) {
      console.error("[v0] Error updating design response:", updateError)
      return NextResponse.json(
        { success: false, message: "Failed to update design" },
        { status: 500 }
      )
    }

    if (!data || data.length === 0) {
      return NextResponse.json({ success: false, message: "Design not found after update" }, { status: 404 })
    }

    console.log("[v0] Successfully verified design ownership:", data[0])
    return NextResponse.json({
      success: true,
      message: "Design verified successfully",
      data: data[0],
    })
  } catch (error) {
    console.error("[v0] Error setting active submission:", error)
    return NextResponse.json(
      {
        success: false,
        message: "Failed to update active submission",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
