-- Migration: Fix Migration Issues and Complete Data Migration
-- This migration addresses the column mismatch issues and completes the data migration

-- First, let's check what columns actually exist in the expenses table
-- and create a more robust migration

-- Function to safely migrate expenses to unified transactions
CREATE OR REPLACE FUNCTION migrate_expenses_safely()
RETURNS void AS $$
DECLARE
  expense_record RECORD;
  col_exists BOOLEAN;
BEGIN
  -- Check if description column exists
  SELECT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'expenses' 
    AND column_name = 'description'
  ) INTO col_exists;
  
  -- Migrate expenses to unified_transactions
  FOR expense_record IN 
    SELECT 
      e.id,
      e.user_id,
      e.expense_name as name,
      e.amount,
      'expense' as type,
      COALESCE(e.category, 'miscellaneous') as category,
      e.subcategory,
      e.expense_date as date,
      'one-time' as frequency,
      CASE WHEN col_exists THEN e.description ELSE NULL END as description,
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
      false,
      'completed',
      expense_record.created_at,
      expense_record.updated_at
    ) ON CONFLICT (id) DO NOTHING;
  END LOOP;
  
  RAISE NOTICE 'Expenses migration completed safely';
END;
$$ LANGUAGE plpgsql;

-- Function to safely migrate existing transactions
CREATE OR REPLACE FUNCTION migrate_transactions_safely()
RETURNS void AS $$
DECLARE
  transaction_record RECORD;
  col_exists BOOLEAN;
BEGIN
  -- Check if description column exists
  SELECT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'transactions' 
    AND column_name = 'description'
  ) INTO col_exists;
  
  -- Migrate transactions to unified_transactions
  FOR transaction_record IN 
    SELECT 
      t.id,
      t.user_id,
      t.transaction_name as name,
      t.amount,
      t.transaction_type as type,
      COALESCE(t.category, 'miscellaneous') as category,
      t.subcategory,
      t.transaction_date as date,
      'one-time' as frequency,
      CASE WHEN col_exists THEN t.description ELSE NULL END as description,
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
  
  RAISE NOTICE 'Transactions migration completed safely';
END;
$$ LANGUAGE plpgsql;

-- Function to safely migrate income sources
CREATE OR REPLACE FUNCTION migrate_income_safely()
RETURNS void AS $$
DECLARE
  income_record RECORD;
  current_date_val DATE;
  month_start DATE;
  col_exists BOOLEAN;
BEGIN
  -- Check if description column exists
  SELECT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'income_sources' 
    AND column_name = 'description'
  ) INTO col_exists;
  
  -- Migrate income sources to unified_transactions
  FOR income_record IN 
    SELECT 
      i.id,
      i.user_id,
      i.income_name as name,
      i.monthly_amount as amount,
      'income' as type,
      COALESCE(i.category, 'miscellaneous') as category,
      i.subcategory,
      i.created_at,
      i.frequency,
      CASE WHEN col_exists THEN i.description ELSE NULL END as description,
      i.account_id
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
  
  RAISE NOTICE 'Income migration completed safely';
END;
$$ LANGUAGE plpgsql;

-- Execute migrations safely
DO $$
BEGIN
  RAISE NOTICE 'Starting safe data migration...';
  
  -- Migrate existing data safely
  PERFORM migrate_expenses_safely();
  PERFORM migrate_transactions_safely();
  PERFORM migrate_income_safely();
  
  RAISE NOTICE 'Safe data migration completed successfully!';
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
DROP FUNCTION IF EXISTS migrate_expenses_safely();
DROP FUNCTION IF EXISTS migrate_transactions_safely();
DROP FUNCTION IF EXISTS migrate_income_safely();

-- Verify migration results
DO $$
DECLARE
  expense_count INTEGER;
  transaction_count INTEGER;
  income_count INTEGER;
  unified_count INTEGER;
BEGIN
  -- Count original data
  SELECT COUNT(*) INTO expense_count FROM expenses WHERE is_active = true;
  SELECT COUNT(*) INTO transaction_count FROM transactions WHERE is_active = true;
  SELECT COUNT(*) INTO income_count FROM income_sources WHERE is_active = true;
  
  -- Count migrated data
  SELECT COUNT(*) INTO unified_count FROM unified_transactions;
  
  RAISE NOTICE 'Migration Summary:';
  RAISE NOTICE 'Original expenses: %', expense_count;
  RAISE NOTICE 'Original transactions: %', transaction_count;
  RAISE NOTICE 'Original income sources: %', income_count;
  RAISE NOTICE 'Total unified transactions: %', unified_count;
  
  IF unified_count > 0 THEN
    RAISE NOTICE 'Migration completed successfully!';
  ELSE
    RAISE NOTICE 'Warning: No data was migrated!';
  END IF;
END $$;
