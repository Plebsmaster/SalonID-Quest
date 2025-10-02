import { type NextRequest, NextResponse } from "next/server"
import { cookies } from "next/headers"
import { createServiceRoleClient } from "@/lib/supabase/server"

export async function POST(request: NextRequest) {
  try {
    console.log("[Retake] API called - checking eligibility for questionnaire retake")
    
    // Get the current cookies
    const cookieStore = await cookies()
    
    // Get the client ID from the session cookie
    const clientId = cookieStore.get("sid_client")?.value
    
    if (!clientId) {
      console.log("[Retake] No client session found")
      return NextResponse.json(
        { success: false, message: "No active session found" },
        { status: 401 }
      )
    }
    
    console.log(`[Retake] Checking design status for client: ${clientId}`)
    
    // Create Supabase service role client to check design status
    const supabase = createServiceRoleClient()
    
    // Check the current design response status
    const { data: designResponse, error: designError } = await supabase
      .from("design_responses")
      .select("status")
      .eq("client_id", clientId)
      .single()
    
    if (designError || !designResponse) {
      console.log("[Retake] No design response found for client")
      return NextResponse.json(
        { success: false, message: "No design found" },
        { status: 404 }
      )
    }
    
    // Only allow retaking if the design status is "unlocked"
    if (designResponse.status !== "unlocked") {
      console.log(`[Retake] Design status is '${designResponse.status}', retake not allowed`)
      return NextResponse.json(
        { success: false, message: "Design is locked and cannot be modified" },
        { status: 403 }
      )
    }
    
    console.log("[Retake] Design status is 'unlocked', allowing retake")
    
    // Create response
    const response = NextResponse.json({
      success: true,
      message: "Session cleared for retaking questionnaire"
    })
    
    // Set a flag cookie to indicate the user is retaking the questionnaire
    response.cookies.set("retaking_questionnaire", "true", {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60, // 1 hour expiry
    })
    
    // Keep the client ID and verification status
    // This ensures the user remains logged in but can start fresh
    response.cookies.set("sid_client", clientId, {
      httpOnly: true,
      sameSite: "lax", 
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    })
    
    response.cookies.set("sid_verified", "true", {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 days  
    })
    
    console.log("[Retake] Session prepared for questionnaire retake")
    
    return response
  } catch (error) {
    console.error("[Retake] Error processing retake request:", error)
    return NextResponse.json(
      { success: false, message: "Failed to process retake request" },
      { status: 500 }
    )
  }
}