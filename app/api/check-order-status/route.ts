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

// Check if an order is a Sample order based on line_items properties
function isSampleOrder(lineItems: any[]): boolean {
  if (!lineItems || !Array.isArray(lineItems)) return false;
  
  return lineItems.some((item: any) => {
    const properties = item.properties || [];
    return properties.some((prop: any) => 
      prop.name === '_sb_bundle_title' && 
      typeof prop.value === 'string' && 
      prop.value.toLowerCase().includes('sample')
    );
  });
}

export async function GET(request: NextRequest) {
  console.log('[check-order-status] Request received');

  try {
    const cookieStore = await cookies();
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

    // Filter alleen orders met SalonID SKU's en voeg isSample flag toe
    const validOrders = (allOrders || []).filter(order => {
      const lineItems = order.line_items || [];
      return lineItems.some((item: any) => 
        VALID_SKUS.includes(item.sku)
      );
    }).map(order => ({
      ...order,
      isSample: isSampleOrder(order.line_items || [])
    }));

    const hasValidOrder = validOrders.length > 0;
    const totalOrders = validOrders.length;
    const totalSampleOrders = validOrders.filter(o => o.isSample).length;
    const totalNonSampleOrders = validOrders.filter(o => !o.isSample).length;
    const hasAnyNonSample = totalNonSampleOrders > 0;
    const latestOrderIsSample = validOrders.length > 0 ? validOrders[0].isSample : false;
    const isFirstNonSample = totalNonSampleOrders === 1 && totalOrders > 1 && !latestOrderIsSample;

    const validOrderDetails = hasValidOrder ? {
      order_number: validOrders[0].order_number,
      orderId: validOrders[0].shopify_order_id,
      created_at: validOrders[0].shopify_created_at || validOrders[0].created_at,
      total_price: validOrders[0].total_price,
      currency: validOrders[0].currency,
      isSample: validOrders[0].isSample
    } : null;

    console.log('[check-order-status] Valid SalonID orders found:', hasValidOrder, 
      '- Total:', totalOrders, 
      '- Sample:', totalSampleOrders, 
      '- Non-sample:', totalNonSampleOrders);

    return NextResponse.json({ 
      hasValidOrder,
      orderDetails: validOrderDetails,
      totalOrders,
      totalSampleOrders,
      totalNonSampleOrders,
      hasAnyNonSample,
      isFirstNonSample,
      latestOrderIsSample,
      allOrders: validOrders.map(order => ({
        order_number: order.order_number,
        orderId: order.shopify_order_id,
        created_at: order.shopify_created_at || order.created_at,
        total_price: order.total_price,
        currency: order.currency,
        isSample: order.isSample
      })),
      message: hasValidOrder 
        ? `Found ${totalOrders} valid SalonID order(s) (${totalNonSampleOrders} non-sample)` 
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