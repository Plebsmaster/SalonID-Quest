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
    
    // Clear the session cookie server-side using the same parameters as when it was set
    const host = request.headers.get("host") || "localhost"
    const isProduction = process.env.NODE_ENV === "production"

    // Logic to determine the correct cookie domain (same as when setting)
    let cookieDomain: string | undefined
    if (isProduction) {
      cookieDomain = host.replace(/^www\./, "")
    } else if (host !== "localhost") {
      cookieDomain = host
    }

    const cookieOptions = {
      name: "sid_client",
      value: "", // Empty value to clear
      path: "/",
      httpOnly: true,
      secure: true,
      sameSite: "lax" as const,
      maxAge: 0, // Expire immediately
      domain: cookieDomain,
    }

    console.log("[v0] Logout API: Clearing cookies with options:", cookieOptions)
    response.cookies.set(cookieOptions)
    
    // Also clear the verification flag
    response.cookies.set({
      name: "sid_verified",
      value: "",
      path: "/",
      httpOnly: true,
      secure: true,
      sameSite: "lax" as const,
      maxAge: 0,
      domain: cookieDomain,
    })
    
    console.log("[v0] Logout API: Cookie cleared, logout successful")
    return response
  } catch (error) {
    console.error("[v0] Logout API: Error during logout:", error)
    
    // Even if there's an error, clear the cookie and respond
    const response = NextResponse.json({ 
      success: false, 
      message: "Logout error occurred" 
    }, { status: 500 })
    
    // Still try to clear cookie on error
    const host = request.headers.get("host") || "localhost"
    const isProduction = process.env.NODE_ENV === "production"

    let cookieDomain: string | undefined
    if (isProduction) {
      cookieDomain = host.replace(/^www\./, "")
    } else if (host !== "localhost") {
      cookieDomain = host
    }

    response.cookies.set({
      name: "sid_client",
      value: "",
      path: "/",
      httpOnly: true,
      secure: true,
      sameSite: "lax" as const,
      maxAge: 0,
      domain: cookieDomain,
    })
    
    // Also clear the verification flag
    response.cookies.set({
      name: "sid_verified",
      value: "",
      path: "/",
      httpOnly: true,
      secure: true,
      sameSite: "lax" as const,
      maxAge: 0,
      domain: cookieDomain,
    })
    
    return response
  }
}