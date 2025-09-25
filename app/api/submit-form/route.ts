import { type NextRequest, NextResponse } from "next/server"
import { createClient, createServiceRoleClient } from "@/lib/supabase/server"
import { createDesignData, createSubmissionData } from "@/lib/database/field-mappings"
import { CustomerFieldsService } from "@/lib/services/customer-fields-service"

const CURRENT_SCHEMA_VERSION = 1

export async function POST(request: NextRequest) {
  try {
    console.log("[v0] Submit form API called")
    const formData = await request.json()

    console.log("[v0] Received form data:", JSON.stringify(formData, null, 2))

    // Create Supabase client
    const supabase = await createClient()
    console.log("[v0] Supabase client created successfully")

    // Check if client already exists (returning user vs first-time completer)
    const serviceRoleSupabase = createServiceRoleClient()
    const { data: existingClient } = await serviceRoleSupabase
      .from('clients')
      .select('id')
      .eq('email', formData.email?.toLowerCase()?.trim())
      .maybeSingle()
    
    const isNewClient = !existingClient
    console.log("[v0] Is new client:", isNewClient)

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

    // Only mark NEW clients as verified (first-time questionnaire completers)
    // Returning users must use OTP to verify their identity
    if (transactionResult?.client_id && isNewClient) {
      const { error: verifyError } = await serviceRoleSupabase
        .from('clients')
        .update({ 
          email_verified: true,  // Mark as verified for completing questionnaire
          updated_at: new Date().toISOString()
        })
        .eq('id', transactionResult.client_id)
      
      if (verifyError) {
        console.error("[v0] Error marking new client as verified:", verifyError)
      } else {
        console.log("[v0] New client marked as verified for completing questionnaire")
      }
    } else if (transactionResult?.client_id && !isNewClient) {
      console.log("[v0] Existing client - NOT setting email_verified, must use OTP")
    }

    // Handle Shopify customer registration if shopifyRegistration data is present
    let shopifyCustomerId = null
    if (formData.shopifyRegistration && transactionResult?.client_id) {
      console.log("[v0] Processing Shopify customer registration for client:", transactionResult.client_id)
      
      try {
        const customerFieldsService = new CustomerFieldsService()
        
        // Create customer through CustomerFields (which creates in Shopify)
        const shopifyCustomer = await customerFieldsService.createCustomer(formData.shopifyRegistration)
        shopifyCustomerId = shopifyCustomer.id
        
        console.log("[v0] Shopify customer created successfully:", shopifyCustomerId)
        
        // Update the clients table with the shopify_customer_id (already marked as verified above)
        const serviceRoleSupabase = createServiceRoleClient()
        const { error: updateError } = await serviceRoleSupabase
          .from('clients')
          .update({ 
            shopify_customer_id: shopifyCustomerId,
            updated_at: new Date().toISOString()
          })
          .eq('id', transactionResult.client_id)
        
        if (updateError) {
          console.error("[v0] Error updating client with shopify_customer_id:", updateError)
        } else {
          console.log("[v0] Successfully updated client with shopify_customer_id:", shopifyCustomerId)
        }
        
      } catch (error) {
        console.error("[v0] Error creating Shopify customer:", error)
        // Don't fail the entire submission if Shopify customer creation fails
        // The form data is already saved, this is just an additional step
      }
    }

    // Create response
    const response = NextResponse.json({
      success: true,
      message: "Form submitted successfully",
      data: {
        ...transactionResult,
        shopify_customer_id: shopifyCustomerId
      },
    })

    // Only set session cookie for NEW clients (first-time questionnaire completers)
    // Returning users must use OTP to verify their identity and get a session
    if (transactionResult?.client_id && isNewClient) {
      const isProduction = process.env.NODE_ENV === "production"
      const host = request.headers.get("host") || ""
      
      // Logic to determine the correct cookie domain
      let cookieDomain: string | undefined
      if (isProduction) {
        cookieDomain = host.replace(/^www\./, "")
      } else if (host !== "localhost") {
        cookieDomain = host
      }

      console.log(`[v0] Setting session cookie for NEW client: ${transactionResult.client_id}`)
      response.cookies.set({
        name: "sid_client",
        value: transactionResult.client_id,
        path: "/",
        httpOnly: true,
        secure: process.env.NODE_ENV === "production", // Only secure in production
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60, // 7 days
        domain: cookieDomain,
      })
      console.log("[v0] Session cookie set successfully for new client")
    } else if (transactionResult?.client_id && !isNewClient) {
      console.log("[v0] Existing client - NOT setting session cookie, must use OTP to login")
    } else {
      console.log("[v0] No client_id in transaction result, skipping cookie")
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
