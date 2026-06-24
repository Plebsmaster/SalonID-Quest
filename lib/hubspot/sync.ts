const HUBSPOT_FLAG_PROP = "heyflow_vragenlijst_ontwerp_ingevuld"

async function hubspotFetch(path: string, options: RequestInit = {}) {
  const token = process.env.HUBSPOT_ACCESS_TOKEN
  if (!token) throw new Error("Missing HUBSPOT_ACCESS_TOKEN")
  return fetch(`https://api.hubapi.com${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  })
}

async function getContactIdByEmail(email: string): Promise<string | null> {
  const res = await hubspotFetch("/crm/v3/objects/contacts/search", {
    method: "POST",
    body: JSON.stringify({
      filterGroups: [{ filters: [{ propertyName: "email", operator: "EQ", value: email }] }],
      limit: 1,
    }),
  })
  if (!res.ok) {
    console.error("[HubSpot] Contact search failed:", res.status, await res.text())
    return null
  }
  const data = await res.json()
  return data.results?.[0]?.id ?? null
}

async function getCompanyIdFromContact(contactId: string): Promise<string | null> {
  const res = await hubspotFetch(
    `/crm/v4/objects/contacts/${contactId}/associations/companies`
  )
  if (!res.ok) {
    console.error("[HubSpot] Association lookup failed:", res.status, await res.text())
    return null
  }
  const data = await res.json()
  const id = data.results?.[0]?.toObjectId
  return id ? String(id) : null
}

async function updateCompanyFlag(companyId: string, value: "Yes" | "No") {
  const res = await hubspotFetch(`/crm/v3/objects/companies/${companyId}`, {
    method: "PATCH",
    body: JSON.stringify({ properties: { [HUBSPOT_FLAG_PROP]: value } }),
  })
  if (!res.ok) {
    console.error("[HubSpot] Company update failed:", res.status, await res.text())
    return false
  }
  return true
}

export async function syncHubSpotVragenlijst(email: string, value: "Yes" | "No") {
  const token = process.env.HUBSPOT_ACCESS_TOKEN
  if (!token) {
    console.warn("[HubSpot] HUBSPOT_ACCESS_TOKEN not set — skipping sync")
    return
  }

  try {
    const contactId = await getContactIdByEmail(email)
    if (!contactId) {
      console.warn("[HubSpot] No contact found for email:", email)
      return
    }
    console.log("[HubSpot] Found contact:", contactId, "for email:", email)

    const companyId = await getCompanyIdFromContact(contactId)
    if (!companyId) {
      console.warn("[HubSpot] No associated company found for contact:", contactId)
      return
    }
    console.log("[HubSpot] Found company:", companyId)

    const ok = await updateCompanyFlag(companyId, value)
    if (ok) {
      console.log(`[HubSpot] Updated ${HUBSPOT_FLAG_PROP} = ${value} for company ${companyId}`)
    }
  } catch (err) {
    console.error("[HubSpot] Sync error:", err)
  }
}
