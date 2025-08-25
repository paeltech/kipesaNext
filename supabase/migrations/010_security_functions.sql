-- Security and validation functions

-- Function to validate financial account ownership
CREATE OR REPLACE FUNCTION validate_account_ownership(account_uuid UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM financial_accounts 
    WHERE id = account_uuid 
    AND user_id = auth.uid() 
    AND is_active = true
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to validate budget ownership
CREATE OR REPLACE FUNCTION validate_budget_ownership(budget_uuid UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM monthly_budgets 
    WHERE id = budget_uuid 
    AND user_id = auth.uid() 
    AND is_active = true
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to validate expense amount limits
CREATE OR REPLACE FUNCTION validate_expense_amount(amount DECIMAL)
RETURNS BOOLEAN AS $$
BEGIN
  -- Prevent extremely large expense amounts (adjust limit as needed)
  RETURN amount > 0 AND amount <= 10000000; -- 10 million limit
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to validate date ranges
CREATE OR REPLACE FUNCTION validate_date_range(start_date DATE, end_date DATE)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN start_date <= end_date AND start_date >= '2020-01-01' AND end_date <= CURRENT_DATE + INTERVAL '1 year';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check user's data access permissions
CREATE OR REPLACE FUNCTION check_user_data_access(target_user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  -- Users can only access their own data
  RETURN auth.uid() = target_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to log sensitive operations
CREATE OR REPLACE FUNCTION log_sensitive_operation(
  operation_type TEXT,
  table_name TEXT,
  record_id UUID,
  details JSONB DEFAULT NULL
)
RETURNS VOID AS $$
BEGIN
  -- Insert into audit log (create table if needed)
  INSERT INTO audit_log (
    user_id,
    operation_type,
    table_name,
    record_id,
    details,
    timestamp
  ) VALUES (
    auth.uid(),
    operation_type,
    table_name,
    record_id,
    details,
    NOW()
  );
EXCEPTION
  WHEN undefined_table THEN
    -- Create audit log table if it doesn't exist
    CREATE TABLE IF NOT EXISTS audit_log (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID REFERENCES auth.users(id),
      operation_type TEXT NOT NULL,
      table_name TEXT NOT NULL,
      record_id UUID,
      details JSONB,
      timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );
    
    -- Retry the insert
    INSERT INTO audit_log (
      user_id,
      operation_type,
      table_name,
      record_id,
      details,
      timestamp
    ) VALUES (
      auth.uid(),
      operation_type,
      table_name,
      record_id,
      details,
      NOW()
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permissions to authenticated users
GRANT EXECUTE ON FUNCTION validate_account_ownership TO authenticated;
GRANT EXECUTE ON FUNCTION validate_budget_ownership TO authenticated;
GRANT EXECUTE ON FUNCTION validate_expense_amount TO authenticated;
GRANT EXECUTE ON FUNCTION validate_date_range TO authenticated;
GRANT EXECUTE ON FUNCTION check_user_data_access TO authenticated;
GRANT EXECUTE ON FUNCTION log_sensitive_operation TO authenticated;
