import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'

// Check if order contains Sample box bundle and add tag if needed
async function addSampleTagIfNeeded(order: ShopifyOrder): Promise<boolean> {
  const shopDomain = process.env.SHOPIFY_SHOP_DOMAIN
  const accessToken = process.env.SHOPIFY_ACCESS_TOKEN
  
  if (!shopDomain || !accessToken) {
    console.log('[Shopify Webhook] Missing Shopify credentials for tagging')
    return false
  }
  
  // Check line items for Sample box bundle
  let hasSampleBox = false
  for (const item of order.line_items || []) {
    const properties = item.properties || []
    for (const prop of properties) {
      if (prop.name === '_sb_bundle_title' && 
          typeof prop.value === 'string' && 
          prop.value.toLowerCase().includes('sample box')) {
        hasSampleBox = true
        break
      }
    }
    if (hasSampleBox) break
  }
  
  if (!hasSampleBox) {
    return false
  }
  
  console.log('[Shopify Webhook] Sample box detected, adding Sample tag')
  
  try {
    // Get current order tags
    const orderRes = await fetch(
      `https://${shopDomain}/admin/api/2024-01/orders/${order.id}.json`,
      {
        headers: { 'X-Shopify-Access-Token': accessToken }
      }
    )
    
    if (!orderRes.ok) {
      console.error('[Shopify Webhook] Failed to fetch order for tagging:', orderRes.status)
      return false
    }
    
    const { order: currentOrder } = await orderRes.json()
    
    // Add Sample tag if not already present
    const existingTags = currentOrder.tags ? currentOrder.tags.split(', ').map((t: string) => t.trim()) : []
    if (existingTags.includes('Sample')) {
      console.log('[Shopify Webhook] Sample tag already exists')
      return true
    }
    
    existingTags.push('Sample')
    
    // Update order with new tags
    const updateRes = await fetch(
      `https://${shopDomain}/admin/api/2024-01/orders/${order.id}.json`,
      {
        method: 'PUT',
        headers: {
          'X-Shopify-Access-Token': accessToken,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          order: { id: order.id, tags: existingTags.join(', ') }
        })
      }
    )
    
    if (updateRes.ok) {
      console.log('[Shopify Webhook] Sample tag added successfully')
      return true
    } else {
      console.error('[Shopify Webhook] Failed to add Sample tag:', updateRes.status)
      return false
    }
  } catch (error) {
    console.error('[Shopify Webhook] Error adding Sample tag:', error)
    return false
  }
}

// Direct Supabase REST API helper (bypasses client library issues)
async function supabaseRest(table: string, method: string, body?: any, query?: string) {
  const supabaseUrl = process.env.SUPABASE_URL
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  
  if (!supabaseUrl || !supabaseKey) {
    throw new Error('Missing Supabase environment variables')
  }
  
  const url = `${supabaseUrl}/rest/v1/${table}${query ? `?${query}` : ''}`
  
  const headers: Record<string, string> = {
    'apikey': supabaseKey,
    'Authorization': `Bearer ${supabaseKey}`,
    'Content-Type': 'application/json',
    'Prefer': method === 'POST' ? 'return=representation,resolution=merge-duplicates' : 'return=representation'
  }
  
  const response = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  })
  
  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`Supabase error: ${response.status} - ${errorText}`)
  }
  
  const data = await response.json()
  return data
}

// Shopify order webhook types
interface ShopifyAddress {
  first_name: string
  last_name: string
  company?: string
  address1?: string
  address2?: string
  city?: string
  province?: string
  country?: string
  zip?: string
  phone?: string
  name?: string
  province_code?: string
  country_code?: string
}

interface ShopifyLineItem {
  id: number
  variant_id: number
  title: string
  quantity: number
  sku: string
  variant_title: string
  vendor: string
  fulfillment_service: string
  product_id: number
  requires_shipping: boolean
  taxable: boolean
  gift_card: boolean
  name: string
  variant_inventory_management: string
  properties: any[]
  product_exists: boolean
  fulfillable_quantity: number
  grams: number
  price: string
  total_discount: string
  fulfillment_status: string | null
  price_set: any
  total_discount_set: any
  discount_allocations: any[]
  tax_lines: any[]
}

