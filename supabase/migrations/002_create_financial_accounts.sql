-- Create financial accounts table
CREATE TABLE financial_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users_profile(id) ON DELETE CASCADE,
  account_name TEXT NOT NULL,
  account_type TEXT CHECK (account_type IN ('bank', 'mobile_money')),
  bank_name TEXT,
  account_number TEXT,
  balance DECIMAL(15,2) DEFAULT 0,
  currency TEXT DEFAULT 'TZS',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create account breakdowns table
CREATE TABLE account_breakdowns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  account_id UUID REFERENCES financial_accounts(id) ON DELETE CASCADE,
  breakdown_type TEXT CHECK (breakdown_type IN ('fixed', 'savings', 'current')),
  amount DECIMAL(15,2) DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE financial_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE account_breakdowns ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for financial_accounts
CREATE POLICY "Users can manage own accounts" ON financial_accounts
  FOR ALL USING (auth.uid() = user_id);

-- Create RLS policies for account_breakdowns
CREATE POLICY "Users can manage own account breakdowns" ON account_breakdowns
  FOR ALL USING (
    auth.uid() = (SELECT user_id FROM financial_accounts WHERE id = account_breakdowns.account_id)
  );

-- Create indexes
CREATE INDEX idx_financial_accounts_user_id ON financial_accounts(user_id);
CREATE INDEX idx_account_breakdowns_account_id ON account_breakdowns(account_id);
