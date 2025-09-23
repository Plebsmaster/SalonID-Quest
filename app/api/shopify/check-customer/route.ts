import { NextRequest, NextResponse } from 'next/server'

interface ShopifyCustomer {
  id: number
  email: string
  first_name: string
  last_name: string
  verified_email: boolean
  created_at: string
  updated_at: string
  tags: string
}

interface ShopifyResponse {
  customers: ShopifyCustomer[]
}

export async function POST(request: NextRequest) {
  console.log('[Shopify Check] Request received')

  try {
    // Parse request body
    const body = await request.json()
    const { email } = body

    if (!email || typeof email !== 'string') {
      return NextResponse.json(
        { error: 'Valid email is required' },
        { status: 400 }
      )
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: 'Invalid email format' },
        { status: 400 }
      )
    }

    console.log('[Shopify Check] Checking customer with email:', email)

    // Get Shopify credentials from environment
    const shopifyToken = process.env.SHOPIFY_ACCESS_TOKEN
    const shopDomain = process.env.SHOPIFY_SHOP_DOMAIN

    if (!shopifyToken || !shopDomain) {
      console.error('[Shopify Check] Missing Shopify credentials')
      return NextResponse.json(
        { error: 'Server configuration error' },
        { status: 500 }
      )
    }

    // Clean up shop domain (remove https:// and trailing slashes)
    const cleanDomain = shopDomain
      .replace(/^https?:\/\//, '')
      .replace(/\/$/, '')

    // Check if customer exists in Shopify
    // Using stable API version 2024-07
    const shopifyUrl = `https://${cleanDomain}/admin/api/2024-07/customers.json?email=${encodeURIComponent(email)}`
    
    console.log('[Shopify Check] Calling Shopify API...')
    
    const shopifyResponse = await fetch(shopifyUrl, {
      method: 'GET',
      headers: {
        'X-Shopify-Access-Token': shopifyToken,
        'Content-Type': 'application/json',
      },
    })

    if (!shopifyResponse.ok) {
      console.error('[Shopify Check] Shopify API error:', shopifyResponse.status)
      
      // Don't expose Shopify errors to client, but log them
      if (shopifyResponse.status === 401) {
        console.error('[Shopify Check] Invalid Shopify access token')
      } else if (shopifyResponse.status === 404) {
        console.error('[Shopify Check] Shopify endpoint not found')
      }
      
      // Return as if customer doesn't exist to allow flow to continue
      return NextResponse.json({
        exists: false,
        message: 'Could not verify customer status'
      })
    }

    const data: ShopifyResponse = await shopifyResponse.json()
    
    const customerExists = data.customers && data.customers.length > 0
    
    if (customerExists) {
      const customer = data.customers[0]
      console.log('[Shopify Check] Customer found:', {
        id: customer.id,
        email: customer.email,
        name: `${customer.first_name} ${customer.last_name}`,
        verified: customer.verified_email
      })

      return NextResponse.json({
        exists: true,
        customer: {
          id: customer.id.toString(),
          email: customer.email,
          firstName: customer.first_name || '',
          lastName: customer.last_name || '',
          verifiedEmail: customer.verified_email,
          tags: customer.tags ? customer.tags.split(', ') : []
        }
      })
    } else {
      console.log('[Shopify Check] No customer found with email:', email)
      
      return NextResponse.json({
        exists: false,
        message: 'Customer not found'
      })
    }
  } catch (error) {
    console.error('[Shopify Check] Error:', error)
    
    // Don't block the flow on errors
    return NextResponse.json({
      exists: false,
      message: 'Could not verify customer status'
    })
  }
}