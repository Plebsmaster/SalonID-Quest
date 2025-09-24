import { createServerClient } from "@supabase/ssr"
import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json()

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 })
    }

    const supabase = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          // Not needed for server-side operations
        },
      },
    })

    // First get the client
    const { data: client, error: clientError } = await supabase
      .from("clients")
      .select("*")
      .eq("email", email)
      .single()

    if (clientError && clientError.code !== "PGRST116") {
      console.error("Database error:", clientError)
      return NextResponse.json({ error: "Failed to fetch client" }, { status: 500 })
    }

    if (!client) {
      return NextResponse.json({ submissions: [] })
    }

    // Get design response for this client
    const { data: designResponse, error } = await supabase
      .from("design_responses")
      .select("*")
      .eq("client_id", client.id)
      .single()

    if (error && error.code !== "PGRST116") {
      console.error("Database error:", error)
      return NextResponse.json({ error: "Failed to fetch submissions" }, { status: 500 })
    }

    // Convert design response to submission format for compatibility
    const submissions = designResponse ? [{
      id: designResponse.id,
      created_at: designResponse.created_at,
      updated_at: designResponse.updated_at,
      email: client.email,
      first_name: client.first_name || designResponse.data?.first_name,
      last_name: client.last_name || designResponse.data?.last_name,
      phone: client.phone || designResponse.data?.phone,
      style: designResponse.data?.style || designResponse.data?.Template,
      text_color: designResponse.data?.text_color,
      color_palette: designResponse.data?.color_palette,
      color_mode: designResponse.data?.color_mode,
      ingredients: designResponse.data?.ingredients || [],
      product_colors: designResponse.data?.product_colors || {},
      agree_terms: designResponse.data?.agree_terms || false,
      subscribe_newsletter: designResponse.data?.subscribe_newsletter || false
    }] : []

    return NextResponse.json({ submissions })
  } catch (error) {
    console.error("API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
