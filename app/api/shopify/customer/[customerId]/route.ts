import { NextRequest, NextResponse } from 'next/server'
import { createServiceRoleSupabaseClient } from '@/lib/supabase/service-role'

interface ShopifyAddress {
  address1?: string
  city?: string
  province?: string
  country?: string
  zip?: string
  company?: string
}

interface ShopifyMetafield {
  key: string
  value: string
  namespace?: string
}

interface ShopifyCustomer {
  id: number
  email: string
  first_name?: string
  last_name?: string
  phone?: string
  company?: string
  addresses?: ShopifyAddress[]
  default_address?: ShopifyAddress
  tax_exempt?: boolean
  accepts_marketing?: boolean
  created_at?: string
  updated_at?: string
  tags?: string
  note?: string
  metafields?: ShopifyMetafield[]
  // CustomerFields specific fields that might be stored
  kvk_nummer?: string
  btw_nummer?: string
}

interface ShopifyResponse {
  customer: ShopifyCustomer
}

export async function GET(
  request: NextRequest,
  { params }: { params: { customerId: string } }
) {
  console.log('[Shopify Customer] Request received')

  try {
    // Get session cookie for authentication
    const cookieStore = request.cookies
    const sessionCookie = cookieStore.get('sid_client')
    
    if (!sessionCookie) {
      console.log('[Shopify Customer] No session cookie, returning 401')
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    const customerId = params.customerId
    
    if (!customerId) {
      return NextResponse.json(
        { error: 'Customer ID is required' },
        { status: 400 }
      )
    }
    
    // Verify the session belongs to a client with this Shopify customer ID
    const supabase = createServiceRoleSupabaseClient()
    const { data: client, error: clientError } = await supabase
      .from('clients')
      .select('id, shopify_customer_id')
      .eq('id', sessionCookie.value)
      .single()
    
    if (clientError || !client) {
      console.log('[Shopify Customer] Invalid session')
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
    
    // Check if the requested customer ID matches the client's Shopify customer ID
    if (client.shopify_customer_id !== customerId) {
      console.log('[Shopify Customer] Customer ID mismatch')
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      )
    }

    // Get Shopify credentials from environment
    const shopifyToken = process.env.SHOPIFY_ACCESS_TOKEN
    const shopDomain = process.env.SHOPIFY_SHOP_DOMAIN

    if (!shopifyToken || !shopDomain) {
      console.error('[Shopify Customer] Missing Shopify credentials')
      return NextResponse.json(
        { error: 'Server configuration error' },
        { status: 500 }
      )
    }

    // Clean up shop domain
    const cleanDomain = shopDomain
      .replace(/^https?:\/\//, '')
      .replace(/\/$/, '')

    // Fetch customer with metafields and addresses
    const shopifyUrl = `https://${cleanDomain}/admin/api/2024-07/customers/${customerId}.json`
    
    console.log('[Shopify Customer] Calling Shopify API...')
    
    const shopifyResponse = await fetch(shopifyUrl, {
      method: 'GET',
      headers: {
        'X-Shopify-Access-Token': shopifyToken,
        'Content-Type': 'application/json',
      },
    })

    if (!shopifyResponse.ok) {
      console.error('[Shopify Customer] Shopify API error:', shopifyResponse.status)
      
      if (shopifyResponse.status === 404) {
        return NextResponse.json(
          { error: 'Customer not found' },
          { status: 404 }
        )
      }
      
      return NextResponse.json(
        { error: 'Failed to fetch customer data' },
        { status: shopifyResponse.status }
      )
    }

    const data: ShopifyResponse = await shopifyResponse.json()
    const customer = data.customer

    console.log('[Shopify Customer] Customer found for authorized client')

    // Extract KVK/VAT from note or tags if present
    let kvkNummer = ''
    let btwNummer = ''
    
    // Check note field for KVK/VAT info (CustomerFields might store it there)
    if (customer.note) {
      const kvkMatch = customer.note.match(/KVK:\s*(\d{8})/i)
      const btwMatch = customer.note.match(/BTW:\s*([A-Z0-9]+)/i)
      
      if (kvkMatch) kvkNummer = kvkMatch[1]
      if (btwMatch) btwNummer = btwMatch[1]
    }
    
    // Check tags for business info
    if (customer.tags) {
      const tags = customer.tags.split(', ')
      tags.forEach(tag => {
        if (tag.startsWith('KVK:')) {
          kvkNummer = tag.substring(4).trim()
        }
        if (tag.startsWith('BTW:')) {
          btwNummer = tag.substring(4).trim()
        }
      })
    }

    // Get the default address or first address
    const address = customer.default_address || (customer.addresses && customer.addresses[0])

    // Transform to our format
    const transformedCustomer = {
      id: customer.id,
      email: customer.email,
      first_name: customer.first_name || '',
      last_name: customer.last_name || '',
      phone: customer.phone || '',
      company: address?.company || customer.company || '',
      address1: address?.address1 || '',
      city: address?.city || '',
      zip: address?.zip || '',
      country: address?.country || '',
      province: address?.province || '',
      tax_exempt: customer.tax_exempt || false,
      accepts_marketing: customer.accepts_marketing || false,
      kvk_nummer: kvkNummer,
      btw_nummer: btwNummer,
      created_at: customer.created_at,
      updated_at: customer.updated_at,
      tags: customer.tags || ''
    }

    // Update the client record with the Shopify customer data including name
    const { error: updateError } = await supabase
      .from('clients')
      .update({
        first_name: transformedCustomer.first_name,
        last_name: transformedCustomer.last_name,
        company: transformedCustomer.company,
        address: transformedCustomer.address1,
        city: transformedCustomer.city,
        zip: transformedCustomer.zip,
        country: transformedCustomer.country,
        province: transformedCustomer.province,
        kvk_nummer: transformedCustomer.kvk_nummer,
        btw_nummer: transformedCustomer.btw_nummer,
        updated_at: new Date().toISOString()
      })
      .eq('id', sessionCookie.value)

    if (updateError) {
      console.error('[Shopify Customer] Failed to update client record:', updateError)
      // Don't fail the request if update fails, just log it
    } else {
      console.log('[Shopify Customer] Updated client record with address data')
    }

    return NextResponse.json(transformedCustomer)
    
  } catch (error) {
    console.error('[Shopify Customer] Error:', error)
    
    return NextResponse.json(
      { error: 'Failed to fetch customer data' },
      { status: 500 }
    )
  }
}