import { type NextRequest, NextResponse } from "next/server"
import { createServiceRoleClient } from "@/lib/supabase/server"
import { cookies } from "next/headers"

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    const sessionCookie = cookieStore.get("sid_client")

    if (!sessionCookie?.value) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { status, feedback } = body

    if (!status || !['goedgekeurd', 'afgekeurd'].includes(status)) {
      return NextResponse.json({ success: false, message: "Invalid status" }, { status: 400 })
    }

    if (status === 'afgekeurd' && (!feedback || feedback.trim().length === 0)) {
      return NextResponse.json({ success: false, message: "Feedback is required for rejection" }, { status: 400 })
    }

    const supabase = createServiceRoleClient()

    const { data: client, error: clientError } = await supabase
      .from("clients")
      .select("id")
      .eq("id", sessionCookie.value)
      .single()

    if (clientError || !client) {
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

    if (fetchError || !latestResponse) {
      return NextResponse.json({ success: false, message: "No design response found" }, { status: 404 })
    }

    const { error: updateError } = await supabase
      .from("design_responses")
      .update(updateData)
      .eq("id", latestResponse.id)

    if (updateError) {
      console.error("[Design Status] Update error:", updateError)
      return NextResponse.json({ success: false, message: "Failed to update status" }, { status: 500 })
    }

    return NextResponse.json({ 
      success: true, 
      message: status === 'goedgekeurd' ? 'Design goedgekeurd!' : 'Feedback verzonden'
    })

  } catch (error) {
    console.error("[Design Status] Error:", error)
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
