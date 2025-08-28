-- Enhance income frequency and add computed monthly income calculation
-- This migration adds daily frequency and improves income calculations

-- First, update the frequency check constraint to include 'daily'
ALTER TABLE income_sources DROP CONSTRAINT IF EXISTS income_sources_frequency_check;
ALTER TABLE income_sources ADD CONSTRAINT income_sources_frequency_check 
  CHECK (frequency IN ('daily', 'weekly', 'monthly', 'yearly'));

-- Add a computed_monthly_amount column for caching calculated values
ALTER TABLE income_sources ADD COLUMN IF NOT EXISTS computed_monthly_amount DECIMAL(15,2);

-- Create a function to calculate monthly income based on frequency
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
    ELSE
      RETURN amount; -- Default to original amount
  END CASE;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Create a function to update computed monthly amounts for all income sources
CREATE OR REPLACE FUNCTION update_computed_monthly_amounts()
RETURNS TRIGGER AS $$
BEGIN
  -- Update computed_monthly_amount for the affected row
  NEW.computed_monthly_amount = calculate_monthly_income(NEW.amount, NEW.frequency);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically update computed_monthly_amount
DROP TRIGGER IF EXISTS trigger_update_computed_monthly_amount ON income_sources;
CREATE TRIGGER trigger_update_computed_monthly_amount
  BEFORE INSERT OR UPDATE ON income_sources
  FOR EACH ROW EXECUTE FUNCTION update_computed_monthly_amounts();

-- Update existing records to have computed_monthly_amount
UPDATE income_sources 
SET computed_monthly_amount = calculate_monthly_income(amount, frequency)
WHERE computed_monthly_amount IS NULL;

-- Create an index on computed_monthly_amount for better performance
CREATE INDEX IF NOT EXISTS idx_income_sources_computed_monthly_amount 
ON income_sources(computed_monthly_amount);

-- Create a view for easy access to computed monthly income
CREATE OR REPLACE VIEW monthly_income_summary AS
SELECT 
  user_id,
  SUM(computed_monthly_amount) as total_monthly_income,
  COUNT(*) as income_source_count,
  JSON_AGG(
    JSON_BUILD_OBJECT(
      'id', id,
      'source_name', source_name,
      'source_type', source_type,
      'amount', amount,
      'frequency', frequency,
      'computed_monthly_amount', computed_monthly_amount
    )
  ) as income_sources
FROM income_sources 
WHERE is_active = true 
GROUP BY user_id;

-- Grant permissions
GRANT SELECT ON monthly_income_summary TO authenticated;
GRANT EXECUTE ON FUNCTION calculate_monthly_income(DECIMAL, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION update_computed_monthly_amounts() TO authenticated;
