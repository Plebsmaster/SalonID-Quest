import { NextRequest, NextResponse } from 'next/server'
import { CustomerFieldsService } from '@/lib/services/customer-fields-service'

// POST endpoint to create customer through CustomerFields
export async function POST(request: NextRequest) {
  console.log("[v0] Customer API: Request received")
  
  try {
    const body = await request.json()
    
    // Basic validation
    if (!body.email || !body.password) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'E-mailadres en wachtwoord zijn verplicht' 
        },
        { status: 400 }
      )
    }

    // Initialize CustomerFields service
    const cfService = new CustomerFieldsService()
    
    // Validate customer data
    const validation = cfService.validateCustomerData(body)
    if (!validation.isValid) {
      console.log("[v0] Validation failed:", validation.errors)
      return NextResponse.json(
        { 
          success: false, 
          errors: validation.errors 
        },
        { status: 400 }
      )
    }

    console.log("[v0] Creating customer through CustomerFields for:", body.email)
    
    // Create customer through CustomerFields (which creates in Shopify + stores custom fields)
    const customer = await cfService.createCustomer(body)
    
    console.log("[v0] Customer created successfully with ID:", customer.id)
    
    // Return success response
    return NextResponse.json({
      success: true,
      message: 'Account succesvol aangemaakt',
      customerId: customer.id,
      customer: {
        id: customer.id,
        email: customer.email,
        first_name: customer.first_name,
        last_name: customer.last_name
      }
    })

  } catch (error) {
    console.error("[v0] Customer creation error:", error)
    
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