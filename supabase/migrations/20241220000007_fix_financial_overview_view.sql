-- Fix financial_overview view calculation issue
-- The current view has a JOIN problem causing incorrect net worth calculations

-- Drop the problematic view
DROP VIEW IF EXISTS financial_overview;

-- Recreate the view with correct JOIN logic
CREATE OR REPLACE VIEW financial_overview AS
WITH account_totals AS (
  -- Calculate net worth from account balances (separate from transactions)
  SELECT 
    user_id,
    COALESCE(SUM(balance), 0) as net_worth,
    COUNT(*) as total_accounts
  FROM financial_accounts 
  WHERE is_active = true
  GROUP BY user_id
),
transaction_totals AS (
  -- Calculate monthly income/expenses from transactions (separate from accounts)
  SELECT 
    user_id,
    COALESCE(SUM(CASE 
      WHEN type = 'income' 
      AND date >= DATE_TRUNC('month', CURRENT_DATE)
      AND date < DATE_TRUNC('month', CURRENT_DATE) + INTERVAL '1 month'
      THEN amount 
      ELSE 0 
    END), 0) as monthly_income,
    COALESCE(SUM(CASE 
      WHEN type = 'expense' 
      AND date >= DATE_TRUNC('month', CURRENT_DATE)
      AND date < DATE_TRUNC('month', CURRENT_DATE) + INTERVAL '1 month'
      THEN amount 
      ELSE 0 
    END), 0) as monthly_expenses,
    MAX(created_at) as last_transaction_date
  FROM unified_transactions 
  WHERE status = 'completed'
  GROUP BY user_id
),
budget_totals AS (
  -- Calculate budget statistics (separate from accounts and transactions)
  SELECT 
    user_id,
    COUNT(*) as total_budgets,
    COUNT(CASE WHEN remaining_amount < 0 THEN 1 END) as over_budget_count
  FROM monthly_budgets 
  WHERE is_active = true
  GROUP BY user_id
)
SELECT 
  u.id as user_id,
  u.full_name,
  -- Net worth from account balances
  COALESCE(at.net_worth, 0) as net_worth,
  -- Monthly income from transactions
  COALESCE(tt.monthly_income, 0) as monthly_income,
  -- Monthly expenses from transactions
  COALESCE(tt.monthly_expenses, 0) as monthly_expenses,
  -- Budget statistics
  COALESCE(bt.total_budgets, 0) as total_budgets,
  COALESCE(bt.over_budget_count, 0) as over_budget_count,
  -- Account count
  COALESCE(at.total_accounts, 0) as total_accounts,
  -- Last transaction date
  tt.last_transaction_date
FROM users_profile u
LEFT JOIN account_totals at ON u.id = at.user_id
LEFT JOIN transaction_totals tt ON u.id = tt.user_id
LEFT JOIN budget_totals bt ON u.id = bt.user_id
WHERE u.id = auth.uid();

-- Grant permissions
GRANT SELECT ON financial_overview TO authenticated;

-- Add comment explaining the fix
COMMENT ON VIEW financial_overview IS 'Fixed view that correctly calculates net worth by avoiding cartesian products between accounts and transactions';
