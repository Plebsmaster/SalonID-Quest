import { type NextRequest, NextResponse } from "next/server"
import { createClient, createServiceRoleClient } from "@/lib/supabase/server"
import { createDesignData, createSubmissionData } from "@/lib/database/field-mappings"

const CURRENT_SCHEMA_VERSION = 1

export async function POST(request: NextRequest) {
  try {
    console.log("[v0] Submit form API called")
    const formData = await request.json()

    console.log("[v0] Received form data:", JSON.stringify(formData, null, 2))

    // Create Supabase client
    const supabase = await createClient()
    console.log("[v0] Supabase client created successfully")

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
    console.log("[v0] Transaction result:", transactionResult)

    // For Shopify customers, set the sid_client cookie if we have a client ID
    if (transactionResult?.client_id && formData.isShopifyCustomer) {
      console.log("[v0] Setting sid_client cookie for Shopify customer:", transactionResult.client_id)
      
      const response = NextResponse.json({
        success: true,
        message: "Form submitted successfully",
        data: transactionResult,
        clientId: transactionResult.client_id, // Include client ID in response
      })

      // Set the sid_client cookie for Shopify customers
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
        value: transactionResult.client_id,
        path: "/",
        httpOnly: true,
        secure: true,
        sameSite: "lax" as const,
        maxAge: 7 * 24 * 60 * 60, // 7 days
        domain: cookieDomain,
      })

      return response
    }

    return NextResponse.json({
      success: true,
      message: "Form submitted successfully",
      data: transactionResult,
    })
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
