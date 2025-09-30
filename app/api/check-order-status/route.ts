import { NextRequest, NextResponse } from 'next/server';
import { createServiceRoleClient } from '@/lib/supabase/server';
import { cookies } from 'next/headers';

// Valid SKUs that qualify as a paid order
const VALID_SKUS = [
  'PAKKET-BASIS',
  'PAKKET-PREMIUM', 
  'PAKKET-DELUXE',
  'CUSTOM-SAMENSTELLING'
];

export async function GET(request: NextRequest) {
  console.log('[check-order-status] Request received');

  try {
    // Get session from cookie (check both possible cookie names)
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

    // Check for valid orders with specific SKUs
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

    // Check if any order contains valid SKUs
    let hasValidOrder = false;
    let validOrderDetails = null;

    if (orders && orders.length > 0) {
      for (const order of orders) {
        const lineItems = order.line_items || [];
        
        // Check for valid SKU in various possible fields
        const hasValidSku = lineItems.some((item: any) => {
          // Check the sku field directly
          if (item.sku && VALID_SKUS.includes(item.sku)) {
            return true;
          }
          
          // Check variant sku if available
          if (item.variant_sku && VALID_SKUS.includes(item.variant_sku)) {
            return true;
          }
          
          // Check product handle or name for package references
          const productName = (item.name || item.title || '').toUpperCase();
          if (VALID_SKUS.some(sku => productName.includes(sku))) {
            return true;
          }
          
          return false;
        });
        
        if (hasValidSku) {
          hasValidOrder = true;
          validOrderDetails = {
            orderNumber: order.name,
            orderId: order.shopify_order_id,
            createdAt: order.created_at,
            total: order.total_price,
            currency: order.currency
          };
          break;
        }
      }
    }

    console.log('[check-order-status] Valid order found:', hasValidOrder);
    
    return NextResponse.json({ 
      hasValidOrder,
      orderDetails: validOrderDetails,
      message: hasValidOrder 
        ? 'Valid order found' 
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