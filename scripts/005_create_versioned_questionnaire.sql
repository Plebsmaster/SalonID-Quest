-- =========================================
-- Versioned Questionnaire System
-- =========================================
-- This schema enables unlimited questionnaire expansion with:
-- - Version tracking for questionnaire iterations
-- - Question-centric design for flexibility
-- - Answer freezing for data integrity
-- - Incremental completion for missing questions
-- - Complete backward compatibility

-- =========================================
-- 1. QUESTIONNAIRE VERSIONS TABLE
-- =========================================
-- Tracks different versions of the questionnaire (v1, v2, v3, etc.)
CREATE TABLE IF NOT EXISTS questionnaire_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  version_number INTEGER UNIQUE NOT NULL,
  status TEXT CHECK (status IN ('active', 'deprecated', 'draft')) DEFAULT 'draft',
  published_at TIMESTAMP WITH TIME ZONE,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for quick version lookups
CREATE INDEX idx_questionnaire_versions_status ON questionnaire_versions(status);
CREATE INDEX idx_questionnaire_versions_number ON questionnaire_versions(version_number);

-- =========================================
-- 2. QUESTION DEFINITIONS TABLE
-- =========================================
-- Master list of all possible questions with stable keys
CREATE TABLE IF NOT EXISTS question_definitions (
  question_key VARCHAR(255) PRIMARY KEY, -- e.g., 'style_selection', 'color_scheme'
  data_type TEXT CHECK (data_type IN ('string', 'boolean', 'array', 'object', 'number')) DEFAULT 'string',
  ui_step_id VARCHAR(255), -- Maps to current step IDs like 'style-selection', 'elegant-styles'
  validation_json JSONB DEFAULT '{}', -- Zod schema or validation rules
  mapping_meta JSONB DEFAULT '{}', -- Maps to field-mappings for backward compatibility
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index for UI mapping
CREATE INDEX idx_question_definitions_step ON question_definitions(ui_step_id);

-- =========================================
-- 3. VERSION QUESTIONS TABLE
-- =========================================
-- Links questions to specific questionnaire versions
CREATE TABLE IF NOT EXISTS version_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  version_id UUID REFERENCES questionnaire_versions(id) ON DELETE CASCADE,
  question_key VARCHAR(255) REFERENCES question_definitions(question_key),
  required BOOLEAN DEFAULT false,
  position INTEGER NOT NULL, -- Order within the version
  active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(version_id, question_key)
);

-- Indexes for efficient queries
CREATE INDEX idx_version_questions_version ON version_questions(version_id);
CREATE INDEX idx_version_questions_position ON version_questions(version_id, position);

-- =========================================
-- 4. CLIENT QUESTIONNAIRES TABLE
-- =========================================
-- Tracks each client's questionnaire instance
CREATE TABLE IF NOT EXISTS client_questionnaires (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID REFERENCES clients(id) ON DELETE CASCADE,
  version_id UUID REFERENCES questionnaire_versions(id),
  status TEXT CHECK (status IN ('in_progress', 'frozen', 'completed')) DEFAULT 'in_progress',
  locked_at TIMESTAMP WITH TIME ZONE,
  started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  completed_at TIMESTAMP WITH TIME ZONE,
  last_accessed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for client and status queries
CREATE INDEX idx_client_questionnaires_client ON client_questionnaires(client_id);
CREATE INDEX idx_client_questionnaires_status ON client_questionnaires(status);
CREATE INDEX idx_client_questionnaires_version ON client_questionnaires(version_id);

-- =========================================
-- 5. ANSWERS TABLE
-- =========================================
-- Stores individual answers for each question
CREATE TABLE IF NOT EXISTS answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_questionnaire_id UUID REFERENCES client_questionnaires(id) ON DELETE CASCADE,
  question_key VARCHAR(255) REFERENCES question_definitions(question_key),
  value JSONB NOT NULL, -- Flexible storage for any data type
  status TEXT CHECK (status IN ('draft', 'completed', 'frozen')) DEFAULT 'draft',
  answered_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  frozen_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(client_questionnaire_id, question_key)
);

