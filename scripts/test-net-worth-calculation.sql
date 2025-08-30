-- Test script to verify net worth calculation fix
-- Run this after applying the migration to verify the fix

-- 1. Check current account balances
SELECT 
  'Current Account Balances' as test_name,
  user_id,
  account_name,
  balance,
  account_type
FROM financial_accounts 
WHERE is_active = true
ORDER BY user_id, balance DESC;

-- 2. Check the sum of account balances (should match net_worth)
SELECT 
  'Sum of Account Balances' as test_name,
  user_id,
  SUM(balance) as total_balance,
  COUNT(*) as account_count
FROM financial_accounts 
WHERE is_active = true
GROUP BY user_id;

-- 3. Check what the financial_overview view returns
SELECT 
  'Financial Overview View' as test_name,
  user_id,
  net_worth,
  total_accounts,
  monthly_income,
  monthly_expenses
FROM financial_overview;

-- 4. Verify the fix: net_worth should equal sum of account balances
WITH account_totals AS (
  SELECT 
    user_id,
    SUM(balance) as calculated_net_worth
  FROM financial_accounts 
  WHERE is_active = true
  GROUP BY user_id
)
SELECT 
  'Verification: Net Worth Match' as test_name,
  fo.user_id,
  fo.net_worth as view_net_worth,
  at.calculated_net_worth as calculated_net_worth,
  CASE 
    WHEN fo.net_worth = at.calculated_net_worth THEN '✅ MATCH'
    ELSE '❌ MISMATCH'
  END as status,
  ABS(fo.net_worth - at.calculated_net_worth) as difference
FROM financial_overview fo
JOIN account_totals at ON fo.user_id = at.user_id;

-- 5. Show transaction summary for context
SELECT 
  'Transaction Summary' as test_name,
  user_id,
  COUNT(*) as total_transactions,
  SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as total_income,
  SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as total_expenses
FROM unified_transactions 
WHERE status = 'completed'
GROUP BY user_id;
