-- Migration: Create Unified Transaction System
-- This replaces the fragmented expenses/bills/transactions with a unified approach

-- Create unified_transactions table
CREATE TABLE IF NOT EXISTS unified_transactions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  amount DECIMAL(15,2) NOT NULL,
  type VARCHAR(50) NOT NULL CHECK (type IN ('income', 'expense', 'transfer')),
  category VARCHAR(100) NOT NULL CHECK (category IN ('needs', 'wants', 'savings', 'miscellaneous')),
  subcategory VARCHAR(100),
  date DATE NOT NULL,
  frequency VARCHAR(50) NOT NULL DEFAULT 'one-time' CHECK (frequency IN ('one-time', 'daily', 'weekly', 'monthly', 'yearly')),
  budget_id UUID REFERENCES monthly_budgets(id) ON DELETE SET NULL,
  account_id UUID REFERENCES financial_accounts(id) ON DELETE SET NULL,
  is_budgeted BOOLEAN DEFAULT false,
  is_recurring BOOLEAN DEFAULT false,
  related_bill_id UUID REFERENCES bills(id) ON DELETE SET NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'completed' CHECK (status IN ('pending', 'completed', 'cancelled')),
  description TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_unified_transactions_user_id ON unified_transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_unified_transactions_date ON unified_transactions(date);
CREATE INDEX IF NOT EXISTS idx_unified_transactions_type ON unified_transactions(type);
CREATE INDEX IF NOT EXISTS idx_unified_transactions_category ON unified_transactions(category);
CREATE INDEX IF NOT EXISTS idx_unified_transactions_budget_id ON unified_transactions(budget_id);
CREATE INDEX IF NOT EXISTS idx_unified_transactions_account_id ON unified_transactions(account_id);
CREATE INDEX IF NOT EXISTS idx_unified_transactions_status ON unified_transactions(status);

-- Create RLS policies
ALTER TABLE unified_transactions ENABLE ROW LEVEL SECURITY;

-- Policy for users to see only their own transactions
CREATE POLICY "Users can view own unified transactions" ON unified_transactions
  FOR SELECT USING (auth.uid() = user_id);

-- Policy for users to insert their own transactions
CREATE POLICY "Users can insert own unified transactions" ON unified_transactions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Policy for users to update their own transactions
CREATE POLICY "Users can update own unified transactions" ON unified_transactions
  FOR UPDATE USING (auth.uid() = user_id);

-- Policy for users to delete their own transactions
CREATE POLICY "Users can delete own unified transactions" ON unified_transactions
  FOR DELETE USING (auth.uid() = user_id);

-- Create trigger for updated_at
CREATE OR REPLACE FUNCTION update_unified_transactions_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_unified_transactions_updated_at
  BEFORE UPDATE ON unified_transactions
  FOR EACH ROW
  EXECUTE FUNCTION update_unified_transactions_updated_at();

-- Create function to automatically update budget actual_spent
CREATE OR REPLACE FUNCTION update_budget_actual_spent()
RETURNS TRIGGER AS $$
BEGIN
  -- Update budget actual_spent when transaction is inserted/updated/deleted
  IF TG_OP = 'INSERT' OR TG_OP = 'UPDATE' THEN
    -- Update the budget's actual_spent
    UPDATE monthly_budgets 
    SET actual_spent = (
      SELECT COALESCE(SUM(amount), 0)
      FROM unified_transactions 
      WHERE budget_id = NEW.budget_id 
        AND type = 'expense' 
        AND status = 'completed'
    )
    WHERE id = NEW.budget_id;
    
    -- Update remaining_amount
    UPDATE monthly_budgets 
    SET remaining_amount = budgeted_amount - actual_spent
    WHERE id = NEW.budget_id;
  END IF;
  
  IF TG_OP = 'DELETE' THEN
    -- Update the budget's actual_spent when transaction is deleted
    UPDATE monthly_budgets 
    SET actual_spent = (
      SELECT COALESCE(SUM(amount), 0)
      FROM unified_transactions 
      WHERE budget_id = OLD.budget_id 
        AND type = 'expense' 
        AND status = 'completed'
    )
    WHERE id = OLD.budget_id;
    
    -- Update remaining_amount
    UPDATE monthly_budgets 
    SET remaining_amount = budgeted_amount - actual_spent
    WHERE id = OLD.budget_id;
  END IF;
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Create trigger for budget updates
CREATE TRIGGER trigger_update_budget_actual_spent
  AFTER INSERT OR UPDATE OR DELETE ON unified_transactions
  FOR EACH ROW
  EXECUTE FUNCTION update_budget_actual_spent();

