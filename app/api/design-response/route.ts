import { type NextRequest, NextResponse } from "next/server"
import { createServiceRoleClient } from "@/lib/supabase/server"

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const clientId = searchParams.get("clientId")

  if (!clientId) {
    return NextResponse.json({ success: false, message: "Client ID is required" }, { status: 400 })
  }

  try {
    const supabase = createServiceRoleClient()

    const { data, error } = await supabase
      .from("design_responses")
      .select("*")
      .eq("client_id", clientId)
      .order("created_at", { ascending: false })
      .limit(1)
      .single()

    if (error && error.code !== "PGRST116") {
      throw error
    }

    return NextResponse.json({
      success: true,
      data: data || null,
    })
  } catch (error) {
    console.error("Error fetching design response:", error)
    return NextResponse.json({ success: false, message: "Failed to fetch design response" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const clientId = searchParams.get("clientId")

  if (!clientId) {
    return NextResponse.json({ success: false, message: "Client ID is required" }, { status: 400 })
  }

  try {
    const body = await request.json()
    const { data: updateData } = body

    if (!updateData) {
      return NextResponse.json({ success: false, message: "Data is required" }, { status: 400 })
    }

    const supabase = createServiceRoleClient()

    // Check if design response already exists
    const { data: existing } = await supabase
      .from("design_responses")
      .select("id")
      .eq("client_id", clientId)
      .single()

    let result
    if (existing) {
      // Update existing record
      result = await supabase
        .from("design_responses")
        .update({ 
          data: updateData,
          updated_at: new Date().toISOString()
        })
        .eq("client_id", clientId)
        .select()
        .single()
    } else {
      // Create new record
      result = await supabase
        .from("design_responses")
        .insert({
          client_id: clientId,
          status: 'completed',
          data: updateData,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .select()
        .single()
    }

    if (result.error) {
      throw result.error
    }

    return NextResponse.json({
      success: true,
      data: result.data,
      message: existing ? "Design response updated" : "Design response created"
    })
  } catch (error) {
    console.error("Error updating design response:", error)
    return NextResponse.json({ success: false, message: "Failed to update design response" }, { status: 500 })
  }
}
