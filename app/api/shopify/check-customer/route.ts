import { NextRequest, NextResponse } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase/server'

interface ShopifyAddress {
  id: number
  customer_id: number
  first_name: string
  last_name: string
  company: string | null
  address1: string | null
  address2: string | null
  city: string | null
  province: string | null
  country: string | null
  zip: string | null
  phone: string | null
  country_code: string | null
  province_code: string | null
  default: boolean
}

interface ShopifyCustomer {
  id: number
  email: string
  first_name: string
  last_name: string
  phone: string | null
  verified_email: boolean
  created_at: string
  updated_at: string
  tags: string
  default_address?: ShopifyAddress
  addresses?: ShopifyAddress[]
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
      const address = customer.default_address
      
      console.log('[Shopify Check] Customer found:', {
        id: customer.id,
        email: customer.email,
        name: `${customer.first_name} ${customer.last_name}`,
        verified: customer.verified_email,
        company: address?.company || 'none',
        hasAddress: !!address
      })

      // Update clients table with Shopify data if client exists
      try {
        const supabase = createServiceRoleClient()
        
        // Check if client exists in our database
        const { data: existingClient } = await supabase
          .from('clients')
          .select('id, company, shopify_customer_id')
          .eq('email', email.toLowerCase())
          .single()
        
        if (existingClient) {
          // Prepare update data - only update fields that are empty or missing
          const updateData: Record<string, string | number> = {}
          
          // Always update shopify_customer_id if not set
          if (!existingClient.shopify_customer_id) {
            updateData.shopify_customer_id = customer.id
          }
          
          // Update company if currently empty and Shopify has it
          if (!existingClient.company && address?.company) {
            updateData.company = address.company
          }
          
          // Update other address fields if Shopify has them
          if (address?.address1) updateData.address = address.address1
          if (address?.city) updateData.city = address.city
          if (address?.zip) updateData.zip = address.zip
          if (address?.country_code || address?.country) {
            updateData.country = address.country_code || address.country || ''
          }
          if (address?.province) updateData.province = address.province
          
          // Only update if there's something to update
          if (Object.keys(updateData).length > 0) {
            const { error: updateError } = await supabase
              .from('clients')
              .update(updateData)
              .eq('id', existingClient.id)
            
            if (updateError) {
              console.error('[Shopify Check] Failed to update client:', updateError.message)
            } else {
              console.log('[Shopify Check] Updated client with Shopify data:', updateData)
            }
          }
        }
      } catch (dbError) {
        // Don't fail the request if database update fails
        console.error('[Shopify Check] Database error:', dbError)
      }

      return NextResponse.json({
        exists: true,
        customer: {
          id: customer.id.toString(),
          email: customer.email,
          firstName: customer.first_name || '',
          lastName: customer.last_name || '',
          phone: customer.phone || '',
          verifiedEmail: customer.verified_email,
          tags: customer.tags ? customer.tags.split(', ') : [],
          company: address?.company || '',
          address1: address?.address1 || '',
          city: address?.city || '',
          zip: address?.zip || '',
          country: address?.country_code || address?.country || '',
          province: address?.province || ''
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