-- Create function to automatically update account balances
CREATE OR REPLACE FUNCTION update_account_balance()
RETURNS TRIGGER AS $$
BEGIN
  -- Update account balance when transaction is inserted/updated/deleted
  IF TG_OP = 'INSERT' OR TG_OP = 'UPDATE' THEN
    -- Update the account's balance
    UPDATE financial_accounts 
    SET balance = (
      SELECT COALESCE(SUM(
        CASE 
          WHEN type = 'income' THEN amount
          WHEN type = 'expense' THEN -amount
          WHEN type = 'transfer' THEN 0
        END
      ), 0)
      FROM unified_transactions 
      WHERE account_id = NEW.account_id 
        AND status = 'completed'
    )
    WHERE id = NEW.account_id;
  END IF;
  
  IF TG_OP = 'DELETE' THEN
    -- Update the account's balance when transaction is deleted
    UPDATE financial_accounts 
    SET balance = (
      SELECT COALESCE(SUM(
        CASE 
          WHEN type = 'income' THEN amount
          WHEN type = 'expense' THEN -amount
          WHEN type = 'transfer' THEN 0
        END
      ), 0)
      FROM unified_transactions 
      WHERE account_id = OLD.account_id 
        AND status = 'completed'
    )
    WHERE id = OLD.account_id;
  END IF;
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Create trigger for account balance updates
CREATE TRIGGER trigger_update_account_balance
  AFTER INSERT OR UPDATE OR DELETE ON unified_transactions
  FOR EACH ROW
  EXECUTE FUNCTION update_account_balance();

-- Add new columns to monthly_budgets table
ALTER TABLE monthly_budgets 
ADD COLUMN IF NOT EXISTS actual_spent DECIMAL(15,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS remaining_amount DECIMAL(15,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- Create function to initialize actual_spent for existing budgets
CREATE OR REPLACE FUNCTION initialize_budget_actual_spent()
RETURNS void AS $$
BEGIN
  -- Initialize actual_spent for existing budgets based on current expenses
  UPDATE monthly_budgets 
  SET actual_spent = (
    SELECT COALESCE(SUM(amount), 0)
    FROM expenses 
    WHERE budget_id = monthly_budgets.id 
      AND is_active = true
  );
  
  -- Update remaining_amount
  UPDATE monthly_budgets 
  SET remaining_amount = budgeted_amount - actual_spent;
  
  -- Update last_updated
  UPDATE monthly_budgets 
  SET last_updated = NOW();
END;
$$ LANGUAGE plpgsql;

-- Execute initialization
SELECT initialize_budget_actual_spent();

-- Create view for comprehensive financial overview
CREATE OR REPLACE VIEW financial_overview AS
SELECT 
  u.id as user_id,
  u.full_name,
  -- Net worth calculation
  COALESCE(SUM(fa.balance), 0) as net_worth,
  -- Monthly income
  COALESCE(SUM(CASE 
    WHEN ut.type = 'income' 
    AND ut.date >= DATE_TRUNC('month', CURRENT_DATE)
    AND ut.date < DATE_TRUNC('month', CURRENT_DATE) + INTERVAL '1 month'
    THEN ut.amount 
    ELSE 0 
  END), 0) as monthly_income,
  -- Monthly expenses
  COALESCE(SUM(CASE 
    WHEN ut.type = 'expense' 
    AND ut.date >= DATE_TRUNC('month', CURRENT_DATE)
    AND ut.date < DATE_TRUNC('month', CURRENT_DATE) + INTERVAL '1 month'
    THEN ut.amount 
    ELSE 0 
  END), 0) as monthly_expenses,
  -- Budget status
  COUNT(DISTINCT mb.id) as total_budgets,
  COUNT(DISTINCT CASE WHEN mb.remaining_amount < 0 THEN mb.id END) as over_budget_count,
  -- Account summary
  COUNT(DISTINCT fa.id) as total_accounts,
  -- Recent activity
  MAX(ut.created_at) as last_transaction_date
FROM users_profile u
LEFT JOIN financial_accounts fa ON u.id = fa.user_id AND fa.is_active = true
LEFT JOIN unified_transactions ut ON u.id = ut.user_id AND ut.status = 'completed'
LEFT JOIN monthly_budgets mb ON u.id = mb.user_id AND mb.is_active = true
WHERE u.id = auth.uid()
GROUP BY u.id, u.full_name;

-- Grant permissions
GRANT SELECT ON financial_overview TO authenticated;
GRANT ALL ON unified_transactions TO authenticated;
