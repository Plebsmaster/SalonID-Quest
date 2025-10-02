import { type NextRequest, NextResponse } from "next/server"
import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"

export async function POST(request: NextRequest) {
  console.log("[v0] User Check API: Request received")

  try {
    let email: string
    try {
      const body = await request.json()
      email = body.email

      if (!email || typeof email !== "string") {
        return NextResponse.json({ error: "Valid email is required" }, { status: 400 })
      }

      // Basic email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(email)) {
        return NextResponse.json({ error: "Invalid email format" }, { status: 400 })
      }

      console.log("[v0] User Check API: Valid email received:", email)
    } catch (parseError) {
      console.error("[v0] User Check API: Failed to parse request JSON:", parseError)
      return NextResponse.json({ error: "Invalid request format" }, { status: 400 })
    }

    const requiredEnvVars = {
      SUPABASE_URL: process.env.SUPABASE_URL,
      SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
    }

    const missingVars = Object.entries(requiredEnvVars)
      .filter(([_, value]) => !value)
      .map(([key, _]) => key)

    if (missingVars.length > 0) {
      console.error("[v0] Missing environment variables:", missingVars)
      return NextResponse.json({ error: "Server configuration error" }, { status: 500 })
    }

    let supabase
    try {
      console.log("[v0] Creating Supabase service role client...")
      const cookieStore = await cookies()

      supabase = createServerClient(requiredEnvVars.SUPABASE_URL!, requiredEnvVars.SUPABASE_SERVICE_ROLE_KEY!, {
        cookies: {
          getAll() {
            return cookieStore.getAll()
          },
          setAll(cookiesToSet) {
            try {
              cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options))
            } catch (error) {
              console.warn("[v0] Cookie setting failed (non-critical):", error)
            }
          },
        },
      })

      console.log("[v0] Supabase service role client created successfully")
    } catch (supabaseError) {
      console.error("[v0] Supabase client creation error:", supabaseError)
      return NextResponse.json({ error: "Database connection failed" }, { status: 500 })
    }

    console.log("[v0] Checking if user exists with email:", email.toLowerCase().trim())
    try {
      let { data: client, error: clientError } = await supabase
        .from("clients")
        .select("*")
        .eq("email", email.toLowerCase().trim())
        .maybeSingle()

      console.log("[v0] Client lookup result:", client ? `Found client: ${client.email}` : "No client found")
      
      if (clientError) {
        console.error("[v0] Database error during client lookup:", clientError)
        return NextResponse.json({ error: "Database query failed" }, { status: 500 })
      }

      // Sync Shopify data for existing clients without shopify_customer_id
      if (client && !client.shopify_customer_id) {
        console.log("[v0] Client exists but missing Shopify ID - checking Shopify...")
        
        try {
          const shopifyToken = process.env.SHOPIFY_ACCESS_TOKEN
          const shopDomain = process.env.SHOPIFY_SHOP_DOMAIN
          
          if (shopifyToken && shopDomain) {
            const cleanDomain = shopDomain.replace(/^https?:\/\//, '').replace(/\/$/, '')
            const searchUrl = `https://${cleanDomain}/admin/api/2024-07/customers/search.json?query=email:"${encodeURIComponent(email)}"`
            
            const shopifyResponse = await fetch(searchUrl, {
              method: 'GET',
              headers: {
                'X-Shopify-Access-Token': shopifyToken,
                'Content-Type': 'application/json',
              },
            })
            
            if (shopifyResponse.ok) {
              const data = await shopifyResponse.json()
              
              if (data.customers && data.customers.length > 0) {
                const shopifyCustomer = data.customers[0]
                console.log("[v0] Found Shopify customer for existing client:", shopifyCustomer.id)
                
                // Update existing client with Shopify data and re-fetch
                const { data: updatedClient, error: updateError } = await supabase
                  .from("clients")
                  .update({
                    first_name: shopifyCustomer.first_name || client.first_name,
                    last_name: shopifyCustomer.last_name || client.last_name,
                    phone: shopifyCustomer.phone || client.phone,
                    shopify_customer_id: shopifyCustomer.id.toString(),
                    company: shopifyCustomer.default_address?.company || client.company,
                    address: shopifyCustomer.default_address?.address1 || client.address,
                    city: shopifyCustomer.default_address?.city || client.city,
                    zip: shopifyCustomer.default_address?.zip || client.zip,
                    country: shopifyCustomer.default_address?.country || client.country,
                    province: shopifyCustomer.default_address?.province || client.province,
                    updated_at: new Date().toISOString()
                  })
                  .eq('id', client.id)
                  .select("*")
                  .single()
                
                if (!updateError && updatedClient) {
                  console.log("[v0] Updated existing client with Shopify data")
                  // Use the updated client for subsequent checks
                  client = updatedClient
                } else {
                  console.error("[v0] Failed to update client with Shopify data:", updateError)
                }
              }
            }
          }
        } catch (shopifyError) {
          console.error("[v0] Shopify sync error (non-fatal):", shopifyError)
        }
      }

      // Check if client has a COMPLETED/LOCKED design_responses entry
      // Only require OTP for users with finished designs, not drafts
      let completedDesignResponse = null
      if (client) {
        // More robust query: use .in() for status check and handle multiple rows gracefully
        const { data: designs, error: designError } = await supabase
          .from("design_responses")
          .select("id, status")
          .eq("client_id", client.id)
          .in("status", ["submitted", "approved", "finalized", "locked", "completed", "unlocked"])
          .order("updated_at", { ascending: false })
          .limit(1)
        
        if (designError) {
          console.error("[v0] Database error during design_responses lookup:", designError)
        }
        
        // Get the most recent design if multiple exist
        const design = designs && designs.length > 0 ? designs[0] : null
        
        if (design) {
          console.log("[v0] Found design response with status:", design.status)
        } else {
          console.log("[v0] No completed design response found for client:", client.id)
        }
        completedDesignResponse = design
      }

      // Only require OTP if user has a COMPLETED design (not just any draft)
      if (completedDesignResponse && client) {
        console.log("[v0] User has COMPLETED design - needs OTP verification")
        return NextResponse.json({ 
          exists: true,
          hasDesign: true,
          needsOtp: true,
          user: {
            id: client.id,
            email: client.email,
            firstName: client.first_name || '',
            lastName: client.last_name || '',
            phone: client.phone || '',
            createdAt: client.created_at
          }
        })
      }

      if (!client) {
        console.log("[v0] User not found in database - checking Shopify...")
        
        // Check if user exists in Shopify
        try {
          const shopifyToken = process.env.SHOPIFY_ACCESS_TOKEN
          const shopDomain = process.env.SHOPIFY_SHOP_DOMAIN
          
          if (shopifyToken && shopDomain) {
            const cleanDomain = shopDomain.replace(/^https?:\/\//, '').replace(/\/$/, '')
            const searchUrl = `https://${cleanDomain}/admin/api/2024-07/customers/search.json?query=email:"${encodeURIComponent(email)}"`
            
            const shopifyResponse = await fetch(searchUrl, {
              method: 'GET',
              headers: {
                'X-Shopify-Access-Token': shopifyToken,
                'Content-Type': 'application/json',
              },
            })
            
            if (shopifyResponse.ok) {
              const data = await shopifyResponse.json()
              
              if (data.customers && data.customers.length > 0) {
                const shopifyCustomer = data.customers[0]
                console.log("[v0] Found Shopify customer:", shopifyCustomer.id)
                
                // Create client record with Shopify data (excluding address fields due to schema cache issue)
                const { data: newClient, error: insertError } = await supabase
                  .from("clients")
                  .insert({
                    email: email.toLowerCase().trim(),
                    first_name: shopifyCustomer.first_name || '',
                    last_name: shopifyCustomer.last_name || '',
                    phone: shopifyCustomer.phone || '',
                    shopify_customer_id: shopifyCustomer.id.toString(),
                    company: shopifyCustomer.default_address?.company || '',
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString()
                  })
                  .select()
                  .single()
                
                if (!insertError && newClient) {
                  console.log("[v0] Created client from Shopify data")
                  
                  // Try to update address fields separately (best effort)
                  if (shopifyCustomer.default_address) {
                    const { error: updateError } = await supabase
                      .from('clients')
                      .update({
                        address: shopifyCustomer.default_address?.address1 || '',
                        city: shopifyCustomer.default_address?.city || '',
                        zip: shopifyCustomer.default_address?.zip || '',
                        country: shopifyCustomer.default_address?.country || '',
                        province: shopifyCustomer.default_address?.province || ''
                      })
                      .eq('id', newClient.id)
                    
                    if (updateError) {
                      console.log('[v0] Warning: Failed to update address fields:', updateError)
                    } else {
                      console.log('[v0] Successfully updated address fields')
                    }
                  }
                  
                  const response = { 
                    exists: true,
                    hasDesign: false,
                    needsOtp: false,
                    isShopifyCustomer: true,
                    user: {
                      id: newClient.id,
                      email: newClient.email,
                      firstName: newClient.first_name || '',
                      lastName: newClient.last_name || '',
                      phone: newClient.phone || '',
                      createdAt: newClient.created_at
                    }
                  }
                  console.log("[v0] RETURNING RESPONSE FOR NEW SHOPIFY CLIENT:", JSON.stringify(response))
                  return NextResponse.json(response)
                } else if (insertError) {
                  console.error("[v0] Failed to create client from Shopify data:", insertError)
                }
              }
            }
          }
        } catch (shopifyError) {
          console.error("[v0] Shopify lookup error (non-fatal):", shopifyError)
        }
        
        console.log("[v0] User not found - new user")
        return NextResponse.json({ 
          exists: false,
          user: null 
        })
      }


      console.log("[v0] Existing user found:", client.email, "but no design")
      return NextResponse.json({ 
        exists: true,
        hasDesign: false,
        needsOtp: false,
        user: {
          id: client.id,
          email: client.email,
          firstName: client.first_name || '',
          lastName: client.last_name || '',
          phone: client.phone || '',
          createdAt: client.created_at
        }
      })

    } catch (dbError) {
      console.error("[v0] Database operation error:", dbError)
      return NextResponse.json({ error: "Database operation failed" }, { status: 500 })
    }
  } catch (error) {
    console.error("[v0] Unexpected error in user check:", error)
    return NextResponse.json(
      {
        error: "Internal server error",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}