interface ShopifyOrder {
  id: number
  email: string
  closed_at: string | null
  created_at: string
  updated_at: string
  number: number
  note: string | null
  token: string
  gateway: string
  test: boolean
  total_price: string
  subtotal_price: string
  total_weight: number
  total_tax: string
  taxes_included: boolean
  currency: string
  financial_status: string
  confirmed: boolean
  total_discounts: string
  total_line_items_price: string
  cart_token: string | null
  buyer_accepts_marketing: boolean
  name: string
  referring_site: string | null
  landing_site: string | null
  cancelled_at: string | null
  cancel_reason: string | null
  total_price_usd: string
  checkout_token: string | null
  reference: string | null
  user_id: number | null
  location_id: number | null
  source_identifier: string | null
  source_url: string | null
  processed_at: string
  device_id: number | null
  phone: string | null
  customer_locale: string | null
  app_id: number
  browser_ip: string | null
  landing_site_ref: string | null
  order_number: number
  discount_codes: any[]
  note_attributes: any[]
  payment_gateway_names: string[]
  processing_method: string
  checkout_id: number | null
  source_name: string
  fulfillment_status: string | null
  tax_lines: any[]
  tags: string
  contact_email: string
  order_status_url: string
  presentment_currency: string
  total_line_items_price_set: any
  total_discounts_set: any
  total_shipping_price_set: any
  subtotal_price_set: any
  total_price_set: any
  total_tax_set: any
  line_items: ShopifyLineItem[]
  shipping_lines: any[]
  billing_address: ShopifyAddress
  shipping_address: ShopifyAddress
  fulfillments: any[]
  client_details: any
  refunds: any[]
  customer: {
    id: number
    email: string
    accepts_marketing: boolean
    created_at: string
    updated_at: string
    first_name: string
    last_name: string
    orders_count: number
    state: string
    total_spent: string
    last_order_id: number
    note: string | null
    verified_email: boolean
    multipass_identifier: string | null
    tax_exempt: boolean
    phone: string | null
    tags: string
    last_order_name: string
    currency: string
    accepts_marketing_updated_at: string
    marketing_opt_in_level: string | null
    tax_exemptions: any[]
    admin_graphql_api_id: string
    default_address: ShopifyAddress
  }
}

// Verify Shopify webhook
function verifyWebhook(rawBody: string, signature: string | null): boolean {
  if (!signature) return false
  
  const secret = process.env.SHOPIFY_WEBHOOK_SECRET
  if (!secret) {
    console.error('[Shopify Webhook] Missing SHOPIFY_WEBHOOK_SECRET')
    return false
  }
  
  const hash = crypto
    .createHmac('sha256', secret)
    .update(rawBody, 'utf8')
    .digest('base64')
  
  return hash === signature
}

