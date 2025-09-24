-- =========================================
-- Versioned Form Submission Handler
-- =========================================
-- Integrates the new versioned questionnaire system with existing form submission flow

-- Function to handle form submissions with versioned questionnaires
CREATE OR REPLACE FUNCTION handle_versioned_submission(
  p_email TEXT,
  p_form_data JSONB
)
RETURNS TABLE (
  success BOOLEAN,
  questionnaire_id UUID,
  message TEXT
) AS $$
DECLARE
  v_client_id UUID;
  v_questionnaire_id UUID;
  v_latest_version_id UUID;
  v_question_key VARCHAR(255);
  v_question_value JSONB;
  v_mapping JSONB;
BEGIN
  -- Get or create client
  INSERT INTO clients (email, first_name, last_name, phone)
  VALUES (
    p_email, 
    p_form_data->>'firstName',
    p_form_data->>'lastName', 
    p_form_data->>'phone'
  )
  ON CONFLICT (email) DO UPDATE
  SET 
    first_name = EXCLUDED.first_name,
    last_name = EXCLUDED.last_name,
    phone = EXCLUDED.phone,
    updated_at = NOW()
  RETURNING id INTO v_client_id;

  -- Get latest active version
  SELECT id INTO v_latest_version_id
  FROM questionnaire_versions
  WHERE status = 'active'
  ORDER BY version_number DESC
  LIMIT 1;

  -- Get or create questionnaire instance for this client
  SELECT cq.id INTO v_questionnaire_id
  FROM client_questionnaires cq
  WHERE cq.client_id = v_client_id
  AND cq.version_id = v_latest_version_id
  AND cq.status = 'in_progress'
  LIMIT 1;

  IF v_questionnaire_id IS NULL THEN
    INSERT INTO client_questionnaires (client_id, version_id, status)
    VALUES (v_client_id, v_latest_version_id, 'in_progress')
    RETURNING id INTO v_questionnaire_id;
  END IF;

  -- Update last accessed time
  UPDATE client_questionnaires
  SET last_accessed_at = NOW()
  WHERE id = v_questionnaire_id;

  -- Process each form field and save as answer
  -- Map form fields to question keys using question_definitions
  FOR v_question_key, v_mapping IN
    SELECT qd.question_key, qd.mapping_meta
    FROM question_definitions qd
    JOIN version_questions vq ON vq.question_key = qd.question_key
    WHERE vq.version_id = v_latest_version_id
    AND vq.active = true
  LOOP
    -- Extract the form field name from mapping_meta
    v_question_value := NULL;
    
    -- Try to get value from form data using different possible field names
    IF v_mapping->>'dbField' IS NOT NULL THEN
      -- Try camelCase version first
      CASE v_mapping->>'dbField'
        WHEN 'style' THEN v_question_value := p_form_data->'style';
        WHEN 'elegant_style' THEN v_question_value := p_form_data->'elegantStyle';
        WHEN 'modern_style' THEN v_question_value := p_form_data->'modernStyle';
        WHEN 'color_scheme' THEN v_question_value := p_form_data->'colorScheme';
        WHEN 'final_color_choice' THEN v_question_value := p_form_data->'finalColorChoice';
        WHEN 'color_palette' THEN v_question_value := p_form_data->'colorPalette';
        WHEN 'text_color' THEN v_question_value := p_form_data->'textColor';
        WHEN 'Icoon ja/nee' THEN v_question_value := p_form_data->'icoonJaNee';
        WHEN 'Icoon' THEN v_question_value := p_form_data->'iconChoice';
        WHEN 'Met/zonder claim' THEN v_question_value := p_form_data->'metZonderClaim';
        WHEN 'ingredients' THEN v_question_value := p_form_data->'ingredients';
        WHEN 'email' THEN v_question_value := p_form_data->'email';
        WHEN 'first_name' THEN v_question_value := p_form_data->'firstName';
        WHEN 'last_name' THEN v_question_value := p_form_data->'lastName';
        WHEN 'phone' THEN v_question_value := p_form_data->'phone';
        ELSE NULL;
      END CASE;
    END IF;

    -- Save answer if value exists
    IF v_question_value IS NOT NULL THEN
      INSERT INTO answers (
        client_questionnaire_id,
        question_key,
        value,
        status
      )
      VALUES (
        v_questionnaire_id,
        v_question_key,
        v_question_value,
        'completed'
      )
      ON CONFLICT (client_questionnaire_id, question_key) 
      DO UPDATE SET
        value = EXCLUDED.value,
        status = EXCLUDED.status,
        updated_at = NOW()
      WHERE answers.status != 'frozen'; -- Don't update frozen answers
    END IF;
  END LOOP;

  -- Also save to legacy form_submissions table for backward compatibility
  PERFORM handle_form_submission(
    p_email,
    p_form_data->>'firstName',
    p_form_data->>'lastName',
    p_form_data->>'phone',
    p_form_data,
    1 -- schema version
  );

  RETURN QUERY SELECT 
    true AS success,
    v_questionnaire_id AS questionnaire_id,
    'Submission saved successfully' AS message;

EXCEPTION WHEN OTHERS THEN
  RETURN QUERY SELECT 
    false AS success,
    NULL::UUID AS questionnaire_id,
    SQLERRM AS message;
END;
$$ LANGUAGE plpgsql;