-- Indexes for efficient answer retrieval
CREATE INDEX idx_answers_questionnaire ON answers(client_questionnaire_id);
CREATE INDEX idx_answers_question ON answers(question_key);
CREATE INDEX idx_answers_status ON answers(status);

-- =========================================
-- 6. MIGRATION MAP TABLE (Optional)
-- =========================================
-- Maps old question keys to new ones for seamless upgrades
CREATE TABLE IF NOT EXISTS question_migrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  old_key VARCHAR(255) NOT NULL,
  new_key VARCHAR(255) NOT NULL,
  transform_function TEXT, -- Optional JS/SQL function for data transformation
  from_version INTEGER,
  to_version INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(old_key, new_key, from_version, to_version)
);

-- =========================================
-- ROW LEVEL SECURITY POLICIES
-- =========================================

-- Enable RLS on all tables
ALTER TABLE questionnaire_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE question_definitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE version_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE client_questionnaires ENABLE ROW LEVEL SECURITY;
ALTER TABLE answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE question_migrations ENABLE ROW LEVEL SECURITY;

-- Questionnaire versions: Public read access
CREATE POLICY "Public can view published versions" ON questionnaire_versions
  FOR SELECT 
  USING (status IN ('active', 'deprecated'));

-- Question definitions: Public read access
CREATE POLICY "Public can view question definitions" ON question_definitions
  FOR SELECT 
  USING (true);

-- Version questions: Public read access
CREATE POLICY "Public can view version questions" ON version_questions
  FOR SELECT 
  USING (true);

-- Client questionnaires: Clients can only see their own
CREATE POLICY "Clients can view own questionnaires" ON client_questionnaires
  FOR SELECT 
  USING (true); -- Will be refined with auth context

CREATE POLICY "Service role can manage questionnaires" ON client_questionnaires
  FOR ALL 
  USING (true);

-- Answers: Prevent updates when questionnaire is frozen
CREATE POLICY "Can view answers" ON answers
  FOR SELECT
  USING (true); -- Will be refined with auth context

CREATE POLICY "Can insert answers when not frozen" ON answers
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM client_questionnaires cq
      WHERE cq.id = client_questionnaire_id
      AND cq.status = 'in_progress'
    )
  );

CREATE POLICY "Can update answers when not frozen" ON answers
  FOR UPDATE
  USING (
    status != 'frozen' AND
    EXISTS (
      SELECT 1 FROM client_questionnaires cq
      WHERE cq.id = client_questionnaire_id
      AND cq.status = 'in_progress'
    )
  );

CREATE POLICY "Service role can manage answers" ON answers
  FOR ALL 
  USING (true);

-- =========================================
-- HELPER FUNCTIONS
-- =========================================