export async function POST(request: NextRequest) {
  const startTime = Date.now()
  console.log('[Shopify Webhook] ========================================')
  console.log('[Shopify Webhook] Order webhook received at:', new Date().toISOString())
  console.log('[Shopify Webhook] Headers:', {
    contentType: request.headers.get('content-type'),
    shopifyTopic: request.headers.get('X-Shopify-Topic'),
    shopifyShopDomain: request.headers.get('X-Shopify-Shop-Domain'),
    hasSignature: !!request.headers.get('X-Shopify-Hmac-Sha256')
  })
  
  try {
    // Get raw body for verification
    const rawBody = await request.text()
    console.log('[Shopify Webhook] Body length:', rawBody.length, 'chars')
    
    const signature = request.headers.get('X-Shopify-Hmac-Sha256')
    
    // Verify webhook signature
    const isValid = verifyWebhook(rawBody, signature)
    console.log('[Shopify Webhook] Signature verification:', isValid ? 'PASSED' : 'FAILED')
    
    if (!isValid) {
      console.error('[Shopify Webhook] Invalid signature - rejecting request')
      return NextResponse.json(
        { error: 'Unauthorized', message: 'Invalid webhook signature' },
        { status: 401 }
      )
    }
    
    // Parse order data
    const order: ShopifyOrder = JSON.parse(rawBody)
    
    console.log('[Shopify Webhook] Processing order:', {
      orderId: order.id,
      orderNumber: order.name,
      email: order.email,
      customerId: order.customer?.id,
      financialStatus: order.financial_status,
      totalPrice: order.total_price
    })
    
    // Check Supabase config
    const supabaseUrl = process.env.SUPABASE_URL
    const hasServiceKey = !!process.env.SUPABASE_SERVICE_ROLE_KEY
    console.log('[Shopify Webhook] Supabase config:', { 
      hasUrl: !!supabaseUrl, 
      hasServiceKey,
      urlPrefix: supabaseUrl?.substring(0, 30) + '...'
    })
    
    // Using direct REST API calls to bypass Supabase client library issues
    console.log('[Shopify Webhook] Using direct REST API calls')
    
    // First, try to find or create the client
    let clientId = null
    const customerEmail = order.email || order.customer?.email
    const shopifyCustomerId = order.customer?.id
    
    if (customerEmail) {
      try {
        // Check if client exists using direct REST API
        const existingClients = await supabaseRest(
          'clients', 
          'GET', 
          undefined, 
          `email=eq.${encodeURIComponent(customerEmail.toLowerCase())}&select=id,shopify_customer_id`
        )
        
        const existingClient = existingClients?.[0]
        
        if (existingClient) {
          clientId = existingClient.id
          
          // Update Shopify customer ID if not set
          if (!existingClient.shopify_customer_id && shopifyCustomerId) {
            await supabaseRest(
              'clients',
              'PATCH',
              { 
                shopify_customer_id: shopifyCustomerId,
                updated_at: new Date().toISOString()
              },
              `id=eq.${clientId}`
            )
            console.log('[Shopify Webhook] Updated client with Shopify customer ID:', shopifyCustomerId)
          }
        } else if (order.customer) {
          // Create new client from order customer data
          const newClients = await supabaseRest(
            'clients',
            'POST',
            {
              email: customerEmail.toLowerCase(),
              first_name: order.customer.first_name,
              last_name: order.customer.last_name,
              phone: order.customer.phone,
              shopify_customer_id: shopifyCustomerId
            }
          )
          
          if (newClients?.[0]) {
            clientId = newClients[0].id
            console.log('[Shopify Webhook] Created new client:', clientId)
          }
        }
      } catch (clientError) {
        console.log('[Shopify Webhook] Client lookup/create error (non-fatal):', clientError)
        // Continue without client_id - order can still be saved
      }
    }
    
    // Calculate total shipping from shipping lines
    const totalShipping = order.shipping_lines?.reduce((sum: number, line: any) => {
      return sum + parseFloat(line.price || '0')
    }, 0) || 0
    
    // Prepare order data for database
    const orderData = {
      shopify_order_id: order.id,
      shopify_customer_id: shopifyCustomerId || null,
      client_id: clientId,
      order_number: order.name,
      email: customerEmail,
      
      // Financial details
      total_price: parseFloat(order.total_price || '0'),
      subtotal_price: parseFloat(order.subtotal_price || '0'),
      total_tax: parseFloat(order.total_tax || '0'),
      total_discounts: parseFloat(order.total_discounts || '0'),
      total_shipping: totalShipping,
      currency: order.currency,
      
      // Customer info
      customer_first_name: order.customer?.first_name || order.billing_address?.first_name,
      customer_last_name: order.customer?.last_name || order.billing_address?.last_name,
      customer_phone: order.customer?.phone || order.billing_address?.phone || order.phone,
      customer_email: order.customer?.email || order.email,
      
      // Addresses
      billing_address: order.billing_address || null,
      shipping_address: order.shipping_address || null,
      
      // Order items and metadata
      line_items: order.line_items || [],
      shipping_lines: order.shipping_lines || [],
      discount_codes: order.discount_codes || [],
      note: order.note,
      tags: order.tags ? order.tags.split(',').map(t => t.trim()) : [],
      
      // Status
      financial_status: order.financial_status,
      fulfillment_status: order.fulfillment_status,
      processing_method: order.processing_method,
      cancel_reason: order.cancel_reason,
      cancelled_at: order.cancelled_at,
      
      // Timestamps
      shopify_created_at: order.created_at,
      shopify_updated_at: order.updated_at,
      processed_at: order.processed_at,
      closed_at: order.closed_at
    }
    
    // Insert or update order in database using direct REST API
    // Using POST with on_conflict header for upsert behavior
    const savedOrders = await supabaseRest(
      'shopify_orders',
      'POST',
      orderData,
      'on_conflict=shopify_order_id'
    )
    
    const savedOrder = savedOrders?.[0]
    
    if (!savedOrder) {
      throw new Error('Failed to save order - no response from database')
    }
    
    console.log('[Shopify Webhook] Order saved successfully:', {
      id: savedOrder.id,
      shopifyOrderId: order.id,
      clientId
    })
    
    // Update design_responses if client exists and has a design
    if (clientId && shopifyCustomerId) {
      try {
        const designResponses = await supabaseRest(
          'design_responses',
          'GET',
          undefined,
          `client_id=eq.${clientId}&select=id,data`
        )
        
        const designResponse = designResponses?.[0]
        
        if (designResponse) {
          // Add Shopify customer ID to design data if not present
          const updatedData = {
            ...designResponse.data,
            shopify_customer_id: shopifyCustomerId,
            last_order_id: order.id,
            last_order_date: order.created_at
          }
          
          await supabaseRest(
            'design_responses',
            'PATCH',
            { 
              data: updatedData,
              updated_at: new Date().toISOString()
            },
            `id=eq.${designResponse.id}`
          )
          
          console.log('[Shopify Webhook] Updated design response with Shopify data')
        }
      } catch (designError) {
        console.log('[Shopify Webhook] Design response update error (non-fatal):', designError)
      }
    }
    
    // Check for Sample box bundle and add tag if needed (non-blocking)
    try {
      await addSampleTagIfNeeded(order)
    } catch (tagError) {
      console.log('[Shopify Webhook] Sample tag error (non-fatal):', tagError)
    }
    
    // Return success response
    const duration = Date.now() - startTime
    console.log('[Shopify Webhook] ========================================')
    console.log('[Shopify Webhook] Completed successfully in', duration, 'ms')
    
    return NextResponse.json({
      success: true,
      message: 'Order processed successfully',
      orderId: savedOrder.id,
      shopifyOrderId: order.id,
      duration
    })
    
  } catch (error) {
    const duration = Date.now() - startTime
    console.error('[Shopify Webhook] ========================================')
    console.error('[Shopify Webhook] Error processing order after', duration, 'ms:', error)
    console.error('[Shopify Webhook] Error stack:', error instanceof Error ? error.stack : 'No stack')
    
    return NextResponse.json(
      {
        error: 'Failed to process order',
        details: error instanceof Error ? error.message : 'Unknown error',
        duration
      },
      { status: 500 }
    )
  }
}

// Handle other methods
export async function GET() {
  return NextResponse.json({
    message: 'Shopify order webhook endpoint',
    status: 'ready'
  })
}