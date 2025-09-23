-- Add ALL missing columns to form_submissions table
-- This script adds all columns from field-mappings.ts that are missing in the database

-- Style-related columns
ALTER TABLE form_submissions 
ADD COLUMN IF NOT EXISTS "Template" TEXT,
ADD COLUMN IF NOT EXISTS "elegant_style" TEXT,
ADD COLUMN IF NOT EXISTS "modern_style" TEXT,
ADD COLUMN IF NOT EXISTS "selected_style_image" TEXT,
ADD COLUMN IF NOT EXISTS "Kleur/Zwart/Wit" TEXT,
ADD COLUMN IF NOT EXISTS "Icoon ja/nee" TEXT,
ADD COLUMN IF NOT EXISTS "Icoon" TEXT,
ADD COLUMN IF NOT EXISTS "Met/zonder claim" TEXT;

-- Location and branding columns (Slide 46-55)
ALTER TABLE form_submissions
ADD COLUMN IF NOT EXISTS "Verkoopland" TEXT,
ADD COLUMN IF NOT EXISTS "Quote" TEXT,
ADD COLUMN IF NOT EXISTS "Logo of merknaam" TEXT,
ADD COLUMN IF NOT EXISTS "Merknaam" TEXT,
ADD COLUMN IF NOT EXISTS "Naam logo" TEXT,
ADD COLUMN IF NOT EXISTS "AfbeeldingsURL" TEXT,
ADD COLUMN IF NOT EXISTS "QRCode" TEXT;

-- Product naming columns (Slide 22-28)
ALTER TABLE form_submissions
ADD COLUMN IF NOT EXISTS "product_naming_choice" TEXT,
ADD COLUMN IF NOT EXISTS "Naam No Yellow Shampoo" TEXT,
ADD COLUMN IF NOT EXISTS "Naam No Yellow Conditioner" TEXT,
ADD COLUMN IF NOT EXISTS "Naam Repair Shampoo" TEXT,
ADD COLUMN IF NOT EXISTS "Naam Repair Conditioner" TEXT,
ADD COLUMN IF NOT EXISTS "Naam Repair Mask" TEXT,
ADD COLUMN IF NOT EXISTS "Naam Color Shampoo" TEXT,
ADD COLUMN IF NOT EXISTS "Naam Color Conditioner" TEXT,
ADD COLUMN IF NOT EXISTS "Naam Color Mask" TEXT,
ADD COLUMN IF NOT EXISTS "Naam Curly Girl Shampoo" TEXT,
ADD COLUMN IF NOT EXISTS "Naam Curly Girl Conditioner" TEXT,
ADD COLUMN IF NOT EXISTS "Naam Curly Girl Mask" TEXT,
ADD COLUMN IF NOT EXISTS "Naam Mannen Shampoo" TEXT,
ADD COLUMN IF NOT EXISTS "Naam Haarserum" TEXT,
ADD COLUMN IF NOT EXISTS "Naam Haarlak" TEXT,
ADD COLUMN IF NOT EXISTS "Naam Mousse" TEXT,
ADD COLUMN IF NOT EXISTS "Naam Droogshampoo" TEXT,
ADD COLUMN IF NOT EXISTS "Naam Gel" TEXT,
ADD COLUMN IF NOT EXISTS "Naam Clay Paste" TEXT,
ADD COLUMN IF NOT EXISTS "Naam Fiber Paste" TEXT,
ADD COLUMN IF NOT EXISTS "Naam Cream Paste" TEXT;

-- Marketing ingredients columns (Slide 30-36)
ALTER TABLE form_submissions
ADD COLUMN IF NOT EXISTS "Marketing ingredienten No Yellow Shampoo" TEXT,
ADD COLUMN IF NOT EXISTS "Marketing ingredienten No Yellow Conditioner" TEXT,
ADD COLUMN IF NOT EXISTS "Marketing ingredienten Repair Shampoo" TEXT,
ADD COLUMN IF NOT EXISTS "Marketing ingredienten Repair Conditioner" TEXT,
ADD COLUMN IF NOT EXISTS "Marketing ingredienten Repair Mask" TEXT,
ADD COLUMN IF NOT EXISTS "Marketing ingredienten Color Shampoo" TEXT,
ADD COLUMN IF NOT EXISTS "Marketing ingredienten Color Conditioner" TEXT,
ADD COLUMN IF NOT EXISTS "Marketing ingredienten Color Mask" TEXT,
ADD COLUMN IF NOT EXISTS "Marketing ingredienten Curly Girl Shampoo" TEXT,
ADD COLUMN IF NOT EXISTS "Marketing ingredienten Curly Girl Conditioner" TEXT,
ADD COLUMN IF NOT EXISTS "Marketing ingredienten Curly Girl Mask" TEXT,
ADD COLUMN IF NOT EXISTS "Marketing ingredienten Mannen Shampoo" TEXT,
ADD COLUMN IF NOT EXISTS "Marketing ingredienten Haarserum" TEXT,
ADD COLUMN IF NOT EXISTS "Haarserum ingrediënt" TEXT,
ADD COLUMN IF NOT EXISTS "Marketing ingredienten Haarlak" TEXT,
ADD COLUMN IF NOT EXISTS "Marketing ingredienten Mousse" TEXT,
ADD COLUMN IF NOT EXISTS "Marketing ingredienten Droogshampoo" TEXT,
ADD COLUMN IF NOT EXISTS "Marketing ingredienten Gel" TEXT,
ADD COLUMN IF NOT EXISTS "Marketing ingredienten Clay Paste" TEXT,
ADD COLUMN IF NOT EXISTS "Marketing ingredienten Fiber Paste" TEXT,
ADD COLUMN IF NOT EXISTS "Marketing ingredienten Cream Paste" TEXT;

