-- Migration: Final Migration with Category Mapping
-- This migration maps existing categories to unified system categories and completes the migration

-- Function to map existing categories to unified categories
CREATE OR REPLACE FUNCTION map_category_to_unified(old_category TEXT)
RETURNS TEXT AS $$
BEGIN
  -- Map existing categories to unified categories
  CASE 
    WHEN old_category ILIKE '%food%' OR old_category ILIKE '%groceries%' OR old_category ILIKE '%cooking%' THEN
      RETURN 'needs';
    WHEN old_category ILIKE '%entertainment%' OR old_category ILIKE '%hobby%' OR old_category ILIKE '%luxury%' THEN
      RETURN 'wants';
    WHEN old_category ILIKE '%savings%' OR old_category ILIKE '%investment%' OR old_category ILIKE '%emergency%' THEN
      RETURN 'savings';
    WHEN old_category ILIKE '%transport%' OR old_category ILIKE '%utilities%' OR old_category ILIKE '%rent%' OR old_category ILIKE '%mortgage%' THEN
      RETURN 'needs';
    WHEN old_category ILIKE '%shopping%' OR old_category ILIKE '%clothing%' OR old_category ILIKE '%beauty%' THEN
      RETURN 'wants';
    ELSE
      RETURN 'miscellaneous';
  END CASE;
END;
$$ LANGUAGE plpgsql;

-- Function to migrate expenses with category mapping
CREATE OR REPLACE FUNCTION migrate_expenses_final()
RETURNS void AS $$
DECLARE
  expense_record RECORD;
BEGIN
  -- Migrate expenses to unified_transactions
  FOR expense_record IN 
    SELECT 
      e.id,
      e.user_id,
      e.expense_name as name,
      e.amount,
      'expense' as type,
      map_category_to_unified(e.category) as category,
      e.subcategory,
      e.expense_date as date,
      COALESCE(e.frequency, 'one-time') as frequency,
      NULL as description,
      e.budget_id,
      e.account_id,
      e.is_active,
      e.created_at,
      e.updated_at
    FROM expenses e
    WHERE e.is_active = true
  LOOP
    -- Insert into unified_transactions
    INSERT INTO unified_transactions (
      id,
      user_id,
      name,
      amount,
      type,
      category,
      subcategory,
      date,
      frequency,
      description,
      budget_id,
      account_id,
      is_budgeted,
      is_recurring,
      status,
      created_at,
      updated_at
    ) VALUES (
      expense_record.id,
      expense_record.user_id,
      expense_record.name,
      expense_record.amount,
      expense_record.type,
      expense_record.category,
      expense_record.subcategory,
      expense_record.date,
      expense_record.frequency,
      expense_record.description,
      expense_record.budget_id,
      expense_record.account_id,
      CASE WHEN expense_record.budget_id IS NOT NULL THEN true ELSE false END,
      expense_record.is_recurring,
      'completed',
      expense_record.created_at,
      expense_record.updated_at
    ) ON CONFLICT (id) DO NOTHING;
  END LOOP;
  
  RAISE NOTICE 'Expenses migration completed with category mapping';
END;
$$ LANGUAGE plpgsql;

-- Function to migrate transactions with category mapping
CREATE OR REPLACE FUNCTION migrate_transactions_final()
RETURNS void AS $$
DECLARE
  transaction_record RECORD;
BEGIN
  -- Migrate transactions to unified_transactions
  FOR transaction_record IN 
    SELECT 
      t.id,
      t.user_id,
      t.transaction_name as name,
      t.amount,
      t.transaction_type as type,
      map_category_to_unified(t.category) as category,
      t.subcategory,
      t.transaction_date as date,
      'one-time' as frequency,
      t.description,
      t.budget_id,
      t.account_id,
      t.is_budgeted,
      t.is_active,
      t.created_at,
      t.updated_at
    FROM transactions t
    WHERE t.is_active = true
  LOOP
    -- Insert into unified_transactions
    INSERT INTO unified_transactions (
      id,
      user_id,
      name,
      amount,
      type,
      category,
      subcategory,
      date,
      frequency,
      description,
      budget_id,
      account_id,
      is_budgeted,
      is_recurring,
      status,
      created_at,
      updated_at
    ) VALUES (
      transaction_record.id,
      transaction_record.user_id,
      transaction_record.name,
      transaction_record.amount,
      transaction_record.type,
      transaction_record.category,
      transaction_record.subcategory,
      transaction_record.date,
      transaction_record.frequency,
      transaction_record.description,
      transaction_record.budget_id,
      transaction_record.account_id,
      transaction_record.is_budgeted,
      false,
      'completed',
      transaction_record.created_at,
      transaction_record.updated_at
    ) ON CONFLICT (id) DO NOTHING;
  END LOOP;
  
  RAISE NOTICE 'Transactions migration completed with category mapping';
END;
$$ LANGUAGE plpgsql;

-- Function to migrate income sources with category mapping
CREATE OR REPLACE FUNCTION migrate_income_final()
RETURNS void AS $$
DECLARE
  income_record RECORD;
  current_date_val DATE;
  month_start DATE;
