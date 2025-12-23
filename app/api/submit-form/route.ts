import { type NextRequest, NextResponse } from "next/server"
import { createClient, createServiceRoleClient } from "@/lib/supabase/server"
import { createDesignData, createSubmissionData } from "@/lib/database/field-mappings"
import { CustomerFieldsService } from "@/lib/services/customer-fields-service"

const CURRENT_SCHEMA_VERSION = 1

export async function POST(request: NextRequest) {
  try {
    console.log("[v0] Submit form API called")
    const formData = await request.json()

    // Log form data but sanitize sensitive information
    const sanitizedFormData = { ...formData }
    if (sanitizedFormData.shopifyRegistration?.password) {
      sanitizedFormData.shopifyRegistration = { 
        ...sanitizedFormData.shopifyRegistration, 
        password: '[REDACTED]' 
      }
    }
    console.log("[v0] Received form data:", JSON.stringify(sanitizedFormData, null, 2))

    // Create Supabase service role client for RPC execution
    const supabase = createServiceRoleClient()
    console.log("[v0] Supabase service role client created successfully")

    // Use centralized mapping system for all form data
    const normalizedData = createDesignData(formData)
    const fullSubmissionData = createSubmissionData(formData)

    const { data: transactionResult, error: transactionError } = await supabase.rpc("handle_form_submission", {
      p_email: fullSubmissionData.email,
      p_first_name: fullSubmissionData.first_name,
      p_last_name: fullSubmissionData.last_name,
      p_phone: fullSubmissionData.phone,
      p_design_data: normalizedData,
      p_schema_version: CURRENT_SCHEMA_VERSION,
    })

    if (transactionError) {
      console.error("[v0] Transaction error:", transactionError)

      if (transactionError.message?.includes("locked")) {
        return NextResponse.json(
          {
            success: false,
            message: "Your design is locked. Contact support.",
            locked: true,
          },
          { status: 423 },
        )
      }

      throw new Error(`Database error: ${transactionError.message}`)
    }

    console.log("[v0] Successfully processed form submission")
    console.log("[v0] Transaction result:", JSON.stringify(transactionResult))
    
    // Fallback: If RPC didn't return client_id, look up the client by email
    let clientId = transactionResult?.client_id
    if (!clientId && fullSubmissionData.email) {
      console.log("[v0] No client_id in RPC result, looking up client by email...")
      const { data: clientLookup, error: lookupError } = await supabase
        .from('clients')
        .select('id')
        .eq('email', fullSubmissionData.email)
        .single()
      
      if (lookupError) {
        console.error("[v0] Error looking up client by email:", lookupError)
      } else if (clientLookup) {
        clientId = clientLookup.id
        console.log("[v0] Found client by email lookup:", clientId)
      }
    }

    // Sync with HubSpot - update heyflow_vragenlijst_ontwerp_ingevuld to true
    if (clientId) {
      try {
        const edgeFunctionUrl = process.env.SUPABASE_EDGE_FUNCTION_URL
        const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
        
        if (edgeFunctionUrl && serviceRoleKey) {
          console.log("[Submit Form] Syncing with HubSpot for client:", clientId)
          
          const hubspotResponse = await fetch(edgeFunctionUrl, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${serviceRoleKey}`,
            },
            body: JSON.stringify({
              clientId: clientId,
              email: formData.email,
            }),
          })
          
          if (hubspotResponse.ok) {
            const hubspotResult = await hubspotResponse.json()
            console.log("[Submit Form] HubSpot sync successful:", hubspotResult)
          } else {
            const errorText = await hubspotResponse.text()
            console.error("[Submit Form] HubSpot sync failed:", hubspotResponse.status, errorText)
          }
        } else {
          console.warn("[Submit Form] HubSpot sync skipped - missing environment variables")
        }
      } catch (hubspotError) {
        console.error("[Submit Form] HubSpot sync error:", hubspotError)
        // Don't fail the submission if HubSpot sync fails
      }
    }

    // Handle Shopify customer registration if shopifyRegistration data is present and not already completed
    let shopifyCustomerId = null
    if (formData.shopifyRegistration && clientId && !formData.shopifyRegistrationComplete) {
      console.log("[v0] Processing Shopify customer registration for client:", clientId)
      
      try {
        const customerFieldsService = new CustomerFieldsService()
        
        // Create customer through CustomerFields (which creates in Shopify)
        const shopifyCustomer = await customerFieldsService.createCustomer(formData.shopifyRegistration)
        // Use the actual Shopify ID, not the CustomerFields ID
        shopifyCustomerId = shopifyCustomer.shopify_id?.toString() || null
        
        console.log("[v0] Shopify customer created successfully - CustomerFields ID:", shopifyCustomer.id, "Shopify ID:", shopifyCustomerId)
        
        // Extract address data from Shopify customer response
        const addressData = {
          company: shopifyCustomer.default_address?.company || '',
          address: shopifyCustomer.default_address?.address1 || '',
          city: shopifyCustomer.default_address?.city || '',
          zip: shopifyCustomer.default_address?.zip || '',
          country: shopifyCustomer.default_address?.country || '',
          province: shopifyCustomer.default_address?.province || ''
        }
        
        console.log("[v0] Extracted address data from Shopify:", addressData)
        
        // Update the clients table with the shopify_customer_id AND address data
        const serviceRoleSupabase = createServiceRoleClient()
        const { error: updateError } = await serviceRoleSupabase
          .from('clients')
          .update({ 
            shopify_customer_id: shopifyCustomerId,
            company: addressData.company,
            address: addressData.address,
            city: addressData.city,
            zip: addressData.zip,
            country: addressData.country,
            province: addressData.province,
            updated_at: new Date().toISOString()
          })
          .eq('id', clientId)
        
        if (updateError) {
          console.error("[v0] Error updating client with shopify_customer_id and address data:", updateError)
        } else {
          console.log("[v0] Successfully updated client with shopify_customer_id and address data:", shopifyCustomerId)
        }
        
      } catch (error) {
        console.error("[v0] Error creating Shopify customer:", error)
        // Don't fail the entire submission if Shopify customer creation fails
        // The form data is already saved, this is just an additional step
      }
    } else if (formData.shopifyRegistrationComplete && formData.shopifyCustomerId && clientId) {
      // Customer was already created in registration step, just update the clients table with existing ID
      console.log("[v0] Customer already exists, checking Shopify customer ID format:", formData.shopifyCustomerId)
      
      // Check if the ID is numeric (actual Shopify ID) or a string ID (CustomerFields internal ID)
      const idValue = formData.shopifyCustomerId
      const numericId = Number(idValue)
      
      // Only store if it's a valid numeric Shopify ID
      if (!isNaN(numericId) && numericId > 0) {
        shopifyCustomerId = numericId.toString()
        console.log("[v0] Using numeric Shopify ID:", shopifyCustomerId)
        
        try {
          // Fetch the Shopify customer data to extract address information
          const customerFieldsService = new CustomerFieldsService()
          let addressData = {
            company: '',
            address: '',
            city: '',
            zip: '',
            country: '',
            province: ''
          }
          
          try {
            // We need to fetch customer data from Shopify using the numeric ID
            const shopifyToken = process.env.SHOPIFY_ACCESS_TOKEN
            const shopDomain = process.env.SHOPIFY_SHOP_DOMAIN
            
            if (shopifyToken && shopDomain) {
              const cleanDomain = shopDomain.replace(/^https?:\/\//, '').replace(/\/$/, '')
              const customerUrl = `https://${cleanDomain}/admin/api/2024-07/customers/${shopifyCustomerId}.json`
              
              const shopifyResponse = await fetch(customerUrl, {
                method: 'GET',
                headers: {
                  'X-Shopify-Access-Token': shopifyToken,
                  'Content-Type': 'application/json',
                },
              })
              
              if (shopifyResponse.ok) {
                const data = await shopifyResponse.json()
                const customer = data.customer
                
                if (customer?.default_address) {
                  addressData = {
                    company: customer.default_address.company || '',
                    address: customer.default_address.address1 || '',
                    city: customer.default_address.city || '',
                    zip: customer.default_address.zip || '',
                    country: customer.default_address.country || '',
                    province: customer.default_address.province || ''
                  }
                  console.log("[v0] Extracted address data from existing Shopify customer:", addressData)
                }
              }
            }
          } catch (fetchError) {
            console.warn("[v0] Could not fetch Shopify customer address data:", fetchError)
            // Continue without address data - non-fatal
          }
          
          const serviceRoleSupabase = createServiceRoleClient()
          const { error: updateError } = await serviceRoleSupabase
            .from('clients')
            .update({ 
              shopify_customer_id: shopifyCustomerId,
              company: addressData.company,
              address: addressData.address,
              city: addressData.city,
              zip: addressData.zip,
              country: addressData.country,
              province: addressData.province,
              updated_at: new Date().toISOString()
            })
            .eq('id', clientId)
          
          if (updateError) {
            console.error("[v0] Error updating client with existing shopify_customer_id and address data:", updateError)
          } else {
            console.log("[v0] Successfully updated client with existing shopify_customer_id and address data:", shopifyCustomerId)
          }
        } catch (error) {
          console.error("[v0] Error updating client with existing Shopify customer ID:", error)
        }
      } else {
        console.warn("[v0] Received non-numeric CustomerFields ID:", idValue, "- skipping shopify_customer_id update")
        console.warn("[v0] The frontend should be sending the numeric shopify_id, not the CustomerFields string ID")
      }
    }

    // Create response
    const response = NextResponse.json({
      success: true,
      message: "Form submitted successfully",
      data: {
        ...transactionResult,
        client_id: clientId,
        shopify_customer_id: shopifyCustomerId
      },
    })

    // Set session cookie if we have a client_id
    if (clientId) {
      const isProduction = process.env.NODE_ENV === "production"
      const host = request.headers.get("host") || ""
      
      // Logic to determine the correct cookie domain
      let cookieDomain: string | undefined
      if (isProduction) {
        cookieDomain = host.replace(/^www\./, "")
      } else if (host !== "localhost") {
        cookieDomain = host
      }

      console.log(`[v0] Setting session cookies for client: ${clientId}`)
      response.cookies.set({
        name: "sid_client",
        value: clientId,
        path: "/",
        httpOnly: true,
        secure: process.env.NODE_ENV === "production", // Only secure in production
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60, // 7 days
        domain: cookieDomain,
      })
      
      // Set verification flag for first-time questionnaire completion
      // This allows direct dashboard access after slide 56
      response.cookies.set({
        name: "sid_verified",
        value: "true",
        path: "/",
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60, // 7 days
        domain: cookieDomain,
      })
      console.log("[v0] Session cookies set successfully")
    } else {
      console.log("[v0] No client_id found, skipping cookie")
    }

    return response
  } catch (error) {
    console.error("[v0] Error submitting form:", error)
    return NextResponse.json(
      {
        success: false,
        message: "Failed to submit form. Please try again.",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const email = searchParams.get("email")

    if (!email) {
      return NextResponse.json({ success: false, message: "Email parameter is required" }, { status: 400 })
    }

    const supabase = createServiceRoleClient()

    const { data: clientData, error: clientError } = await supabase
      .from("clients")
      .select("*")
      .eq("email", email)
      .single()

    if (clientError && clientError.code !== "PGRST116") {
      console.error("[v0] Error fetching client data:", clientError)
      throw new Error(`Database error: ${clientError.message}`)
    }

    // Fetch design response (our single source of truth)
    let designResponse = null
    let latestSubmission = null
    
    if (clientData?.id) {
      const { data: designResponseData, error: designError } = await supabase
        .from("design_responses")
        .select("*")
        .eq("client_id", clientData.id)
        .single()

      if (designError && designError.code !== "PGRST116") {
        console.error("[v0] Error fetching design response:", designError)
      }

      designResponse = designResponseData
      
      // Convert design response JSONB data to the format the dashboard expects
      if (designResponse?.data) {
        latestSubmission = {
          id: designResponse.id,
          created_at: designResponse.created_at,
          updated_at: designResponse.updated_at,
          email: clientData.email,
          first_name: clientData.first_name || designResponse.data.first_name,
          last_name: clientData.last_name || designResponse.data.last_name,
          phone: clientData.phone || designResponse.data.phone,
          style: designResponse.data.style || designResponse.data.Template,
          text_color: designResponse.data.text_color,
          color_palette: designResponse.data.color_palette,
          color_mode: designResponse.data.color_mode,
          ingredients: designResponse.data.ingredients || [],
          product_colors: designResponse.data.product_colors || {},
          is_locked: designResponse.status === 'locked'
        }
      }
    }

    const isLocked = clientData?.is_locked || designResponse?.status === 'locked' || false
    const hasDesignResponse = !!designResponse

    console.log("[v0] GET /api/submit-form debug for email:", email, {
      hasClient: !!clientData,
      hasDesignResponse: hasDesignResponse,
      latestSubmissionData: latestSubmission ? {
        id: latestSubmission.id,
        style: latestSubmission.style,
        created_at: latestSubmission.created_at
      } : null,
      isLocked
    })

    return NextResponse.json({
      success: true,
      data: {
        client: clientData,
        currentDesign: latestSubmission || null,
        isLocked: isLocked,
        lastUpdated: latestSubmission?.updated_at || latestSubmission?.created_at || null,
        hasFormSubmission: !!latestSubmission,  // Keep for backward compatibility
        hasDesignResponse: hasDesignResponse,
        formSubmissions: latestSubmission ? [latestSubmission] : [], // Return single design as array for compatibility
      },
    })
  } catch (error) {
    console.error("[v0] Error fetching client data:", error)
    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch client data",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