-- Function to get client's progress
CREATE OR REPLACE FUNCTION get_client_progress(p_client_id UUID)
RETURNS TABLE (
  questionnaire_id UUID,
  version_number INTEGER,
  status TEXT,
  total_questions INTEGER,
  answered_questions INTEGER,
  missing_questions INTEGER,
  next_missing_step VARCHAR(255),
  progress_percentage NUMERIC
) AS $$
BEGIN
  RETURN QUERY
  WITH current_questionnaire AS (
    SELECT cq.id, cq.version_id, cq.status
    FROM client_questionnaires cq
    WHERE cq.client_id = p_client_id
    ORDER BY cq.created_at DESC
    LIMIT 1
  ),
  version_info AS (
    SELECT qv.version_number
    FROM questionnaire_versions qv
    JOIN current_questionnaire cq ON qv.id = cq.version_id
  ),
  question_counts AS (
    SELECT 
      COUNT(DISTINCT vq.question_key) AS total,
      COUNT(DISTINCT a.question_key) AS answered
    FROM version_questions vq
    LEFT JOIN answers a ON (
      a.question_key = vq.question_key 
      AND a.client_questionnaire_id = (SELECT id FROM current_questionnaire)
    )
    WHERE vq.version_id = (SELECT version_id FROM current_questionnaire)
    AND vq.active = true
    AND vq.required = true
  ),
  next_missing AS (
    SELECT MIN(qd.ui_step_id) AS next_step
    FROM version_questions vq
    JOIN question_definitions qd ON qd.question_key = vq.question_key
    LEFT JOIN answers a ON (
      a.question_key = vq.question_key 
      AND a.client_questionnaire_id = (SELECT id FROM current_questionnaire)
    )
    WHERE vq.version_id = (SELECT version_id FROM current_questionnaire)
    AND vq.active = true
    AND vq.required = true
    AND a.id IS NULL
  )
  SELECT 
    cq.id,
    vi.version_number,
    cq.status,
    qc.total,
    qc.answered,
    qc.total - qc.answered,
    nm.next_step,
    CASE 
      WHEN qc.total > 0 THEN ROUND((qc.answered::NUMERIC / qc.total::NUMERIC) * 100, 2)
      ELSE 100
    END
  FROM current_questionnaire cq
  CROSS JOIN version_info vi
  CROSS JOIN question_counts qc
  CROSS JOIN next_missing nm;
END;
$$ LANGUAGE plpgsql;

-- Function to upgrade client to latest version
CREATE OR REPLACE FUNCTION upgrade_client_to_latest(p_client_id UUID)
RETURNS TABLE (
  new_questionnaire_id UUID,
  previous_version INTEGER,
  new_version INTEGER,
  migrated_answers INTEGER,
  missing_questions INTEGER
) AS $$
DECLARE
  v_latest_version_id UUID;
  v_latest_version_number INTEGER;
  v_current_questionnaire_id UUID;
  v_current_version_id UUID;
  v_current_version_number INTEGER;
  v_new_questionnaire_id UUID;
  v_migrated_count INTEGER := 0;
  v_missing_count INTEGER := 0;
BEGIN
  -- Get latest active version
  SELECT id, version_number INTO v_latest_version_id, v_latest_version_number
  FROM questionnaire_versions
  WHERE status = 'active'
  ORDER BY version_number DESC
  LIMIT 1;

  -- Get current questionnaire
  SELECT cq.id, cq.version_id, qv.version_number 
  INTO v_current_questionnaire_id, v_current_version_id, v_current_version_number
  FROM client_questionnaires cq
  JOIN questionnaire_versions qv ON qv.id = cq.version_id
  WHERE cq.client_id = p_client_id
  ORDER BY cq.created_at DESC
  LIMIT 1;

  -- Check if upgrade needed
  IF v_latest_version_number <= v_current_version_number THEN
    RETURN QUERY SELECT 
      v_current_questionnaire_id,
      v_current_version_number,
      v_current_version_number,
      0,
      0;
    RETURN;
  END IF;

  -- Create new questionnaire instance
  INSERT INTO client_questionnaires (client_id, version_id, status)
  VALUES (p_client_id, v_latest_version_id, 'in_progress')
  RETURNING id INTO v_new_questionnaire_id;

  -- Migrate existing answers to new questionnaire
  INSERT INTO answers (client_questionnaire_id, question_key, value, status, answered_at)
  SELECT 
    v_new_questionnaire_id,
    a.question_key,
    a.value,
    a.status,
    a.answered_at
  FROM answers a
  WHERE a.client_questionnaire_id = v_current_questionnaire_id
  AND EXISTS (
    SELECT 1 FROM version_questions vq
    WHERE vq.version_id = v_latest_version_id
    AND vq.question_key = a.question_key
  );

  GET DIAGNOSTICS v_migrated_count = ROW_COUNT;

  -- Count missing questions
  SELECT COUNT(*) INTO v_missing_count
  FROM version_questions vq
  LEFT JOIN answers a ON (
    a.question_key = vq.question_key 
    AND a.client_questionnaire_id = v_new_questionnaire_id
  )
  WHERE vq.version_id = v_latest_version_id
  AND vq.required = true
  AND a.id IS NULL;

  RETURN QUERY SELECT 
    v_new_questionnaire_id,
    v_current_version_number,
    v_latest_version_number,
    v_migrated_count,
    v_missing_count;
