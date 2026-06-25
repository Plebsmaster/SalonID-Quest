import { NextRequest, NextResponse } from "next/server"
import { createServerClient } from "@supabase/ssr"
import { createServiceRoleClient } from "@/lib/supabase/server"
import { syncHubSpotVragenlijst } from "@/lib/hubspot/sync"

export async function POST(request: NextRequest) {
  const supabaseAuth = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { cookies: { getAll: () => request.cookies.getAll(), setAll: () => {} } }
  )
  const { data: { user }, error: authError } = await supabaseAuth.auth.getUser()
  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const supabase = createServiceRoleClient()
  const { data: adminUser } = await supabase
    .from("admin_users")
    .select("id")
    .eq("email", user.email)
    .eq("is_active", true)
    .single()
  if (!adminUser) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  // Haal alle clients op met minstens één design_response
  const { data: clients, error } = await supabase
    .from("clients")
    .select("id, email")
    .not("email", "is", null)

  if (error || !clients) {
    return NextResponse.json({ error: "Failed to fetch clients" }, { status: 500 })
  }

  // Filter: alleen clients met een design_response
  const { data: responses } = await supabase
    .from("design_responses")
    .select("client_id")

  const clientsWithResponses = new Set((responses || []).map((r: any) => r.client_id))
  const toSync = clients.filter((c: any) => clientsWithResponses.has(c.id))

  console.log(`[HubSpot Bulk Sync] Syncing ${toSync.length} clients to HubSpot`)

  let success = 0
  let skipped = 0
  let failed = 0

  for (const client of toSync) {
    try {
      await syncHubSpotVragenlijst(client.email, "Yes")
      success++
    } catch {
      failed++
    }
    // Kleine vertraging om HubSpot rate limit te respecteren (100 req / 10s)
    await new Promise(r => setTimeout(r, 120))
  }

  console.log(`[HubSpot Bulk Sync] Done — success: ${success}, skipped: ${skipped}, failed: ${failed}`)

  return NextResponse.json({
    success: true,
    total: toSync.length,
    synced: success,
    failed,
  })
}