BEGIN
  -- Migrate income sources to unified_transactions
  FOR income_record IN 
    SELECT 
      i.id,
      i.user_id,
      i.source_name as name,
      COALESCE(i.computed_monthly_amount, i.amount) as amount,
      'income' as type,
      'miscellaneous' as category, -- Income is always miscellaneous in our system
      NULL as subcategory,
      i.created_at,
      COALESCE(i.frequency, 'monthly') as frequency,
      NULL as description,
      NULL as account_id
    FROM income_sources i
    WHERE i.is_active = true
  LOOP
    -- For recurring income, create transactions for the last 6 months
    current_date_val := CURRENT_DATE;
    
    FOR month_offset IN 0..5 LOOP
      month_start := DATE_TRUNC('month', current_date_val - INTERVAL '1 month' * month_offset);
      
      -- Insert monthly income transaction
      INSERT INTO unified_transactions (
        user_id,
        name,
        amount,
        type,
        category,
        subcategory,
        date,
        frequency,
        description,
        account_id,
        is_budgeted,
        is_recurring,
        status,
        created_at,
        updated_at
      ) VALUES (
        income_record.user_id,
        income_record.name,
        income_record.amount,
        income_record.type,
        income_record.category,
        income_record.subcategory,
        month_start,
        income_record.frequency,
        income_record.description,
        income_record.account_id,
        false,
        true,
        'completed',
        income_record.created_at,
        CURRENT_TIMESTAMP
      ) ON CONFLICT DO NOTHING;
    END LOOP;
  END LOOP;
  
  RAISE NOTICE 'Income migration completed with category mapping';
END;
$$ LANGUAGE plpgsql;

-- Clear any existing data in unified_transactions (in case of partial migration)
DELETE FROM unified_transactions;

-- Execute final migrations with category mapping
DO $$
BEGIN
  RAISE NOTICE 'Starting final data migration with category mapping...';
  
  -- Migrate existing data with category mapping
  PERFORM migrate_expenses_final();
  PERFORM migrate_transactions_final();
  PERFORM migrate_income_final();
  
  RAISE NOTICE 'Final data migration completed successfully!';
END $$;

-- Update budget actual_spent from migrated data
UPDATE monthly_budgets 
SET 
  actual_spent = (
    SELECT COALESCE(SUM(amount), 0)
    FROM unified_transactions 
    WHERE budget_id = monthly_budgets.id 
      AND type = 'expense' 
      AND status = 'completed'
  ),
  remaining_amount = budgeted_amount - COALESCE((
    SELECT SUM(amount)
    FROM unified_transactions 
    WHERE budget_id = monthly_budgets.id 
      AND type = 'expense' 
      AND status = 'completed'
  ), 0),
  last_updated = CURRENT_TIMESTAMP
WHERE is_active = true;

-- Update account balances from migrated data
UPDATE financial_accounts 
SET 
  balance = (
    SELECT COALESCE(SUM(
      CASE 
        WHEN type = 'income' THEN amount
        WHEN type = 'expense' THEN -amount
        WHEN type = 'transfer' THEN 0
      END
    ), 0)
    FROM unified_transactions 
    WHERE account_id = financial_accounts.id 
      AND status = 'completed'
  ),
  updated_at = CURRENT_TIMESTAMP
WHERE is_active = true;

-- Create additional indexes for better performance
CREATE INDEX IF NOT EXISTS idx_unified_transactions_user_type_date ON unified_transactions(user_id, type, date);
CREATE INDEX IF NOT EXISTS idx_unified_transactions_category_amount ON unified_transactions(category, amount);
CREATE INDEX IF NOT EXISTS idx_monthly_budgets_actual_spent ON monthly_budgets(actual_spent);
CREATE INDEX IF NOT EXISTS idx_financial_accounts_balance ON financial_accounts(balance);

-- Update statistics
ANALYZE unified_transactions;
ANALYZE monthly_budgets;
ANALYZE financial_accounts;

-- Clean up migration functions
DROP FUNCTION IF EXISTS migrate_expenses_final();
DROP FUNCTION IF EXISTS migrate_transactions_final();
DROP FUNCTION IF EXISTS migrate_income_final();
DROP FUNCTION IF EXISTS map_category_to_unified(TEXT);

-- Verify migration results
DO $$
DECLARE
  expense_count INTEGER;
  transaction_count INTEGER;
  income_count INTEGER;
  unified_count INTEGER;
  category_breakdown RECORD;
BEGIN
  -- Count original data
  SELECT COUNT(*) INTO expense_count FROM expenses WHERE is_active = true;
  SELECT COUNT(*) INTO transaction_count FROM transactions WHERE is_active = true;
  SELECT COUNT(*) INTO income_count FROM income_sources WHERE is_active = true;
  
  -- Count migrated data
  SELECT COUNT(*) INTO unified_count FROM unified_transactions;
  
  RAISE NOTICE '=== FINAL MIGRATION SUMMARY ===';
  RAISE NOTICE 'Original expenses: %', expense_count;
  RAISE NOTICE 'Original transactions: %', transaction_count;
  RAISE NOTICE 'Original income sources: %', income_count;
  RAISE NOTICE 'Total unified transactions: %', unified_count;
  
  -- Show category breakdown
  RAISE NOTICE '=== CATEGORY BREAKDOWN ===';
  FOR category_breakdown IN 
    SELECT category, COUNT(*) as count, SUM(amount) as total_amount
    FROM unified_transactions
    GROUP BY category
    ORDER BY count DESC
  LOOP
    RAISE NOTICE 'Category: %, Count: %, Total Amount: %', 
      category_breakdown.category, 
      category_breakdown.count, 
      category_breakdown.total_amount;
  END LOOP;
  
  IF unified_count > 0 THEN
    RAISE NOTICE '✅ Final migration completed successfully!';
  ELSE
    RAISE NOTICE '⚠️  Warning: No data was migrated!';
  END IF;
END $$;
