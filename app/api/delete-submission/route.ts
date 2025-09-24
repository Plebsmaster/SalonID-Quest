import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function DELETE(request: NextRequest) {
  try {
    const { submissionId, email } = await request.json()

    if (!submissionId || !email) {
      return NextResponse.json({ success: false, message: "Submission ID and email are required" }, { status: 400 })
    }

    const supabase = await createClient()

    // Get client first
    const { data: client } = await supabase
      .from("clients")
      .select("id")
      .eq("email", email)
      .single()

    if (!client) {
      return NextResponse.json(
        { success: false, message: "Client not found" },
        { status: 404 },
      )
    }

    // Delete the design response (only if not locked and belongs to the client)
    const { data, error } = await supabase
      .from("design_responses")
      .delete()
      .eq("id", submissionId)
      .eq("client_id", client.id)
      .eq("status", "editable") // Only delete if editable (not locked)
      .select()

    if (error) {
      console.error("[v0] Error deleting design response:", error)
      throw new Error(`Failed to delete design response: ${error.message}`)
    }

    if (!data || data.length === 0) {
      return NextResponse.json(
        { success: false, message: "Design not found, already deleted, or is locked" },
        { status: 404 },
      )
    }

    return NextResponse.json({
      success: true,
      message: "Submission deleted successfully",
    })
  } catch (error) {
    console.error("[v0] Error deleting submission:", error)
    return NextResponse.json(
      {
        success: false,
        message: "Failed to delete submission",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
