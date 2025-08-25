-- View for monthly spending summary
CREATE VIEW monthly_spending_summary AS
SELECT 
  user_id,
  DATE_TRUNC('month', expense_date) as month,
  category,
  subcategory,
  SUM(amount) as total_spent,
  COUNT(*) as transaction_count
FROM expenses 
WHERE is_active = true
GROUP BY user_id, DATE_TRUNC('month', expense_date), category, subcategory;

-- View for budget performance
CREATE VIEW budget_performance AS
SELECT 
  bt.*,
  mb.category,
  mb.subcategory,
  CASE 
    WHEN bt.variance > 0 THEN 'under_budget'
    WHEN bt.variance < 0 THEN 'over_budget'
    ELSE 'on_budget'
  END as budget_status
FROM budget_tracking bt
JOIN monthly_budgets mb ON bt.budget_id = mb.id;

-- View for account summaries with breakdowns
CREATE VIEW account_summary AS
SELECT 
  fa.*,
  COALESCE(
    JSON_AGG(
      JSON_BUILD_OBJECT(
        'type', ab.breakdown_type,
        'amount', ab.amount
      )
    ) FILTER (WHERE ab.id IS NOT NULL),
    '[]'::json
  ) as breakdowns
FROM financial_accounts fa
LEFT JOIN account_breakdowns ab ON fa.id = ab.account_id
WHERE fa.is_active = true
GROUP BY fa.id, fa.user_id, fa.account_name, fa.account_type, fa.bank_name, 
         fa.account_number, fa.balance, fa.currency, fa.is_active, fa.created_at;

-- Function for spending trends analysis
CREATE OR REPLACE FUNCTION get_spending_trends(
  user_uuid UUID,
  months_back INTEGER DEFAULT 12
)
RETURNS TABLE (
  month DATE,
  category TEXT,
  total_amount DECIMAL(15,2),
  transaction_count BIGINT
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    DATE_TRUNC('month', e.expense_date)::DATE as month,
    e.category,
    SUM(e.amount) as total_amount,
    COUNT(*) as transaction_count
  FROM expenses e
  WHERE e.user_id = user_uuid
    AND e.is_active = true
    AND e.expense_date >= (CURRENT_DATE - INTERVAL '1 month' * months_back)
  GROUP BY DATE_TRUNC('month', e.expense_date), e.category
  ORDER BY month DESC, category;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant necessary permissions
GRANT SELECT ON monthly_spending_summary TO authenticated;
GRANT SELECT ON budget_performance TO authenticated;
GRANT SELECT ON account_summary TO authenticated;
GRANT EXECUTE ON FUNCTION get_spending_trends TO authenticated;
