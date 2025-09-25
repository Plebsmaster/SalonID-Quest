import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

export async function POST(request: NextRequest) {
  try {
    console.log("[v0] Logout API: Processing logout request")
    
    // Create response with redirect to home
    const response = NextResponse.json({ 
      success: true, 
      message: "Logged out successfully" 
    })
    
    // Clear the session cookie server-side
    response.cookies.delete("sid_client")
    
    console.log("[v0] Logout API: Cookie cleared, logout successful")
    return response
  } catch (error) {
    console.error("[v0] Logout API: Error during logout:", error)
    
    // Even if there's an error, clear the cookie and respond
    const response = NextResponse.json({ 
      success: false, 
      message: "Logout error occurred" 
    }, { status: 500 })
    
    response.cookies.delete("sid_client")
    return response
  }
}