import { NextResponse } from "next/server"
import { cookies } from "next/headers"

export async function POST() {
  try {
    const cookieStore = await cookies()
    
    // Clear the retaking flag
    const response = NextResponse.json({ success: true })
    response.cookies.delete("retaking_questionnaire")
    
    console.log("[Clear Retaking] Cleared retaking flag cookie")
    
    return response
  } catch (error) {
    console.error("[Clear Retaking] Error clearing retaking cookie:", error)
    return NextResponse.json({ success: false }, { status: 500 })
  }
}