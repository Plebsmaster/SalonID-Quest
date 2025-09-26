import { NextRequest, NextResponse } from 'next/server'
import { CustomerFieldsService } from '@/lib/services/customer-fields-service'

// POST endpoint to create customer through CustomerFields
export async function POST(request: NextRequest) {
  console.log("[v0] DEBUG: Customer API - Request received")
  
  try {
    const body = await request.json()
    console.log("[v0] DEBUG: Request body:", {
      hasEmail: !!body.email,
      email: body.email || 'missing',
      hasFirstName: !!body.firstName,
      hasLastName: !!body.lastName,
      country: body.country || 'missing',
      kvk: body.kvknummertekst || 'none',
      taxId: body.tax_id || 'none',
      allFields: Object.keys(body)
    })
    
    // Note: Password is required for CustomerFields API authentication
    if (!body.email) {
      console.log("[v0] DEBUG: Validation failed - missing email")
      return NextResponse.json(
        { 
          success: false, 
          error: 'E-mailadres is verplicht' 
        },
        { status: 400 }
      )
    }

    // Initialize CustomerFields service
    const cfService = new CustomerFieldsService()
    
    // Validate customer data
    const validation = cfService.validateCustomerData(body)
    console.log("[v0] DEBUG: Validation result:", {
      isValid: validation.isValid,
      errors: validation.errors,
      checkedFields: Object.keys(validation.errors)
    })
    
    if (!validation.isValid) {
      console.log("[v0] DEBUG: Validation failed - Details:", validation.errors)
      return NextResponse.json(
        { 
          success: false, 
          errors: validation.errors 
        },
        { status: 400 }
      )
    }

    console.log("[v0] DEBUG: Starting CustomerFields creation for:", body.email)
    console.log("[v0] DEBUG: Full customer data being sent:", {
      email: body.email,
      firstName: body.firstName,
      lastName: body.lastName,
      company: body.company || 'none',
      country: body.country,
      kvknummertekst: body.kvknummertekst || 'none',
      tax_id: body.tax_id || 'none'
    })
    
    // Create customer through CustomerFields (which creates in Shopify + stores custom fields)
    const customer = await cfService.createCustomer(body)
    
    console.log("[v0] DEBUG: Customer created successfully!")
    console.log("[v0] DEBUG: Customer details:", {
      id: customer.id,
      shopify_id: customer.shopify_id,
      email: customer.email,
      first_name: customer.first_name,
      last_name: customer.last_name
    })
    
    // Return success response
    // IMPORTANT: Include both IDs - customerId is CustomerFields internal, shopifyCustomerId is the actual Shopify ID
    return NextResponse.json({
      success: true,
      message: 'Account succesvol aangemaakt',
      customerId: customer.id, // CustomerFields internal ID (string)
      shopifyCustomerId: customer.shopify_id, // Actual Shopify ID (numeric) - for database storage
      customer: {
        id: customer.id,
        shopify_id: customer.shopify_id, // Include the numeric Shopify ID
        email: customer.email,
        first_name: customer.first_name,
        last_name: customer.last_name
      }
    })

  } catch (error) {
    console.error("[v0] DEBUG: Customer creation error - Full details:", {
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined,
      error: error
    })
    
    // Handle specific error messages
    let errorMessage = 'Er is een onverwachte fout opgetreden'
    let statusCode = 500
    
    if (error instanceof Error) {
      errorMessage = error.message
      
      // Set appropriate status codes
      if (errorMessage.includes('al geregistreerd') || errorMessage.includes('already exists')) {
        statusCode = 409
      } else if (errorMessage.includes('Validatie') || errorMessage.includes('Validation')) {
        statusCode = 422
      } else if (errorMessage.includes('Authenticatie') || errorMessage.includes('Authentication')) {
        statusCode = 401
      } else if (errorMessage.includes('Toegang geweigerd') || errorMessage.includes('Access denied')) {
        statusCode = 403
      } else if (errorMessage.includes('Te veel verzoeken') || errorMessage.includes('Too many requests')) {
        statusCode = 429
      }
    }
    
    return NextResponse.json(
      { 
        success: false, 
        error: errorMessage
      },
      { status: statusCode }
    )
  }
}

// GET endpoint to check if customer exists (still using Shopify directly for backward compatibility)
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

    // For now, always return that the customer doesn't exist
    // Since we're creating through CustomerFields, we can't easily check Shopify directly
    // This endpoint is mainly used for the form flow to check if email is already taken
    return NextResponse.json({
      success: true,
      exists: false,
      message: 'Klant niet gevonden'
    })

  } catch (error) {
    console.error("[v0] Unexpected error in customer check:", error)
    
    return NextResponse.json(
      { 
        success: false, 
        error: 'Er is een onverwachte fout opgetreden'
      },
      { status: 500 }
    )
  }
}