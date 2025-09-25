-- Create shopify_orders table to track all orders from Shopify
CREATE TABLE IF NOT EXISTS shopify_orders (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  shopify_order_id BIGINT UNIQUE NOT NULL,           -- Shopify's order ID
  shopify_customer_id BIGINT,                        -- Shopify's customer ID
  client_id UUID REFERENCES clients(id),             -- Link to our clients table
  order_number VARCHAR(255),                         -- Human-readable order number (e.g., #1001)
  email TEXT NOT NULL,
  
  -- Order financial details
  total_price DECIMAL(10, 2),
  subtotal_price DECIMAL(10, 2),
  total_tax DECIMAL(10, 2),
  total_discounts DECIMAL(10, 2),
  total_shipping DECIMAL(10, 2),
  currency VARCHAR(3),
  
  -- Customer info from order
  customer_first_name TEXT,
  customer_last_name TEXT,
  customer_phone TEXT,
  customer_email TEXT,
  
  -- Addresses (stored as JSONB for flexibility)
  billing_address JSONB,
  shipping_address JSONB,
  
  -- Order items and metadata
  line_items JSONB,                                  -- Array of products ordered
  shipping_lines JSONB,                              -- Shipping methods
  discount_codes JSONB,                              -- Applied discounts
  note TEXT,                                          -- Order notes
  tags TEXT[],                                        -- Shopify tags as array
  
  -- Status tracking
  financial_status VARCHAR(50),                      -- paid, pending, refunded, etc.
  fulfillment_status VARCHAR(50),                    -- fulfilled, partial, null
  processing_method VARCHAR(50),
  cancel_reason VARCHAR(255),
  cancelled_at TIMESTAMP WITH TIME ZONE,
  
  -- Timestamps
  shopify_created_at TIMESTAMP WITH TIME ZONE,
  shopify_updated_at TIMESTAMP WITH TIME ZONE,
  processed_at TIMESTAMP WITH TIME ZONE,
  closed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for common queries
CREATE INDEX IF NOT EXISTS idx_shopify_orders_shopify_order_id ON shopify_orders(shopify_order_id);
CREATE INDEX IF NOT EXISTS idx_shopify_orders_shopify_customer_id ON shopify_orders(shopify_customer_id);
CREATE INDEX IF NOT EXISTS idx_shopify_orders_client_id ON shopify_orders(client_id);
CREATE INDEX IF NOT EXISTS idx_shopify_orders_email ON shopify_orders(email);
CREATE INDEX IF NOT EXISTS idx_shopify_orders_created_at ON shopify_orders(shopify_created_at DESC);
CREATE INDEX IF NOT EXISTS idx_shopify_orders_financial_status ON shopify_orders(financial_status);

-- Enable RLS
ALTER TABLE shopify_orders ENABLE ROW LEVEL SECURITY;

-- Add trigger for updated_at
CREATE TRIGGER update_shopify_orders_updated_at 
    BEFORE UPDATE ON shopify_orders 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();