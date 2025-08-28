-- Add once-off income support
-- This migration adds once-off frequency and month field for one-time incomes

-- Add once-off to frequency constraint
ALTER TABLE income_sources DROP CONSTRAINT IF EXISTS income_sources_frequency_check;
ALTER TABLE income_sources ADD CONSTRAINT income_sources_frequency_check 
  CHECK (frequency IN ('daily', 'weekly', 'monthly', 'yearly', 'once-off'));

-- Add month field for once-off incomes
ALTER TABLE income_sources ADD COLUMN IF NOT EXISTS income_month TEXT;

-- Add computed_monthly_amount column if it doesn't exist
ALTER TABLE income_sources ADD COLUMN IF NOT EXISTS computed_monthly_amount DECIMAL(15,2);

-- Create a simple function to calculate monthly income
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
