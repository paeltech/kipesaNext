-- Migration: Diagnose Schema Issues
-- This migration checks what columns actually exist in the tables

-- Check expenses table structure
DO $$
DECLARE
  col_record RECORD;
BEGIN
  RAISE NOTICE '=== EXPENSES TABLE COLUMNS ===';
  FOR col_record IN 
    SELECT column_name, data_type, is_nullable
    FROM information_schema.columns
    WHERE table_name = 'expenses'
    AND table_schema = 'public'
    ORDER BY ordinal_position
  LOOP
    RAISE NOTICE 'Column: %, Type: %, Nullable: %', 
      col_record.column_name, 
      col_record.data_type, 
      col_record.is_nullable;
  END LOOP;
END $$;

-- Check transactions table structure
DO $$
DECLARE
  col_record RECORD;
BEGIN
  RAISE NOTICE '=== TRANSACTIONS TABLE COLUMNS ===';
  FOR col_record IN 
    SELECT column_name, data_type, is_nullable
    FROM information_schema.columns
    WHERE table_name = 'transactions'
    AND table_schema = 'public'
    ORDER BY ordinal_position
  LOOP
    RAISE NOTICE 'Column: %, Type: %, Nullable: %', 
      col_record.column_name, 
      col_record.data_type, 
      col_record.is_nullable;
  END LOOP;
END $$;

-- Check income_sources table structure
DO $$
DECLARE
  col_record RECORD;
BEGIN
  RAISE NOTICE '=== INCOME_SOURCES TABLE COLUMNS ===';
  FOR col_record IN 
    SELECT column_name, data_type, is_nullable
    FROM information_schema.columns
    WHERE table_name = 'income_sources'
    AND table_schema = 'public'
    ORDER BY ordinal_position
  LOOP
    RAISE NOTICE 'Column: %, Type: %, Nullable: %', 
      col_record.column_name, 
      col_record.data_type, 
      col_record.is_nullable;
  END LOOP;
END $$;

-- Check if tables exist and have data
DO $$
DECLARE
  expense_count INTEGER;
  transaction_count INTEGER;
  income_count INTEGER;
  unified_count INTEGER;
BEGIN
  -- Count records in each table
  SELECT COUNT(*) INTO expense_count FROM expenses WHERE is_active = true;
  SELECT COUNT(*) INTO transaction_count FROM transactions WHERE is_active = true;
  SELECT COUNT(*) INTO income_count FROM income_sources WHERE is_active = true;
  SELECT COUNT(*) INTO unified_count FROM unified_transactions;
  
  RAISE NOTICE '=== TABLE RECORD COUNTS ===';
  RAISE NOTICE 'Expenses: %', expense_count;
  RAISE NOTICE 'Transactions: %', transaction_count;
  RAISE NOTICE 'Income Sources: %', income_count;
  RAISE NOTICE 'Unified Transactions: %', unified_count;
END $$;
