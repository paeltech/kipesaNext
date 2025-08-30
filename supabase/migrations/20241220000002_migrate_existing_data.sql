-- Migration: Migrate Existing Data to Unified Transaction System
-- This migration converts existing expenses, transactions, and bills to the unified format

-- Function to migrate expenses to unified transactions
CREATE OR REPLACE FUNCTION migrate_expenses_to_unified()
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
      COALESCE(e.category, 'miscellaneous') as category,
      e.subcategory,
      e.expense_date as date,
      'one-time' as frequency,
      e.description,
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
  
  RAISE NOTICE 'Expenses migration completed';
END;
$$ LANGUAGE plpgsql;

-- Function to migrate existing transactions to unified transactions
CREATE OR REPLACE FUNCTION migrate_transactions_to_unified()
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
      COALESCE(t.category, 'miscellaneous') as category,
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
  
  RAISE NOTICE 'Transactions migration completed';
END;
$$ LANGUAGE plpgsql;

-- Function to migrate income sources to unified transactions
CREATE OR REPLACE FUNCTION migrate_income_to_unified()
RETURNS void AS $$
DECLARE
  income_record RECORD;
  current_date_val DATE;
  month_start DATE;
  month_end DATE;
BEGIN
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
      i.description,
      i.account_id
    FROM income_sources i
    WHERE i.is_active = true
  LOOP
    -- For recurring income, create transactions for the last 6 months
    current_date_val := CURRENT_DATE;
    
    FOR month_offset IN 0..5 LOOP
      month_start := DATE_TRUNC('month', current_date_val - INTERVAL '1 month' * month_offset);
      month_end := month_start + INTERVAL '1 month' - INTERVAL '1 day';
      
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
  
  RAISE NOTICE 'Income migration completed';
END;
$$ LANGUAGE plpgsql;

-- Function to update budget actual_spent from migrated data
CREATE OR REPLACE FUNCTION update_budgets_from_migrated_data()
RETURNS void AS $$
DECLARE
  budget_record RECORD;
  actual_spent DECIMAL(15,2);
BEGIN
  -- Update all budgets with actual_spent from unified transactions
  FOR budget_record IN 
    SELECT id, budget_month
    FROM monthly_budgets
    WHERE is_active = true
  LOOP
    -- Calculate actual_spent for this budget
    SELECT COALESCE(SUM(amount), 0) INTO actual_spent
    FROM unified_transactions
    WHERE budget_id = budget_record.id
      AND type = 'expense'
      AND status = 'completed'
      AND date >= DATE_TRUNC('month', budget_record.budget_month::date)
      AND date < DATE_TRUNC('month', budget_record.budget_month::date) + INTERVAL '1 month';
    
    -- Update the budget
    UPDATE monthly_budgets
    SET 
      actual_spent = actual_spent,
      remaining_amount = budgeted_amount - actual_spent,
      last_updated = CURRENT_TIMESTAMP
    WHERE id = budget_record.id;
  END LOOP;
  
  RAISE NOTICE 'Budget updates completed';
END;
$$ LANGUAGE plpgsql;

-- Function to update account balances from migrated data
CREATE OR REPLACE FUNCTION update_accounts_from_migrated_data()
RETURNS void AS $$
DECLARE
  account_record RECORD;
  new_balance DECIMAL(15,2);
BEGIN
  -- Update all account balances from unified transactions
  FOR account_record IN 
    SELECT id
    FROM financial_accounts
    WHERE is_active = true
  LOOP
    -- Calculate new balance
    SELECT COALESCE(SUM(
      CASE 
        WHEN type = 'income' THEN amount
        WHEN type = 'expense' THEN -amount
        WHEN type = 'transfer' THEN 0
      END
    ), 0) INTO new_balance
    FROM unified_transactions
    WHERE account_id = account_record.id
      AND status = 'completed';
    
    -- Update the account
    UPDATE financial_accounts
    SET 
      balance = new_balance,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = account_record.id;
  END LOOP;
  
  RAISE NOTICE 'Account balance updates completed';
END;
$$ LANGUAGE plpgsql;

-- Execute migrations in order
DO $$
BEGIN
  RAISE NOTICE 'Starting data migration...';
  
  -- Migrate existing data
  PERFORM migrate_expenses_to_unified();
  PERFORM migrate_transactions_to_unified();
  PERFORM migrate_income_to_unified();
  
  -- Update derived data
  PERFORM update_budgets_from_migrated_data();
  PERFORM update_accounts_from_migrated_data();
  
  RAISE NOTICE 'Data migration completed successfully!';
END $$;

-- Create indexes for better performance after migration
CREATE INDEX IF NOT EXISTS idx_unified_transactions_migrated_id ON unified_transactions(id);
CREATE INDEX IF NOT EXISTS idx_unified_transactions_user_date ON unified_transactions(user_id, date);
CREATE INDEX IF NOT EXISTS idx_unified_transactions_budget_status ON unified_transactions(budget_id, status);

-- Update statistics
ANALYZE unified_transactions;
ANALYZE monthly_budgets;
ANALYZE financial_accounts;

-- Clean up migration functions
DROP FUNCTION IF EXISTS migrate_expenses_to_unified();
DROP FUNCTION IF EXISTS migrate_transactions_to_unified();
DROP FUNCTION IF EXISTS migrate_income_to_unified();
DROP FUNCTION IF EXISTS update_budgets_from_migrated_data();
DROP FUNCTION IF EXISTS update_accounts_from_migrated_data();
