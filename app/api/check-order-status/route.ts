import { NextRequest, NextResponse } from 'next/server';
import { createServiceRoleClient } from '@/lib/supabase/server';
import { cookies } from 'next/headers';

export async function GET(request: NextRequest) {
  console.log('[check-order-status] Request received');

  try {
    // Get session from cookie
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

    // Use service role to bypass RLS
    const supabase = createServiceRoleClient();

    // First check if client exists and get shopify_customer_id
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

    // Check for ANY paid orders
    const { data: orders, error: ordersError } = await supabase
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

    // Any paid order counts as valid
    const hasValidOrder = orders && orders.length > 0;
    const validOrderDetails = hasValidOrder ? {
      order_number: orders[0].order_number,
      orderId: orders[0].shopify_order_id,
      created_at: orders[0].shopify_created_at || orders[0].created_at,
      total_price: orders[0].total_price,
      currency: orders[0].currency
    } : null;

    console.log('[check-order-status] Valid order found:', hasValidOrder);

    return NextResponse.json({ 
      hasValidOrder,
      orderDetails: validOrderDetails,
      totalOrders: orders?.length || 0,
      allOrders: orders?.map(order => ({
        order_number: order.order_number,
        orderId: order.shopify_order_id,
        created_at: order.shopify_created_at || order.created_at,
        total_price: order.total_price,
        currency: order.currency
      })) || [],
      message: hasValidOrder 
        ? `Found ${orders.length} order(s)` 
        : 'No valid order found'
    });

  } catch (error) {
    console.error('[check-order-status] Unexpected error:', error);
    return NextResponse.json({ 
      hasValidOrder: false,
      message: 'Internal server error' 
    }, { status: 500 });
  }
}