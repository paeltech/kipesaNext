-- Add once-off income features
-- This migration adds once-off frequency support and month field

-- Add once-off to the existing frequency constraint (only if not already present)
DO $$ 
BEGIN
  -- Check if 'once-off' is already in the constraint
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.check_constraints 
    WHERE constraint_name = 'income_sources_frequency_check' 
    AND check_clause LIKE '%once-off%'
  ) THEN
    -- Drop and recreate the constraint to include 'once-off'
    ALTER TABLE income_sources DROP CONSTRAINT IF EXISTS income_sources_frequency_check;
    ALTER TABLE income_sources ADD CONSTRAINT income_sources_frequency_check 
      CHECK (frequency IN ('daily', 'weekly', 'monthly', 'yearly', 'once-off'));
  END IF;
END $$;

-- Add month field for once-off incomes (only if not exists)
ALTER TABLE income_sources ADD COLUMN IF NOT EXISTS income_month TEXT;

-- Add computed_monthly_amount column if it doesn't exist
ALTER TABLE income_sources ADD COLUMN IF NOT EXISTS computed_monthly_amount DECIMAL(15,2);

-- Create or replace the calculate_monthly_income function to handle once-off
CREATE OR REPLACE FUNCTION calculate_monthly_income(
  amount DECIMAL(15,2),
  frequency TEXT
) RETURNS DECIMAL(15,2) AS $$
BEGIN
  CASE frequency
    WHEN 'daily' THEN
      RETURN amount * 30; -- Assume 30 days per month
    WHEN 'weekly' THEN
      RETURN amount * 4; -- 52 weeks / 12 months = 4.33
    WHEN 'monthly' THEN
      RETURN amount; -- Already monthly
    WHEN 'yearly' THEN
      RETURN amount / 12; -- Convert yearly to monthly
    WHEN 'once-off' THEN
      RETURN amount; -- Once-off amounts are only for their specific month
    ELSE
      RETURN amount; -- Default to original amount
  END CASE;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Update existing records to have computed_monthly_amount
UPDATE income_sources 
SET computed_monthly_amount = calculate_monthly_income(amount, frequency)
WHERE computed_monthly_amount IS NULL;

-- Create a function to get monthly income for a specific month
CREATE OR REPLACE FUNCTION get_monthly_income_for_month(
  user_id_param UUID,
  month_param TEXT
) RETURNS DECIMAL(15,2) AS $$
DECLARE
  total_income DECIMAL(15,2) := 0;
BEGIN
  -- Sum up recurring incomes (daily, weekly, monthly, yearly)
  SELECT COALESCE(SUM(computed_monthly_amount), 0)
  INTO total_income
  FROM income_sources 
  WHERE user_id = user_id_param 
    AND is_active = true 
    AND frequency IN ('daily', 'weekly', 'monthly', 'yearly');
  
  -- Add once-off incomes for the specific month
  SELECT COALESCE(total_income + SUM(amount), total_income)
  INTO total_income
  FROM income_sources 
  WHERE user_id = user_id_param 
    AND is_active = true 
    AND frequency = 'once-off' 
    AND income_month = month_param;
  
  RETURN total_income;
END;
$$ LANGUAGE plpgsql;

-- Grant permissions
GRANT EXECUTE ON FUNCTION calculate_monthly_income(DECIMAL, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION get_monthly_income_for_month(UUID, TEXT) TO authenticated;
