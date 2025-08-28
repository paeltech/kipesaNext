-- Complete Income Frequency and Calculation Enhancement Migration
-- This migration provides comprehensive income calculation features including:
-- - Daily, weekly, monthly, yearly, and once-off frequencies
-- - Computed monthly amounts with automatic triggers
-- - Month-specific income calculations
-- - Performance optimizations and views

-- ============================================================================
-- FREQUENCY ENHANCEMENTS
-- ============================================================================

-- Update frequency constraint to include all supported frequencies
ALTER TABLE income_sources DROP CONSTRAINT IF EXISTS income_sources_frequency_check;
ALTER TABLE income_sources ADD CONSTRAINT income_sources_frequency_check 
  CHECK (frequency IN ('daily', 'weekly', 'monthly', 'yearly', 'once-off'));

-- Add month field for once-off incomes
ALTER TABLE income_sources ADD COLUMN IF NOT EXISTS income_month TEXT;

-- Add computed_monthly_amount column for caching calculated values
ALTER TABLE income_sources ADD COLUMN IF NOT EXISTS computed_monthly_amount DECIMAL(15,2);

-- ============================================================================
-- CALCULATION FUNCTIONS
-- ============================================================================

-- Core function to calculate monthly income based on frequency
CREATE OR REPLACE FUNCTION calculate_monthly_income(
  amount DECIMAL(15,2),
  frequency TEXT
) RETURNS DECIMAL(15,2) AS $$
BEGIN
  CASE frequency
    WHEN 'daily' THEN
      RETURN amount * 30; -- Assume 30 days per month
    WHEN 'weekly' THEN
      RETURN amount * 4.33; -- 52 weeks / 12 months = 4.33 (more accurate)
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

-- Function to update computed monthly amounts for all income sources
CREATE OR REPLACE FUNCTION update_computed_monthly_amounts()
RETURNS TRIGGER AS $$
BEGIN
  -- Update computed_monthly_amount for the affected row
  NEW.computed_monthly_amount = calculate_monthly_income(NEW.amount, NEW.frequency);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function to get monthly income for a specific month (including once-off)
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

-- Function to get income breakdown by frequency for analytics
CREATE OR REPLACE FUNCTION get_income_breakdown_by_frequency(
  user_id_param UUID
) RETURNS TABLE(
  frequency TEXT,
  total_amount DECIMAL(15,2),
  monthly_equivalent DECIMAL(15,2),
  source_count BIGINT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    is.frequency,
    SUM(is.amount) as total_amount,
    SUM(is.computed_monthly_amount) as monthly_equivalent,
    COUNT(*) as source_count
  FROM income_sources is
  WHERE is.user_id = user_id_param 
    AND is.is_active = true
  GROUP BY is.frequency
  ORDER BY is.frequency;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- TRIGGERS AND AUTOMATION
-- ============================================================================

-- Create trigger to automatically update computed_monthly_amount
DROP TRIGGER IF EXISTS trigger_update_computed_monthly_amount ON income_sources;
CREATE TRIGGER trigger_update_computed_monthly_amount
  BEFORE INSERT OR UPDATE ON income_sources
  FOR EACH ROW EXECUTE FUNCTION update_computed_monthly_amounts();

-- ============================================================================
-- DATA INITIALIZATION
-- ============================================================================

-- Update existing records to have computed_monthly_amount
UPDATE income_sources 
SET computed_monthly_amount = calculate_monthly_income(amount, frequency)
WHERE computed_monthly_amount IS NULL;

-- ============================================================================
-- PERFORMANCE OPTIMIZATIONS
-- ============================================================================

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_income_sources_computed_monthly_amount 
ON income_sources(computed_monthly_amount);

CREATE INDEX IF NOT EXISTS idx_income_sources_frequency 
ON income_sources(frequency);

CREATE INDEX IF NOT EXISTS idx_income_sources_income_month 
ON income_sources(income_month);

-- ============================================================================
-- VIEWS FOR EASY ACCESS
-- ============================================================================

-- View for monthly income summary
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
      'computed_monthly_amount', computed_monthly_amount,
      'income_month', income_month
    )
  ) as income_sources
FROM income_sources 
WHERE is_active = true 
GROUP BY user_id;

-- View for frequency breakdown
CREATE OR REPLACE VIEW income_frequency_breakdown AS
SELECT 
  user_id,
  frequency,
  COUNT(*) as source_count,
  SUM(amount) as total_amount,
  SUM(computed_monthly_amount) as monthly_equivalent
FROM income_sources 
WHERE is_active = true 
GROUP BY user_id, frequency
ORDER BY user_id, frequency;

-- ============================================================================
-- PERMISSIONS
-- ============================================================================

-- Grant permissions to authenticated users
GRANT SELECT ON monthly_income_summary TO authenticated;
GRANT SELECT ON income_frequency_breakdown TO authenticated;
GRANT EXECUTE ON FUNCTION calculate_monthly_income(DECIMAL, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION update_computed_monthly_amounts() TO authenticated;
GRANT EXECUTE ON FUNCTION get_monthly_income_for_month(UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION get_income_breakdown_by_frequency(UUID) TO authenticated;

-- ============================================================================
-- MIGRATION COMPLETION
-- ============================================================================

-- Log successful migration
DO $$
BEGIN
  RAISE NOTICE 'Income frequency and calculation enhancement migration completed successfully!';
  RAISE NOTICE 'Features added:';
  RAISE NOTICE '- Daily, weekly, monthly, yearly, and once-off frequencies';
  RAISE NOTICE '- Automatic computed monthly amount calculations';
  RAISE NOTICE '- Month-specific income retrieval functions';
  RAISE NOTICE '- Performance optimized views and indexes';
  RAISE NOTICE '- Comprehensive income analytics functions';
END $$;
