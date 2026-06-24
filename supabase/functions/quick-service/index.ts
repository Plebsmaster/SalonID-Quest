import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const supabase = createClient(supabaseUrl, serviceRoleKey);

const HUBSPOT_ACCESS_TOKEN = Deno.env.get("HUBSPOT_ACCESS_TOKEN");
const HUBSPOT_FLAG_PROP = "heyflow_vragenlijst_ontwerp_ingevuld";

Deno.serve(async (req) => {
  if (req.method !== "POST") {
    return json({ error: "Only POST allowed" }, 405);
  }
  if (!HUBSPOT_ACCESS_TOKEN) {
    return json({ error: "Missing HUBSPOT_ACCESS_TOKEN" }, 500);
  }

  try {
    const body = await req.json();
    const { clientId, shopifyCustomerId, email, action } = body || {};

    if (!clientId && !shopifyCustomerId && !email) {
      return json({ error: "Provide at least clientId OR shopifyCustomerId OR email" }, 400);
    }

    // 1) Client ophalen uit Supabase
    let clientQuery = supabase
      .from("clients")
      .select("id, email, shopify_customer_id")
      .limit(1);

    if (clientId) clientQuery = clientQuery.eq("id", clientId);
    else if (shopifyCustomerId) clientQuery = clientQuery.eq("shopify_customer_id", shopifyCustomerId);
    else if (email) clientQuery = clientQuery.eq("email", email);

    const { data: clients, error: clientError } = await clientQuery;
    if (clientError || !clients?.[0]) {
      return json({ error: "Client not found", details: clientError?.message }, 404);
    }
    const client = clients[0];

    // 2) flagValue bepalen
    let flagValue: boolean;
    if (action === "clear") {
      flagValue = false;
    } else {
      const { count, error: countError } = await supabase
        .from("design_responses")
        .select("id", { count: "exact", head: true })
        .eq("client_id", client.id);
      if (countError) {
        return json({ error: "Error checking design responses", details: countError.message }, 500);
      }
      flagValue = (count ?? 0) > 0;
    }

    // HubSpot verwacht "Yes"/"No" strings voor checkbox-type properties
    const hubspotValue = flagValue ? "Yes" : "No";

    // 3) HubSpot Company zoeken
    //    Stap A: zoek op ShopifyID
    //    Stap B: zoek Contact op email → haal geassocieerd Company op
    let companyId: string | undefined;

    if (client.shopify_customer_id) {
      const res = await hubspotCompanySearchByProperty("shopifyid", String(client.shopify_customer_id));
      if (res.companyId) companyId = res.companyId;
    }

    if (!companyId && client.email) {
      // Zoek HubSpot Contact op email
      const contactRes = await hubspotContactByEmail(client.email);
      if (contactRes.contactId) {
        // Haal geassocieerd Company op via Associations API
        const assocRes = await hubspotCompanyFromContact(contactRes.contactId);
        if (assocRes.companyId) companyId = assocRes.companyId;
      }
    }

    if (!companyId) {
      return json({ error: "No HubSpot company found for client", email: client.email }, 404);
    }

    // 4) HubSpot Company property bijwerken
    const updateRes = await fetch(
      `https://api.hubapi.com/crm/v3/objects/companies/${companyId}`,
      {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${HUBSPOT_ACCESS_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ properties: { [HUBSPOT_FLAG_PROP]: hubspotValue } }),
      }
    );

    if (!updateRes.ok) {
      const errorText = await updateRes.text();
      console.error("HubSpot company update error:", errorText);
      return json({ error: "Error updating HubSpot company", details: errorText }, 502);
    }

    return json({ success: true, flagValue, hubspotValue, companyId });
  } catch (err) {
    console.error("Unexpected error:", err);
    return json({ error: "Unexpected error", details: String(err) }, 500);
  }
});

// --- helpers ---

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

async function hubspotCompanySearchByProperty(
  propertyName: string,
  value: string
): Promise<{ companyId?: string }> {
  const res = await fetch("https://api.hubapi.com/crm/v3/objects/companies/search", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${HUBSPOT_ACCESS_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      filterGroups: [{ filters: [{ propertyName, operator: "EQ", value }] }],
      limit: 1,
    }),
  });
  if (!res.ok) return {};
  const data = await res.json();
  const id = data.results?.[0]?.id;
  return id ? { companyId: id } : {};
}

async function hubspotContactByEmail(email: string): Promise<{ contactId?: string }> {
  const res = await fetch("https://api.hubapi.com/crm/v3/objects/contacts/search", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${HUBSPOT_ACCESS_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      filterGroups: [{ filters: [{ propertyName: "email", operator: "EQ", value: email }] }],
      limit: 1,
    }),
  });
  if (!res.ok) return {};
  const data = await res.json();
  const id = data.results?.[0]?.id;
  return id ? { contactId: id } : {};
}

async function hubspotCompanyFromContact(contactId: string): Promise<{ companyId?: string }> {
  const res = await fetch(
    `https://api.hubapi.com/crm/v4/objects/contacts/${contactId}/associations/companies`,
    {
      headers: { Authorization: `Bearer ${HUBSPOT_ACCESS_TOKEN}` },
    }
  );
  if (!res.ok) return {};
  const data = await res.json();
  const id = data.results?.[0]?.toObjectId;
  return id ? { companyId: String(id) } : {};
}
