import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { createServiceRoleClient } from "@/lib/supabase/server"
import { updateSession } from "@/lib/supabase/middleware"

export async function middleware(request: NextRequest) {
  console.log("[v0] Middleware: Processing request for:", request.nextUrl.pathname)
  console.log("[v0] Middleware: Request URL:", request.url)
  console.log("[v0] Middleware: Request headers:", Object.fromEntries(request.headers.entries()))
  console.log(
    "[v0] Middleware: All cookies:",
    request.cookies.getAll().map((c) => `${c.name}=${c.value}`),
  )

  if (request.nextUrl.pathname.startsWith("/admin")) {
    console.log("[v0] Middleware: Admin route detected, using Supabase auth")
    return await updateSession(request)
  }

  // Only protect dashboard routes
  if (request.nextUrl.pathname.startsWith("/dashboard")) {
    console.log("[v0] Middleware: Dashboard route detected, checking authentication")
    const clientId = request.cookies.get("sid_client")?.value
    const sessionVerified = request.cookies.get("sid_verified")?.value
    console.log("[v0] Middleware: Client ID from cookie:", clientId ? `present (${clientId})` : "missing")
    console.log("[v0] Middleware: Session verified:", sessionVerified ? "yes" : "no")

    if (!clientId) {
      console.log("[v0] Middleware: No session cookie, checking for email with design_responses...")
      
      // Check if this is a returning user who needs OTP
      const referer = request.headers.get("referer")
      const fromLogout = referer?.includes("dashboard") || false
      
      if (fromLogout) {
        // User was on dashboard and is trying to return - needs OTP
        console.log("[v0] Middleware: User trying to return to dashboard, needs OTP")
        const response = NextResponse.redirect(new URL("/?needsOtp=true", request.url))
        return response
      }
      
      console.log("[v0] Middleware: Redirecting to home")
      return NextResponse.redirect(new URL("/", request.url))
    }

    try {
      console.log("[v0] Middleware: Creating Supabase service role client...")
      const supabase = createServiceRoleClient()
      console.log("[v0] Middleware: Looking up client with ID:", clientId)
      const { data: client, error } = await supabase.from("clients").select("id, email").eq("id", clientId).single()

      if (error || !client) {
        console.log("[v0] Middleware: Client lookup failed:", error?.message || "Client not found")
        throw new Error("Client not found")
      }

      console.log("[v0] Middleware: Client found:", client.email)
      
      // Check if user has a design_responses entry
      const { data: designResponse } = await supabase
        .from("design_responses")
        .select("id")
        .eq("client_id", clientId)
        .single()
      
      // If client has no design responses (was deleted by admin), clear cookies and redirect to home
      if (!designResponse) {
        console.log("[v0] Middleware: Client has no design responses, clearing cookies and redirecting to home")
        const response = NextResponse.redirect(new URL("/", request.url))
        response.cookies.delete("sid_client")
        response.cookies.delete("sid_verified")
        return response
      }
      
      // If client has design but no session verification, needs OTP
      if (!sessionVerified) {
        console.log("[v0] Middleware: Client has design but no session verification, needs OTP")
        // Clear the cookie and redirect to home with OTP flag
        const response = NextResponse.redirect(new URL(`/?email=${encodeURIComponent(client.email)}&needsOtp=true`, request.url))
        response.cookies.delete("sid_client")
        response.cookies.delete("sid_verified")
        return response
      }
      
      // Add client info to headers for the dashboard to use
      const response = NextResponse.next()
      response.headers.set("x-client-id", client.id)
      response.headers.set("x-client-email", client.email)
      console.log("[v0] Middleware: Headers set, proceeding to dashboard")

      return response
    } catch (error) {
      console.error("[v0] Middleware: Session verification failed:", error)
      // Invalid session, clear cookies and redirect
      const response = NextResponse.redirect(new URL("/", request.url))
      response.cookies.delete("sid_client")
      response.cookies.delete("sid_verified")
      console.log("[v0] Middleware: Cleared invalid session, redirecting to home")
      return response
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/dashboard", "/dashboard/:path*", "/admin/:path*"],
}