END;
$$ LANGUAGE plpgsql;

-- Function to freeze questionnaire answers
CREATE OR REPLACE FUNCTION freeze_questionnaire(p_questionnaire_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  -- Update questionnaire status
  UPDATE client_questionnaires
  SET status = 'frozen', locked_at = NOW()
  WHERE id = p_questionnaire_id
  AND status = 'in_progress';

  -- Freeze all answers
  UPDATE answers
  SET status = 'frozen', frozen_at = NOW()
  WHERE client_questionnaire_id = p_questionnaire_id
  AND status != 'frozen';

  RETURN true;
END;
$$ LANGUAGE plpgsql;

-- =========================================
-- INITIAL DATA SEED
-- =========================================

-- Insert Version 1 (current questionnaire structure)
INSERT INTO questionnaire_versions (version_number, status, published_at, notes)
VALUES (1, 'active', NOW(), 'Initial questionnaire version with all current slides')
ON CONFLICT (version_number) DO NOTHING;

-- Insert question definitions for existing form fields
-- This maps to your current form structure with proper formField mappings for future-proofing
INSERT INTO question_definitions (question_key, data_type, ui_step_id, description, mapping_meta)
VALUES 
  -- Style selections
  ('style_selection', 'string', 'style-selection', 'Choose between elegant or modern style', '{"dbField": "style", "formField": "style"}'),
  ('elegant_choice', 'string', 'elegant-styles', 'Select elegant style variant', '{"dbField": "elegant_style", "formField": "elegantStyle"}'),
  ('modern_choice', 'string', 'modern-styles', 'Select modern style variant', '{"dbField": "modern_style", "formField": "modernStyle"}'),
  ('style_variant', 'string', 'style-variant', 'Style variant selection', '{"dbField": "Template", "formField": "styleVariant"}'),
  ('variant_number', 'string', 'style-variant', 'Variant number', '{"dbField": "variant_number", "formField": "variantNumber"}'),
  ('selected_style_image', 'string', 'style-variant', 'Selected style image', '{"dbField": "selected_style_image", "formField": "selectedStyleImage"}'),
  
  -- Color selections for elegant flow
  ('color_scheme_elegant', 'string', 'slide6', 'Elegant color scheme', '{"dbField": "color_scheme", "formField": "colorScheme"}'),
  ('final_color_elegant', 'string', 'slide7', 'Elegant final color', '{"dbField": "final_color_choice", "formField": "finalColorChoice"}'),
  ('color_palette_elegant', 'string', 'slide8', 'Elegant color palette', '{"dbField": "color_palette", "formField": "colorPalette"}'),
  
  -- Color selections for modern flow  
  ('color_scheme_modern', 'string', 'slide16', 'Modern color scheme', '{"dbField": "color_scheme", "formField": "colorScheme"}'),
  ('final_color_modern', 'string', 'slide17', 'Modern final color', '{"dbField": "final_color_choice", "formField": "finalColorChoice"}'),
  ('color_palette_modern', 'string', 'slide18', 'Modern color palette', '{"dbField": "color_palette", "formField": "colorPalette"}'),
  
  -- Icon selections
  ('icon_choice', 'string', 'slide9', 'With or without icon', '{"dbField": "Icoon ja/nee", "formField": "icoonJaNee"}'),
  ('icon_selection', 'string', 'slide10', 'Select specific icon', '{"dbField": "Icoon", "formField": "iconChoice"}'),
  ('icon_choice_modern', 'string', 'slide19', 'Modern icon choice', '{"dbField": "Icoon ja/nee", "formField": "icoonJaNee"}'),
  ('icon_selection_modern', 'string', 'slide20', 'Modern icon selection', '{"dbField": "Icoon", "formField": "iconChoice"}'),
  
  -- Ingredients by product type
  ('ingredients_no_yellow', 'array', 'slide30', 'No Yellow ingredients', '{"dbField": "ingredients", "formField": "ingredients"}'),
  ('ingredients_repair', 'array', 'slide31', 'Repair ingredients', '{"dbField": "ingredients", "formField": "ingredients"}'),
  ('ingredients_color', 'array', 'slide32', 'Color ingredients', '{"dbField": "ingredients", "formField": "ingredients"}'),
  ('ingredients_curly_girl', 'array', 'slide33', 'Curly Girl ingredients', '{"dbField": "ingredients", "formField": "ingredients"}'),
  ('ingredients_mannen', 'array', 'slide34', 'Mannen ingredients', '{"dbField": "ingredients", "formField": "ingredients"}'),
  ('ingredients_haarserum', 'array', 'slide35', 'Haarserum ingredients', '{"dbField": "ingredients", "formField": "ingredients"}'),
  ('ingredients_styling', 'array', 'slide36', 'Styling ingredients', '{"dbField": "ingredients", "formField": "ingredients"}'),
  
  -- Product names
  ('product_name_no_yellow_shampoo', 'string', 'slide21', 'No Yellow Shampoo name', '{"dbField": "Naam No Yellow Shampoo", "formField": "productNames.noYellowShampoo"}'),
  ('product_name_no_yellow_conditioner', 'string', 'slide22', 'No Yellow Conditioner name', '{"dbField": "Naam No Yellow Conditioner", "formField": "productNames.noYellowConditioner"}'),
  ('product_name_repair_shampoo', 'string', 'slide23', 'Repair Shampoo name', '{"dbField": "Naam Repair Shampoo", "formField": "productNames.repairShampoo"}'),
  ('product_name_repair_conditioner', 'string', 'slide24', 'Repair Conditioner name', '{"dbField": "Naam Repair Conditioner", "formField": "productNames.repairConditioner"}'),
  ('product_name_repair_mask', 'string', 'slide25', 'Repair Mask name', '{"dbField": "Naam Repair Mask", "formField": "productNames.repairMask"}'),
  
  -- Claims
  ('claim_choice', 'string', 'slide37', 'With or without claim', '{"dbField": "Met/zonder claim", "formField": "metZonderClaim"}'),
  ('claims_no_yellow', 'array', 'slide39', 'No Yellow claims', '{"dbField": "claims_no_yellow", "formField": "claimsNoYellow"}'),
  ('claims_repair', 'array', 'slide40', 'Repair claims', '{"dbField": "claims_repair", "formField": "claimsRepair"}'),
  ('claims_color', 'array', 'slide41', 'Color claims', '{"dbField": "claims_color", "formField": "claimsColor"}'),
  ('claims_curly_girl', 'array', 'slide42', 'Curly Girl claims', '{"dbField": "claims_curly_girl", "formField": "claimsCurlyGirl"}'),
  ('claims_mannen', 'array', 'slide43', 'Mannen claims', '{"dbField": "claims_mannen", "formField": "claimsMannen"}'),
  ('claims_haarserum', 'array', 'slide44', 'Haarserum claims', '{"dbField": "claims_haarserum", "formField": "claimsHaarserum"}'),
  ('claims_styling', 'array', 'slide45', 'Styling claims', '{"dbField": "claims_styling", "formField": "claimsStyling"}'),
  
  -- Business information
  ('country_selection', 'string', 'slide46', 'Country selection', '{"dbField": "country", "formField": "country"}'),
  ('quote_inspiration', 'string', 'slide49', 'Inspirational quote', '{"dbField": "quote", "formField": "quote"}'),
  ('logo_brand_name', 'string', 'slide51', 'Logo and brand name', '{"dbField": "brand_name", "formField": "brandName"}'),
  ('brand_name', 'string', 'slide52', 'Brand name only', '{"dbField": "brand_name", "formField": "brandName"}'),
  ('logo_upload', 'string', 'slide53', 'Logo file upload', '{"dbField": "logo_url", "formField": "logoUrl"}'),
  ('qr_code', 'string', 'slide55', 'QR code configuration', '{"dbField": "qr_code", "formField": "qrCode"}'),
  
  -- Registration fields
  ('company_name', 'string', 'slide57', 'Company name', '{"dbField": "company", "formField": "company"}'),
  ('company_address', 'string', 'slide57', 'Company address', '{"dbField": "address", "formField": "address"}'),
  ('company_zip', 'string', 'slide57', 'Company postal code', '{"dbField": "postalCode", "formField": "postalCode"}'),
  ('company_city', 'string', 'slide57', 'Company city', '{"dbField": "city", "formField": "city"}'),
  ('kvk_number', 'string', 'slide57', 'KVK number', '{"dbField": "kvkNumber", "formField": "kvkNumber"}'),
  ('btw_number', 'string', 'slide57', 'BTW number', '{"dbField": "btwNumber", "formField": "btwNumber"}'),
  ('accepts_marketing', 'boolean', 'slide57', 'Accepts marketing', '{"dbField": "acceptsMarketing", "formField": "acceptsMarketing"}'),
  ('password', 'string', 'slide58', 'Account password', '{"dbField": "password", "formField": "password"}'),
  
  -- Client information
  ('client_email', 'string', 'email', 'Client email address', '{"dbField": "email", "formField": "email"}'),
  ('client_first_name', 'string', 'name-phone', 'First name', '{"dbField": "first_name", "formField": "firstName"}'),
  ('client_last_name', 'string', 'name-phone', 'Last name', '{"dbField": "last_name", "formField": "lastName"}'),
  ('client_phone', 'string', 'name-phone', 'Phone number', '{"dbField": "phone", "formField": "phone"}')
ON CONFLICT (question_key) DO NOTHING;

-- Link questions to Version 1
INSERT INTO version_questions (version_id, question_key, required, position)
SELECT 
  (SELECT id FROM questionnaire_versions WHERE version_number = 1),
  question_key,
  true, -- All required for v1
  ROW_NUMBER() OVER (ORDER BY 
    CASE ui_step_id
      WHEN 'style-selection' THEN 1
      WHEN 'elegant-styles' THEN 2
      WHEN 'modern-styles' THEN 3
      WHEN 'color-scheme' THEN 4
      WHEN 'final-color' THEN 5
      WHEN 'color-palette' THEN 6
      WHEN 'text-color' THEN 7
      WHEN 'icon-choice' THEN 8
      WHEN 'icon-selection' THEN 9
      WHEN 'claim-choice' THEN 10
      WHEN 'ingredients' THEN 11
      WHEN 'product-names' THEN 12
      WHEN 'email' THEN 13
      WHEN 'name-phone' THEN 14
      ELSE 99
    END
  ) as position
FROM question_definitions
ON CONFLICT (version_id, question_key) DO NOTHING;

-- =========================================
-- COMMENTS FOR CLARITY
-- =========================================
COMMENT ON TABLE questionnaire_versions IS 'Tracks different versions of the questionnaire for future expansion';
COMMENT ON TABLE question_definitions IS 'Master list of all possible questions with stable keys';
COMMENT ON TABLE version_questions IS 'Links questions to specific questionnaire versions';
COMMENT ON TABLE client_questionnaires IS 'Tracks each client''s questionnaire instance and progress';
COMMENT ON TABLE answers IS 'Stores individual answers with freeze protection';
COMMENT ON FUNCTION get_client_progress IS 'Returns detailed progress information for a client';
COMMENT ON FUNCTION upgrade_client_to_latest IS 'Upgrades client to latest questionnaire version';
COMMENT ON FUNCTION freeze_questionnaire IS 'Freezes all answers making them read-only';