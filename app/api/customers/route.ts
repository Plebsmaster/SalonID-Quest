import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

// Shopify API Configuration
const SHOPIFY_STORE_URL = "https://nino-6238.myshopify.com"
const SHOPIFY_API_VERSION = "2024-01"

// CustomerFields API Configuration
const CUSTOMERFIELDS_API_URL = "https://app.customerfields.com/api/v2"

interface ShopifyCustomerRequest {
  email: string
  password: string
  firstName: string
  lastName: string
  company?: string
  address1?: string
  zip?: string
  city?: string
  country: string
  kvknummertekst?: string
  tax_id?: string
  tax_exempt: boolean
  acceptsMarketing: boolean
}

interface ShopifyAddress {
  company?: string
  address1?: string
  zip?: string
  city?: string
  country: string
  first_name: string
  last_name: string
  default: boolean
}

interface ShopifyCustomerPayload {
  customer: {
    email: string
    password: string
    first_name: string
    last_name: string
    verified_email: boolean
    send_email_welcome: boolean
    tax_exempt: boolean
    addresses: ShopifyAddress[]
    accepts_marketing: boolean
    tags: string
  }
}

export async function POST(request: NextRequest) {
  try {
    console.log("[v0] Shopify Customer API: Request received")
    
    // Parse request body
    const body: ShopifyCustomerRequest = await request.json()
    console.log("[v0] Creating Shopify customer for:", body.email)

    // Validate required fields
    const requiredFields = ['email', 'password', 'firstName', 'lastName', 'country']
    const missingFields = requiredFields.filter(field => !body[field as keyof ShopifyCustomerRequest])
    
    if (missingFields.length > 0) {
      return NextResponse.json(
        { 
          success: false, 
          error: `Verplichte velden ontbreken: ${missingFields.join(', ')}` 
        },
        { status: 400 }
      )
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(body.email)) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Ongeldig e-mailadres formaat' 
        },
        { status: 400 }
      )
    }

    // Validate password length
    if (body.password.length < 5) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Wachtwoord moet minimaal 5 tekens bevatten' 
        },
        { status: 400 }
      )
    }

    // Validate KVK number if Netherlands
    if (body.country === 'NL' && body.kvknummertekst) {
      if (!/^\d{8}$/.test(body.kvknummertekst)) {
        return NextResponse.json(
          { 
            success: false, 
            error: 'KVK-nummer moet exact 8 cijfers bevatten' 
          },
          { status: 400 }
        )
      }
    }

    // Check environment variables
    const requiredEnvVars = {
      SHOPIFY_ACCESS_TOKEN: process.env.SHOPIFY_ACCESS_TOKEN,
      CUSTOMERFIELDS_API_TOKEN: process.env.CUSTOMERFIELDS_API_TOKEN,
    }

    const missingVars = Object.entries(requiredEnvVars)
      .filter(([_, value]) => !value)
      .map(([key, _]) => key)

    if (missingVars.length > 0) {
      console.error("[v0] Missing environment variables:", missingVars)
      return NextResponse.json(
        { 
          success: false, 
          error: 'Server configuratie fout - ontbrekende API keys' 
        },
        { status: 500 }
      )
    }

    // Create Supabase client for logging
    const supabase = await createClient()

    // Step 1: Create customer in Shopify
    console.log("[v0] Creating customer in Shopify...")
    
    const shopifyPayload: any = {
      customer: {
        email: body.email.toLowerCase().trim(),
        password: body.password,
        password_confirmation: body.password, // Shopify requires password confirmation
        first_name: body.firstName,
        last_name: body.lastName,
        verified_email: false,
        send_email_welcome: true,
        tax_exempt: body.tax_exempt,
        addresses: [{
          company: body.company,
          address1: body.address1,
          zip: body.zip,
          city: body.city,
          country: body.country || 'NL',
          first_name: body.firstName,
          last_name: body.lastName,
          default: true
        }],
        accepts_marketing: body.acceptsMarketing,
        tags: 'registered-via-api,salon-id,questionnaire'
      }
    }

    const shopifyUrl = `${SHOPIFY_STORE_URL}/admin/api/${SHOPIFY_API_VERSION}/customers.json`
    
    const shopifyResponse = await fetch(shopifyUrl, {
      method: 'POST',
      headers: {
        'X-Shopify-Access-Token': requiredEnvVars.SHOPIFY_ACCESS_TOKEN!,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(shopifyPayload)
    })

    const shopifyData = await shopifyResponse.json()

    if (!shopifyResponse.ok) {
      console.error("[v0] Shopify API error:", shopifyData)
      
      // Handle common Shopify errors
      if (shopifyData.errors?.email) {
        if (Array.isArray(shopifyData.errors.email) && shopifyData.errors.email.some((msg: string) => msg.includes('taken'))) {
          return NextResponse.json(
            { 
              success: false, 
              error: 'Dit e-mailadres is al geregistreerd bij Shopify' 
            },
            { status: 409 }
          )
        }
      }

      if (shopifyData.errors?.password) {
        return NextResponse.json(
          { 
            success: false, 
            error: `Wachtwoord fout: ${shopifyData.errors.password.join(', ')}` 
          },
          { status: 400 }
        )
      }

      return NextResponse.json(
        { 
          success: false, 
          error: 'Fout bij het aanmaken van Shopify account',
          details: shopifyData.errors 
        },
        { status: 500 }
      )
    }

    const shopifyCustomerId = shopifyData.customer.id
    console.log("[v0] Shopify customer created with ID:", shopifyCustomerId)

    // Step 2: Update CustomerFields with custom fields
    // Always attempt to update CustomerFields even if some fields are empty
    console.log("[v0] Updating CustomerFields...")
    
    const customFields: Record<string, any> = {}
    
    // Add KVK number for Netherlands
    if (body.country === 'NL' && body.kvknummertekst) {
      customFields.kvknummertekst = body.kvknummertekst
    }
    
    // Add Tax ID for other countries  
    if (body.country !== 'NL' && body.tax_id) {
      customFields.tax_id = body.tax_id
    }
    
    // Always include tax exempt status
    customFields.tax_exempt = body.tax_exempt || false

    // Only make the API call if we have the URL, token and at least one field to update
    if (CUSTOMERFIELDS_API_URL && requiredEnvVars.CUSTOMERFIELDS_API_TOKEN && Object.keys(customFields).length > 0) {
      try {
        const customerFieldsUrl = `${CUSTOMERFIELDS_API_URL}/customers`
        
        const customerFieldsPayload = {
          email: body.email.toLowerCase().trim(),
          shopify_id: shopifyCustomerId.toString(),
          ...customFields
        }
        
        console.log("[v0] CustomerFields payload:", customerFieldsPayload)
        
        const customerFieldsResponse = await fetch(customerFieldsUrl, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${requiredEnvVars.CUSTOMERFIELDS_API_TOKEN}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(customerFieldsPayload)
        })

        if (!customerFieldsResponse.ok) {
          // Log the error but don't try PUT as it's likely a duplicate
          const errorText = await customerFieldsResponse.text().catch(() => 'Unknown error')
          console.error("[v0] CustomerFields API error:", errorText)
          
          // Check if it's a duplicate error
          try {
            const errorObj = JSON.parse(errorText)
            if (errorObj.errors?.shopify_id?.includes('has already been taken') || 
                errorObj.errors?.email?.includes('has already been taken')) {
              console.log("[v0] Customer already exists in CustomerFields, attempting update...")
              
              // Try to update existing customer using PATCH
              const updateUrl = `${CUSTOMERFIELDS_API_URL}/customers/${shopifyCustomerId}`
              const updateResponse = await fetch(updateUrl, {
                method: 'PATCH',
                headers: {
                  'Authorization': `Bearer ${requiredEnvVars.CUSTOMERFIELDS_API_TOKEN}`,
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify(customFields)
              })
              
              if (updateResponse.ok) {
                console.log("[v0] CustomerFields updated successfully via PATCH")
              } else {
                const updateError = await updateResponse.text().catch(() => 'Unknown error')
                console.error("[v0] Failed to update CustomerFields:", updateError)
              }
            }
          } catch (parseError) {
            console.error("[v0] Could not parse CustomerFields error response")
          }
          
          // Note: CustomerFields updates are best-effort only
          console.warn("[v0] CustomerFields sync may not be complete, but customer was created in Shopify")
        } else {
          console.log("[v0] CustomerFields updated successfully via POST")
        }
      } catch (cfError) {
        console.error("[v0] CustomerFields API exception:", cfError)
        // Don't fail the entire operation if CustomerFields update fails
        console.warn("[v0] CustomerFields update failed, but customer was created in Shopify")
      }
    } else {
      if (!CUSTOMERFIELDS_API_URL) {
        console.log("[v0] Skipping CustomerFields update - API URL not configured")
      } else if (!requiredEnvVars.CUSTOMERFIELDS_API_TOKEN) {
        console.log("[v0] Skipping CustomerFields update - no API token provided")
      } else {
        console.log("[v0] Skipping CustomerFields update - no fields to update")
      }
    }

    // Step 3: Log the registration (skip for now as table doesn't exist)
    // TODO: Create shopify_registrations table if needed for audit trail

    // Return success response
    return NextResponse.json({
      success: true,
      message: 'Account succesvol aangemaakt',
      customerId: shopifyCustomerId,
      customer: {
        id: shopifyCustomerId,
        email: shopifyData.customer.email,
        first_name: shopifyData.customer.first_name,
        last_name: shopifyData.customer.last_name
      }
    })

  } catch (error) {
    console.error("[v0] Unexpected error in Shopify customer creation:", error)
    
    return NextResponse.json(
      { 
        success: false, 
        error: 'Er is een onverwachte fout opgetreden',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}

// GET endpoint to check if customer exists
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const email = searchParams.get('email')

    if (!email) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'E-mailadres is verplicht' 
        },
        { status: 400 }
      )
    }

    // Check environment variables
    const shopifyToken = process.env.SHOPIFY_ACCESS_TOKEN
    if (!shopifyToken) {
      console.error("[v0] Missing SHOPIFY_ACCESS_TOKEN")
      return NextResponse.json(
        { 
          success: false, 
          error: 'Server configuratie fout' 
        },
        { status: 500 }
      )
    }

    // Search for customer in Shopify
    const shopifyUrl = `${SHOPIFY_STORE_URL}/admin/api/${SHOPIFY_API_VERSION}/customers/search.json?query=email:${encodeURIComponent(email)}`
    
    const shopifyResponse = await fetch(shopifyUrl, {
      method: 'GET',
      headers: {
        'X-Shopify-Access-Token': shopifyToken,
        'Content-Type': 'application/json',
      }
    })

    if (!shopifyResponse.ok) {
      const errorData = await shopifyResponse.json()
      console.error("[v0] Shopify search error:", errorData)
      return NextResponse.json(
        { 
          success: false, 
          error: 'Fout bij het zoeken naar klant' 
        },
        { status: 500 }
      )
    }

    const shopifyData = await shopifyResponse.json()
    const customerExists = shopifyData.customers && shopifyData.customers.length > 0

    return NextResponse.json({
      success: true,
      exists: customerExists,
      customer: customerExists ? {
        id: shopifyData.customers[0].id,
        email: shopifyData.customers[0].email,
        first_name: shopifyData.customers[0].first_name,
        last_name: shopifyData.customers[0].last_name
      } : null
    })

  } catch (error) {
    console.error("[v0] Error checking customer existence:", error)
    
    return NextResponse.json(
      { 
        success: false, 
        error: 'Er is een fout opgetreden',
        message: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}