import { NextRequest, NextResponse } from 'next/server';
import { createServiceRoleClient } from '@/lib/supabase/server';
import { cookies } from 'next/headers';

// SKU's die tellen als valide SalonID bestellingen
const VALID_SKUS = [
  'CC1000', 'CC300', 'SFCM250', 'CS1000', 'CS300', 'COC100',
  'CGC1000', 'CGC300', 'CGM250', 'CGS1000', 'CGS300',
  'DS300', 'FP100', 'HS100', 'H300', 'LC150',
  'MS1000', 'MS300', 'M300',
  'NYC1000', 'NYC300', 'NYS1000', 'NYS300',
  'RC1000', 'RC300', 'SFRM250', 'RS1000', 'RS300',
  'TP100', 'VG150',
  'SALONID-STYLING',
  'SALONID-RETAIL', 
  'SALONID-COMPLETE',
  'SALONID-CUSTOM'
];

// Check if an order is a sample order (ALL line items have _sb_bundle_title containing "sample")
function isSampleOrder(order: any): boolean {
  const lineItems = order.line_items || [];
  if (lineItems.length === 0) return false;
  
  return lineItems.every((item: any) => {
    const bundleTitle = item.properties?.find((p: any) => p.name === '_sb_bundle_title')?.value || '';
    return bundleTitle.toLowerCase().includes('sample');
  });
}

export async function GET(request: NextRequest) {
  console.log('[check-order-status] Request received');

  try {
    const cookieStore = cookies();
    const sessionCookie = cookieStore.get('sid_client') || cookieStore.get('client-session');

    if (!sessionCookie) {
      console.log('[check-order-status] No session cookie found');
      return NextResponse.json({ 
        hasValidOrder: false,
        message: 'No session found' 
      });
    }

    const clientId = sessionCookie.value;
    console.log('[check-order-status] Checking orders for client:', clientId);

    const supabase = createServiceRoleClient();

    // Haal client op met shopify_customer_id
    const { data: client, error: clientError } = await supabase
      .from('clients')
      .select('shopify_customer_id')
      .eq('id', clientId)
      .single();

    if (clientError || !client) {
      console.log('[check-order-status] Client not found:', clientError);
      return NextResponse.json({ 
        hasValidOrder: false,
        message: 'Client not found' 
      });
    }

    if (!client.shopify_customer_id) {
      console.log('[check-order-status] No Shopify customer ID linked');
      return NextResponse.json({ 
        hasValidOrder: false,
        message: 'No Shopify account linked' 
      });
    }

    // Haal alle betaalde orders op
    const { data: allOrders, error: ordersError } = await supabase
      .from('shopify_orders')
      .select('*')
      .eq('shopify_customer_id', client.shopify_customer_id)
      .in('financial_status', ['paid', 'partially_paid'])
      .order('created_at', { ascending: false });

    if (ordersError) {
      console.error('[check-order-status] Error fetching orders:', ordersError);
      return NextResponse.json({ 
        hasValidOrder: false,
        message: 'Error checking orders' 
      });
    }

    // Filter alleen orders met SalonID SKU's
    const validOrders = (allOrders || []).filter(order => {
      const lineItems = order.line_items || [];
      return lineItems.some((item: any) => 
        VALID_SKUS.includes(item.sku)
      );
    });

    // Separate sample orders from real orders
    const sampleOrders = validOrders.filter(order => isSampleOrder(order));
    const realOrders = validOrders.filter(order => !isSampleOrder(order));

    const hasValidOrder = validOrders.length > 0;
    const hasRealOrder = realOrders.length > 0;
    const hasSampleOrderOnly = sampleOrders.length > 0 && realOrders.length === 0;

    // Use the most recent real order for details, or sample order if no real orders
    const primaryOrder = realOrders[0] || sampleOrders[0];
    const validOrderDetails = primaryOrder ? {
      order_number: primaryOrder.order_number,
      orderId: primaryOrder.shopify_order_id,
      created_at: primaryOrder.shopify_created_at || primaryOrder.created_at,
      total_price: primaryOrder.total_price,
      currency: primaryOrder.currency,
      isSample: isSampleOrder(primaryOrder)
    } : null;

    console.log('[check-order-status] Orders found - Total:', validOrders.length, 'Real:', realOrders.length, 'Sample:', sampleOrders.length);

    return NextResponse.json({ 
      hasValidOrder,
      hasRealOrder,
      hasSampleOrderOnly,
      orderDetails: validOrderDetails,
      totalOrders: validOrders.length,
      totalRealOrders: realOrders.length,
      totalSampleOrders: sampleOrders.length,
      allOrders: validOrders.map(order => ({
        order_number: order.order_number,
        orderId: order.shopify_order_id,
        created_at: order.shopify_created_at || order.created_at,
        total_price: order.total_price,
        currency: order.currency,
        isSample: isSampleOrder(order)
      })),
      message: hasValidOrder 
        ? `Found ${validOrders.length} order(s): ${realOrders.length} real, ${sampleOrders.length} sample` 
        : 'No valid SalonID orders found'
    });

  } catch (error) {
    console.error('[check-order-status] Unexpected error:', error);
    return NextResponse.json({ 
      hasValidOrder: false,
      message: 'Internal server error' 
    }, { status: 500 });
  }
}