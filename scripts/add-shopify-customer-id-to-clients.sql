-- Add Shopify customer ID to clients table
ALTER TABLE clients 
ADD COLUMN IF NOT EXISTS shopify_customer_id BIGINT UNIQUE;

-- Create index for fast lookups
CREATE INDEX IF NOT EXISTS idx_clients_shopify_customer_id ON clients(shopify_customer_id);