-- Standard claims columns (Slide 38-45)
ALTER TABLE form_submissions
ADD COLUMN IF NOT EXISTS "claim_choice" TEXT,
ADD COLUMN IF NOT EXISTS "Standaard Claim No Yellow Shampoo" TEXT,
ADD COLUMN IF NOT EXISTS "Standaard Claim No Yellow Conditioner" TEXT,
ADD COLUMN IF NOT EXISTS "Standaard Claim Repair Shampoo" TEXT,
ADD COLUMN IF NOT EXISTS "Standaard Claim Repair Conditioner" TEXT,
ADD COLUMN IF NOT EXISTS "Standaard Claim Repair Mask" TEXT,
ADD COLUMN IF NOT EXISTS "Standaard Claim Color Shampoo" TEXT,
ADD COLUMN IF NOT EXISTS "Standaard Claim Color Conditioner" TEXT,
ADD COLUMN IF NOT EXISTS "Standaard Claim Color Mask" TEXT,
ADD COLUMN IF NOT EXISTS "Standaard Claim Curly Girl Shampoo" TEXT,
ADD COLUMN IF NOT EXISTS "Standaard Claim Curly Girl Conditioner" TEXT,
ADD COLUMN IF NOT EXISTS "Standaard Claim Curly Girl Mask" TEXT,
ADD COLUMN IF NOT EXISTS "Standaard Claim Mannen Shampoo" TEXT,
ADD COLUMN IF NOT EXISTS "Standaard Claim Haarserum" TEXT,
ADD COLUMN IF NOT EXISTS "Standaard Claim Haarlak" TEXT,
ADD COLUMN IF NOT EXISTS "Standaard Claim Mousse" TEXT,
ADD COLUMN IF NOT EXISTS "Standaard Claim Droog Shampoo" TEXT;

-- Product color columns (Slide 7-8)
ALTER TABLE form_submissions
ADD COLUMN IF NOT EXISTS "Kleur Repair shampoo" TEXT,
ADD COLUMN IF NOT EXISTS "Kleur Repair conditioner" TEXT,
ADD COLUMN IF NOT EXISTS "Kleur Repair mask" TEXT,
ADD COLUMN IF NOT EXISTS "Kleur Color shampoo" TEXT,
ADD COLUMN IF NOT EXISTS "Kleur Color conditioner" TEXT,
ADD COLUMN IF NOT EXISTS "Kleur Color mask" TEXT,
ADD COLUMN IF NOT EXISTS "Kleur no Yellow shampoo" TEXT,
ADD COLUMN IF NOT EXISTS "Kleur no Yellow conditioner" TEXT,
ADD COLUMN IF NOT EXISTS "Kleur Curly Girl shampoo" TEXT,
ADD COLUMN IF NOT EXISTS "Kleur Curly Girl conditioner" TEXT,
ADD COLUMN IF NOT EXISTS "Kleur Curly Girl mask" TEXT,
ADD COLUMN IF NOT EXISTS "Kleur Mannen shampoo" TEXT,
ADD COLUMN IF NOT EXISTS "Kleur Haarlak" TEXT,
ADD COLUMN IF NOT EXISTS "Kleur Mousse" TEXT,
ADD COLUMN IF NOT EXISTS "Kleur Droogshampoo" TEXT,
ADD COLUMN IF NOT EXISTS "Kleur Gel" TEXT,
ADD COLUMN IF NOT EXISTS "Kleur Clay Paste" TEXT,
ADD COLUMN IF NOT EXISTS "Kleur Fiber Paste" TEXT,
ADD COLUMN IF NOT EXISTS "Kleur Cream Paste" TEXT,
ADD COLUMN IF NOT EXISTS "Kleur Haarserum" TEXT;

-- JSON columns for custom selections
ALTER TABLE form_submissions
ADD COLUMN IF NOT EXISTS "no_yellow_claims" JSONB,
ADD COLUMN IF NOT EXISTS "no_yellow_ingredients" JSONB,
ADD COLUMN IF NOT EXISTS "repair_ingredients" JSONB,
ADD COLUMN IF NOT EXISTS "color_ingredients" JSONB,
ADD COLUMN IF NOT EXISTS "color_claims" JSONB,
ADD COLUMN IF NOT EXISTS "curly_girl_ingredients" JSONB,
ADD COLUMN IF NOT EXISTS "curly_girl_claims" JSONB,
ADD COLUMN IF NOT EXISTS "mannen_claims" JSONB,
ADD COLUMN IF NOT EXISTS "haarserum_claims" JSONB,
ADD COLUMN IF NOT EXISTS "styling_claims" JSONB,
ADD COLUMN IF NOT EXISTS "styling_products_ingredients" JSONB;

-- Registration and Shopify columns (Slide 57-58)
ALTER TABLE form_submissions
ADD COLUMN IF NOT EXISTS "ShopifyCustomerId" TEXT,
ADD COLUMN IF NOT EXISTS "ShopifyRegistrationComplete" BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS "IsShopifyCustomer" BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS "IsExistingUser" BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS "ProcessCompleted" BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS "ProcessCompletedAt" TIMESTAMP WITH TIME ZONE;

-- Add index for performance
CREATE INDEX IF NOT EXISTS idx_form_submissions_shopify_customer_id ON form_submissions("ShopifyCustomerId");
CREATE INDEX IF NOT EXISTS idx_form_submissions_process_completed ON form_submissions("ProcessCompleted");