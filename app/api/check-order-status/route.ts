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

// Check if an order is a sample order based on _sb_bundle_title property
function isSampleOrder(order: any): boolean {
  const lineItems = order.line_items || [];
  return lineItems.every((item: any) => {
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

    const hasValidOrder = validOrders.length > 0;

    // Determine sample vs real order status
    const ordersWithSampleFlag = validOrders.map(order => ({
      ...order,
      isSample: isSampleOrder(order)
    }));

    const sampleOrders = ordersWithSampleFlag.filter(o => o.isSample);
    const realOrders = ordersWithSampleFlag.filter(o => !o.isSample);

    // Calculate summary flags
    const hasOnlySampleOrders = hasValidOrder && realOrders.length === 0;
    const hasRealOrder = realOrders.length > 0;
    const totalSampleOrders = sampleOrders.length;
    const totalRealOrders = realOrders.length;

    const validOrderDetails = hasValidOrder ? {
      order_number: validOrders[0].order_number,
      orderId: validOrders[0].shopify_order_id,
      created_at: validOrders[0].shopify_created_at || validOrders[0].created_at,
      total_price: validOrders[0].total_price,
      currency: validOrders[0].currency,
      isSample: isSampleOrder(validOrders[0])
    } : null;

    console.log('[check-order-status] Valid SalonID orders found:', hasValidOrder, '- Total:', validOrders.length, '- Sample:', totalSampleOrders, '- Real:', totalRealOrders);

    return NextResponse.json({ 
      hasValidOrder,
      hasRealOrder,
      hasOnlySampleOrders,
      totalSampleOrders,
      totalRealOrders,
      orderDetails: validOrderDetails,
      totalOrders: validOrders.length,
      allOrders: ordersWithSampleFlag.map(order => ({
        order_number: order.order_number,
        orderId: order.shopify_order_id,
        created_at: order.shopify_created_at || order.created_at,
        total_price: order.total_price,
        currency: order.currency,
        isSample: order.isSample
      })),
      message: hasValidOrder 
        ? `Found ${validOrders.length} valid SalonID order(s) (${totalRealOrders} real, ${totalSampleOrders} sample)` 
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