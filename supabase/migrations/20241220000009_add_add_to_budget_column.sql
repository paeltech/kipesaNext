-- Add missing add_to_budget column to bills table
-- This column exists in TypeScript types but was missing from the database migration

-- Add the add_to_budget column to bills table
ALTER TABLE bills 
ADD COLUMN IF NOT EXISTS add_to_budget BOOLEAN DEFAULT false;

-- Add comment explaining the column
COMMENT ON COLUMN bills.add_to_budget IS 'Whether this bill should be added to budget tracking';

-- Update existing bills to have add_to_budget = false by default
UPDATE bills 
SET add_to_budget = false 
WHERE add_to_budget IS NULL;

-- Make the column NOT NULL after setting default values
ALTER TABLE bills 
ALTER COLUMN add_to_budget SET NOT NULL;

-- Verify the column was added
SELECT 
  column_name, 
  data_type, 
  is_nullable, 
  column_default
FROM information_schema.columns 
WHERE table_name = 'bills' 
AND column_name = 'add_to_budget';
