# Versioned Questionnaire System - Setup Instructions

## Overview
The versioned questionnaire system has been built to allow unlimited expansion of your form with new questions. When you add new questions in the future, existing clients can continue from where they left off, answering only the new questions while their previous answers remain frozen and read-only.

## Database Migration Steps

### 1. Apply the Database Schema
Run these SQL scripts in your Supabase SQL editor in order:

```bash
# Step 1: Create the versioned questionnaire tables
scripts/005_create_versioned_questionnaire.sql

# Step 2: Create the submission handlers and functions
scripts/006_versioned_submission_handler.sql
```

### 2. Verify the Installation
After running the scripts, verify the tables exist:
- questionnaire_versions
- question_definitions  
- version_questions
- client_questionnaires
- answers
- question_migrations

## System Components

### Database Layer
- **Tables**: Versioned questionnaire structure with answer freezing
- **Functions**: Progress tracking, version upgrades, missing question detection
- **RLS Policies**: Prevent editing of frozen answers

### API Endpoints
- `GET /api/questionnaire/progress` - Get client progress and missing questions
- `POST /api/questionnaire/progress` - Check if client can continue
- `POST /api/questionnaire/upgrade` - Upgrade client to latest version
- `POST /api/questionnaire/submit` - Submit answers to versioned system

### React Components
- `useVersionedQuestionnaire` - Hook for managing questionnaire state
- `VersionedStepWrapper` - Component wrapper for read-only states
- `ContinueQuestionnaire` - Dashboard component with progress tracking
- `versioned-navigation` - Smart navigation that skips completed questions

### Configuration
- `versioned-steps.ts` - Question key mappings for all steps
- `versioned-navigation.tsx` - Navigation logic for skipping completed steps

## How It Works

### Initial Setup
1. Version 1 is created with all current questions
2. Questions are mapped to UI steps (slides)
3. Each question has a stable key that never changes

### Client Flow
1. Client starts questionnaire → creates `client_questionnaire` record
2. Answers are saved to the `answers` table
3. Progress is tracked in real-time
4. Dashboard shows "Continue Questionnaire" button if questions are missing

### Adding New Questions (Future)
When you want to add new questions:

1. Insert new question definitions:
```sql
INSERT INTO question_definitions (question_key, data_type, ui_step_id, description)
VALUES 
  ('packaging_material', 'string', 'packaging-material', 'Choose packaging material'),
  ('eco_friendly', 'boolean', 'sustainability', 'Eco-friendly preferences');
```

2. Create Version 2 and link questions:
```sql
-- Create new version
INSERT INTO questionnaire_versions (version_number, status, published_at)
VALUES (2, 'active', NOW());

-- Link ALL questions (existing + new) to Version 2
INSERT INTO version_questions (version_id, question_key, required, position)
SELECT 
  (SELECT id FROM questionnaire_versions WHERE version_number = 2),
  question_key,
  true,
  ROW_NUMBER() OVER (ORDER BY question_key)
FROM question_definitions;

-- Deactivate old version
UPDATE questionnaire_versions SET status = 'deprecated' WHERE version_number = 1;
```

3. Clients automatically see new questions:
- Existing answers are migrated to new version
- Only new questions appear as "missing"
- Dashboard shows "Continue Questionnaire" button
- Clients answer only the new questions

## Testing the System

### Test Client Progress
```javascript
// Check if client can continue
fetch('/api/questionnaire/progress?email=test@example.com')
  .then(res => res.json())
  .then(data => console.log(data));
```

### Test Version Upgrade
```javascript
// Upgrade to latest version
fetch('/api/questionnaire/upgrade', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: 'test@example.com' })
})
.then(res => res.json())
.then(data => console.log(data));
```

### Dashboard Integration
Add the Continue Questionnaire component to your dashboard:

```tsx
import { ContinueQuestionnaire } from '@/components/dashboard/continue-questionnaire'

function Dashboard({ userEmail }) {
  return (
    <div>
      <h1>Dashboard</h1>
      <ContinueQuestionnaire email={userEmail} />
    </div>
  )
}
```

## Key Features

### Answer Freezing
- Answers become read-only when marked as frozen
- RLS policies prevent editing frozen answers
- UI shows lock icon for frozen questions

### Smart Navigation
- Automatically skips completed questions
- Jumps to first missing question
- Shows progress percentage

### Version Management
- Seamless upgrades to new versions
- Backward compatibility maintained
- No data loss during upgrades

### Incremental Completion
- Clients complete only missing questions
- Previous answers preserved
- Progress tracked across sessions

## Benefits

✅ **Unlimited Expansion**: Add slides/questions anytime without planning ahead
✅ **No Data Migration**: Existing answers automatically carry forward
✅ **User-Friendly**: Clients don't repeat answered questions
✅ **Data Integrity**: Frozen answers can't be changed
✅ **Future-Proof**: System handles any questionnaire structure

## Troubleshooting

### If migrations fail
- Check that all referenced tables exist
- Verify foreign key constraints
- Review RLS policies

### If progress isn't tracking
- Ensure client exists in `clients` table
- Check questionnaire version is active
- Verify answers are being saved

### If navigation isn't working
- Check question key mappings in `versioned-steps.ts`
- Verify step IDs match UI components
- Review navigation logic

## Next Steps

1. Run the database migrations
2. Test with a sample client email
3. Verify progress tracking works
4. Add dashboard integration
5. Test adding new questions (Version 2)