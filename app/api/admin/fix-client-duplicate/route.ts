import { NextRequest, NextResponse } from "next/server"
import { createServerClient } from "@supabase/ssr"
import { createServiceRoleClient } from "@/lib/supabase/server"

export async function POST(request: NextRequest) {
  // Auth check
  const supabaseAuth = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { getAll: () => request.cookies.getAll(), setAll: () => {} } }
  )
  const { data: { user }, error: authError } = await supabaseAuth.auth.getUser()
  if (authError || !user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const supabase = createServiceRoleClient()

  const { data: adminUser } = await supabase
    .from("admin_users").select("id").eq("email", user.email).eq("is_active", true).single()
  if (!adminUser) return NextResponse.json({ error: "Forbidden" }, { status: 403 })

  const body = await request.json()
  const { email, shopify_customer_id } = body

  if (!email || !shopify_customer_id) {
    return NextResponse.json({ error: "email and shopify_customer_id required" }, { status: 400 })
  }

  // 1. Find the target client (the one who filled in the questionnaire)
  const { data: targetClient } = await supabase
    .from("clients").select("id, email, shopify_customer_id").eq("email", email).single()

  if (!targetClient) return NextResponse.json({ error: `Client not found: ${email}` }, { status: 404 })

  // 2. Find the other client that currently holds this shopify_customer_id
  const { data: duplicate } = await supabase
    .from("clients").select("id, email, shopify_customer_id")
    .eq("shopify_customer_id", shopify_customer_id)
    .neq("id", targetClient.id)
    .single()

  let steps: string[] = []

  if (duplicate) {
    // Check if the duplicate has design_responses
    const { data: dupeResponses } = await supabase
      .from("design_responses").select("id").eq("client_id", duplicate.id).limit(1)

    if (dupeResponses && dupeResponses.length > 0) {
      // Re-link those design_responses to the target client instead
      await supabase.from("design_responses")
        .update({ client_id: targetClient.id })
        .eq("client_id", duplicate.id)
      steps.push(`Moved ${dupeResponses.length} design_response(s) from duplicate (${duplicate.email}) to ${email}`)
    }

    // Nullify shopify_customer_id on the duplicate
    await supabase.from("clients")
      .update({ shopify_customer_id: null })
      .eq("id", duplicate.id)
    steps.push(`Removed shopify_customer_id from duplicate client: ${duplicate.email} (${duplicate.id})`)
  }

  // 3. Update the target client with the correct shopify_customer_id
  const { error: updateError } = await supabase.from("clients")
    .update({ shopify_customer_id })
    .eq("id", targetClient.id)

  if (updateError) {
    return NextResponse.json({ error: `Failed to update client: ${updateError.message}`, steps }, { status: 500 })
  }
  steps.push(`Set shopify_customer_id=${shopify_customer_id} on ${email} (${targetClient.id})`)

  return NextResponse.json({ success: true, steps })
}
