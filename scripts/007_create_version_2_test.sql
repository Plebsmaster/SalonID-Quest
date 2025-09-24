-- =====================================================
-- Version 2 Test Script - Adding New Options for Testing
-- This script creates Version 2 of the questionnaire with
-- new ingredient and product name options to test the
-- "Continue Questionnaire" functionality
-- =====================================================

BEGIN;

-- Step 1: Create Version 2 of the questionnaire
INSERT INTO questionnaire_versions (version_number, created_at, active, description)
VALUES (2, NOW(), true, 'Version 2 - Added new test options for ingredients and product names')
ON CONFLICT (version_number) DO NOTHING;

-- Get the Version 2 ID
DO $$
DECLARE
  v_version_id UUID;
  v_position_offset INTEGER;
BEGIN
  -- Get Version 2 ID
  SELECT id INTO v_version_id 
  FROM questionnaire_versions 
  WHERE version_number = 2;

  -- Get the highest position from Version 1 to continue numbering
  SELECT COALESCE(MAX("position"), 0) INTO v_position_offset
  FROM version_questions vq
  WHERE vq.version_id = (SELECT id FROM questionnaire_versions WHERE version_number = 1);

  -- Step 2: Add new question definitions for the test options
  
  -- New ingredient questions for No Yellow products
  INSERT INTO question_definitions (question_key, ui_step_id, data_type, description, validation_rules)
  VALUES 
    -- New ingredients for testing
    ('kokosolie_no_yellow_shampoo', 'slide30', 'boolean', 'New test ingredient option: Kokosolie for No Yellow Shampoo', '{}'),
    ('keratine_no_yellow_shampoo', 'slide30', 'boolean', 'New test ingredient option: Keratine Complex for No Yellow Shampoo', '{}'),
    ('kokosolie_no_yellow_conditioner', 'slide30', 'boolean', 'New test ingredient option: Kokosolie for No Yellow Conditioner', '{}'),
    ('keratine_no_yellow_conditioner', 'slide30', 'boolean', 'New test ingredient option: Keratine Complex for No Yellow Conditioner', '{}'),
    
    -- New product name questions
    ('purple_shampoo_name', 'slide22', 'boolean', 'New test product name: Purple Shampoo', '{}'),
    ('platinum_shampoo_name', 'slide22', 'boolean', 'New test product name: Platinum Shampoo', '{}'),
    ('purple_conditioner_name', 'slide22', 'boolean', 'New test product name: Purple Conditioner', '{}'),
    ('platinum_conditioner_name', 'slide22', 'boolean', 'New test product name: Platinum Conditioner', '{}')
  ON CONFLICT (question_key) DO NOTHING;

  -- Step 3: Copy all Version 1 questions to Version 2
  INSERT INTO version_questions (version_id, question_key, required, "position", active)
  SELECT 
    v_version_id,
    question_key,
    required,
    "position",
    active
  FROM version_questions
  WHERE version_id = (SELECT id FROM questionnaire_versions WHERE version_number = 1)
  ON CONFLICT (version_id, question_key) DO NOTHING;

  -- Step 4: Add the new questions to Version 2 only (not in Version 1)
  INSERT INTO version_questions (version_id, question_key, required, "position", active)
  VALUES 
    -- New ingredient questions (added after all Version 1 questions)
    (v_version_id, 'kokosolie_no_yellow_shampoo', false, v_position_offset + 1, true),
    (v_version_id, 'keratine_no_yellow_shampoo', false, v_position_offset + 2, true),
    (v_version_id, 'kokosolie_no_yellow_conditioner', false, v_position_offset + 3, true),
    (v_version_id, 'keratine_no_yellow_conditioner', false, v_position_offset + 4, true),
    
    -- New product name questions
    (v_version_id, 'purple_shampoo_name', false, v_position_offset + 5, true),
    (v_version_id, 'platinum_shampoo_name', false, v_position_offset + 6, true),
    (v_version_id, 'purple_conditioner_name', false, v_position_offset + 7, true),
    (v_version_id, 'platinum_conditioner_name', false, v_position_offset + 8, true)
  ON CONFLICT (version_id, question_key) DO NOTHING;

  -- Step 5: Create migration mappings for the new questions
  -- These tell the system how the new questions map to the UI
  INSERT INTO question_migrations (from_version, to_version, question_key, migration_type, mapping_rules, created_at)
  VALUES 
    (1, 2, 'kokosolie_no_yellow_shampoo', 'new_question', 
     '{"ui_step": "slide30", "display_name": "Kokosolie voor No Yellow Shampoo"}', NOW()),
    (1, 2, 'keratine_no_yellow_shampoo', 'new_question', 
     '{"ui_step": "slide30", "display_name": "Keratine Complex voor No Yellow Shampoo"}', NOW()),
    (1, 2, 'kokosolie_no_yellow_conditioner', 'new_question', 
     '{"ui_step": "slide30", "display_name": "Kokosolie voor No Yellow Conditioner"}', NOW()),
    (1, 2, 'keratine_no_yellow_conditioner', 'new_question', 
     '{"ui_step": "slide30", "display_name": "Keratine Complex voor No Yellow Conditioner"}', NOW()),
     
    (1, 2, 'purple_shampoo_name', 'new_question', 
     '{"ui_step": "slide22", "display_name": "Purple Shampoo"}', NOW()),
    (1, 2, 'platinum_shampoo_name', 'new_question', 
     '{"ui_step": "slide22", "display_name": "Platinum Shampoo"}', NOW()),
    (1, 2, 'purple_conditioner_name', 'new_question', 
     '{"ui_step": "slide22", "display_name": "Purple Conditioner"}', NOW()),
    (1, 2, 'platinum_conditioner_name', 'new_question', 
     '{"ui_step": "slide22", "display_name": "Platinum Conditioner"}', NOW())
  ON CONFLICT DO NOTHING;

  RAISE NOTICE 'Version 2 created successfully with % new test questions', 8;
  
  -- Display statistics
  RAISE NOTICE 'Version 1 has % questions', 
    (SELECT COUNT(*) FROM version_questions WHERE version_id = (SELECT id FROM questionnaire_versions WHERE version_number = 1));
  RAISE NOTICE 'Version 2 has % questions (54 original + 8 new)', 
    (SELECT COUNT(*) FROM version_questions WHERE version_id = v_version_id);

END $$;

COMMIT;

-- =====================================================
-- TEST QUERIES - Run these after creating Version 2
-- =====================================================

-- Query 1: Check if Version 2 was created
SELECT version_number, description, active, 
       (SELECT COUNT(*) FROM version_questions vq WHERE vq.version_id = qv.id) as question_count
FROM questionnaire_versions qv
ORDER BY version_number;

-- Query 2: View the new questions added in Version 2
SELECT vq.question_key, qd.ui_step_id, qd.description, vq."position"
FROM version_questions vq
JOIN question_definitions qd ON qd.question_key = vq.question_key
WHERE vq.version_id = (SELECT id FROM questionnaire_versions WHERE version_number = 2)
  AND vq.question_key NOT IN (
    SELECT question_key FROM version_questions 
    WHERE version_id = (SELECT id FROM questionnaire_versions WHERE version_number = 1)
  )
ORDER BY vq."position";

-- Query 3: Test the upgrade function for a specific client
-- Replace 'test@example.com' with an actual client email
-- This simulates what happens when a user who completed Version 1 logs in
/*
SELECT * FROM can_continue_questionnaire('diluca@hairaction.nl');
*/