-- Function to get missing questions for a client
CREATE OR REPLACE FUNCTION get_missing_questions(p_client_id UUID)
RETURNS TABLE (
  question_key VARCHAR(255),
  ui_step_id VARCHAR(255),
  data_type TEXT,
  required BOOLEAN,
  position INTEGER
) AS $$
BEGIN
  RETURN QUERY
  WITH current_questionnaire AS (
    SELECT cq.id, cq.version_id
    FROM client_questionnaires cq
    WHERE cq.client_id = p_client_id
    AND cq.status = 'in_progress'
    ORDER BY cq.created_at DESC
    LIMIT 1
  )
  SELECT 
    vq.question_key,
    qd.ui_step_id,
    qd.data_type,
    vq.required,
    vq.position
  FROM version_questions vq
  JOIN question_definitions qd ON qd.question_key = vq.question_key
  LEFT JOIN answers a ON (
    a.question_key = vq.question_key 
    AND a.client_questionnaire_id = (SELECT id FROM current_questionnaire)
  )
  WHERE vq.version_id = (SELECT version_id FROM current_questionnaire)
  AND vq.active = true
  AND a.id IS NULL
  ORDER BY vq.position;
END;
$$ LANGUAGE plpgsql;

-- Function to get all answered questions for read-only display
CREATE OR REPLACE FUNCTION get_answered_questions(p_client_id UUID)
RETURNS TABLE (
  question_key VARCHAR(255),
  ui_step_id VARCHAR(255),
  value JSONB,
  status TEXT,
  answered_at TIMESTAMP WITH TIME ZONE
) AS $$
BEGIN
  RETURN QUERY
  WITH current_questionnaire AS (
    SELECT cq.id
    FROM client_questionnaires cq
    WHERE cq.client_id = p_client_id
    ORDER BY cq.created_at DESC
    LIMIT 1
  )
  SELECT 
    a.question_key,
    qd.ui_step_id,
    a.value,
    a.status,
    a.answered_at
  FROM answers a
  JOIN question_definitions qd ON qd.question_key = a.question_key
  WHERE a.client_questionnaire_id = (SELECT id FROM current_questionnaire)
  ORDER BY a.answered_at;
END;
$$ LANGUAGE plpgsql;

-- Function to check if client can continue questionnaire
CREATE OR REPLACE FUNCTION can_continue_questionnaire(p_email TEXT)
RETURNS TABLE (
  can_continue BOOLEAN,
  questionnaire_id UUID,
  missing_count INTEGER,
  next_step VARCHAR(255)
) AS $$
DECLARE
  v_client_id UUID;
BEGIN
  -- Get client ID
  SELECT id INTO v_client_id
  FROM clients
  WHERE email = p_email
  LIMIT 1;

  IF v_client_id IS NULL THEN
    RETURN QUERY SELECT 
      false AS can_continue,
      NULL::UUID AS questionnaire_id,
      0 AS missing_count,
      NULL::VARCHAR(255) AS next_step;
    RETURN;
  END IF;

  -- Check if upgrade is needed and get progress
  PERFORM upgrade_client_to_latest(v_client_id);

  -- Return progress info
  RETURN QUERY
  SELECT 
    CASE WHEN cp.missing_questions > 0 THEN true ELSE false END,
    cp.questionnaire_id,
    cp.missing_questions,
    cp.next_missing_step
  FROM get_client_progress(v_client_id) cp;
END;
$$ LANGUAGE plpgsql;

-- =========================================
-- SAMPLE VERSION 2 WITH NEW QUESTIONS
-- =========================================
-- This demonstrates how to add a new version with additional questions

-- Prepare Version 2 (uncomment when ready to test)
/*
INSERT INTO questionnaire_versions (version_number, status, published_at, notes)
VALUES (2, 'active', NOW(), 'Added product packaging and sustainability questions');

-- Add new question definitions
INSERT INTO question_definitions (question_key, data_type, ui_step_id, description)
VALUES 
  ('packaging_material', 'string', 'packaging-material', 'Choose packaging material preference'),
  ('packaging_size', 'string', 'packaging-size', 'Select packaging size options'),
  ('eco_friendly', 'boolean', 'sustainability', 'Eco-friendly preferences'),
  ('recycling_info', 'boolean', 'sustainability', 'Include recycling information');

-- Link ALL questions to Version 2 (existing + new)
INSERT INTO version_questions (version_id, question_key, required, position)
SELECT 
  (SELECT id FROM questionnaire_versions WHERE version_number = 2),
  question_key,
  true,
  ROW_NUMBER() OVER (ORDER BY 
    CASE 
      WHEN question_key IN ('packaging_material', 'packaging_size') THEN 20
      WHEN question_key IN ('eco_friendly', 'recycling_info') THEN 21
      ELSE 1
    END,
    question_key
  )
FROM question_definitions;

-- Deactivate Version 1
UPDATE questionnaire_versions 
SET status = 'deprecated' 
WHERE version_number = 1;
*/

COMMENT ON FUNCTION handle_versioned_submission IS 'Handles form submissions with the versioned questionnaire system';
COMMENT ON FUNCTION get_missing_questions IS 'Returns all unanswered questions for a client';
COMMENT ON FUNCTION get_answered_questions IS 'Returns all answered questions for read-only display';
COMMENT ON FUNCTION can_continue_questionnaire IS 'Checks if client has missing questions to continue';