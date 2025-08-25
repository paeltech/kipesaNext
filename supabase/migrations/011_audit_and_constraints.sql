-- Create audit log table
CREATE TABLE IF NOT EXISTS audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  operation_type TEXT NOT NULL,
  table_name TEXT NOT NULL,
  record_id UUID,
  details JSONB,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on audit log
ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;

-- Users can only view their own audit logs
CREATE POLICY "Users can view own audit logs" ON audit_log
  FOR SELECT USING (auth.uid() = user_id);

-- Add constraints for data validation
ALTER TABLE expenses ADD CONSTRAINT check_positive_amount CHECK (amount > 0);
ALTER TABLE expenses ADD CONSTRAINT check_reasonable_amount CHECK (amount <= 10000000);
ALTER TABLE expenses ADD CONSTRAINT check_valid_date CHECK (expense_date >= '2020-01-01' AND expense_date <= CURRENT_DATE + INTERVAL '1 year');

ALTER TABLE bills ADD CONSTRAINT check_positive_bill_amount CHECK (amount > 0);
ALTER TABLE bills ADD CONSTRAINT check_reasonable_bill_amount CHECK (amount <= 10000000);
ALTER TABLE bills ADD CONSTRAINT check_valid_due_date CHECK (due_date >= CURRENT_DATE - INTERVAL '1 year');

ALTER TABLE financial_accounts ADD CONSTRAINT check_reasonable_balance CHECK (balance >= -1000000 AND balance <= 100000000);

ALTER TABLE income_sources ADD CONSTRAINT check_positive_income CHECK (amount > 0);
ALTER TABLE income_sources ADD CONSTRAINT check_reasonable_income CHECK (amount <= 50000000);

ALTER TABLE monthly_budgets ADD CONSTRAINT check_positive_budget CHECK (budgeted_amount > 0);
ALTER TABLE monthly_budgets ADD CONSTRAINT check_reasonable_budget CHECK (budgeted_amount <= 10000000);

-- Add triggers for audit logging on sensitive operations
CREATE OR REPLACE FUNCTION audit_trigger_function()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    PERFORM log_sensitive_operation(TG_OP, TG_TABLE_NAME, OLD.id, row_to_json(OLD)::jsonb);
    RETURN OLD;
  ELSIF TG_OP = 'UPDATE' THEN
    PERFORM log_sensitive_operation(TG_OP, TG_TABLE_NAME, NEW.id, jsonb_build_object('old', row_to_json(OLD), 'new', row_to_json(NEW)));
    RETURN NEW;
  ELSIF TG_OP = 'INSERT' THEN
    PERFORM log_sensitive_operation(TG_OP, TG_TABLE_NAME, NEW.id, row_to_json(NEW)::jsonb);
    RETURN NEW;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create audit triggers for sensitive tables
CREATE TRIGGER audit_financial_accounts
  AFTER INSERT OR UPDATE OR DELETE ON financial_accounts
  FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

CREATE TRIGGER audit_expenses
  AFTER INSERT OR UPDATE OR DELETE ON expenses
  FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

CREATE TRIGGER audit_bills
  AFTER INSERT OR UPDATE OR DELETE ON bills
  FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

CREATE TRIGGER audit_income_sources
  AFTER INSERT OR UPDATE OR DELETE ON income_sources
  FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

-- Create indexes for audit log performance
CREATE INDEX idx_audit_log_user_id ON audit_log(user_id);
CREATE INDEX idx_audit_log_timestamp ON audit_log(timestamp);
CREATE INDEX idx_audit_log_table_name ON audit_log(table_name);
