-- Create expenses table
CREATE TABLE expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users_profile(id) ON DELETE CASCADE,
  expense_name TEXT NOT NULL,
  category TEXT CHECK (category IN ('needs', 'wants', 'savings', 'miscellaneous')),
  subcategory TEXT,
  amount DECIMAL(15,2) NOT NULL,
  expense_date DATE NOT NULL,
  frequency TEXT CHECK (frequency IN ('one-time', 'monthly', 'weekly', 'yearly')),
  account_id UUID REFERENCES financial_accounts(id),
  budget_id UUID REFERENCES monthly_budgets(id),
  is_bill BOOLEAN DEFAULT false,
  is_recurring BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create bills table
CREATE TABLE bills (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users_profile(id) ON DELETE CASCADE,
  service_name TEXT NOT NULL,
  amount DECIMAL(15,2) NOT NULL,
  due_date DATE NOT NULL,
  frequency TEXT CHECK (frequency IN ('monthly', 'weekly', 'yearly')),
  status TEXT CHECK (status IN ('upcoming', 'due', 'overdue', 'paid')) DEFAULT 'upcoming',
  account_id UUID REFERENCES financial_accounts(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE bills ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can manage own expenses" ON expenses
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage own bills" ON bills
  FOR ALL USING (auth.uid() = user_id);

-- Apply updated_at trigger to expenses
CREATE TRIGGER update_expenses_updated_at
  BEFORE UPDATE ON expenses
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create indexes for performance
CREATE INDEX idx_expenses_user_date ON expenses(user_id, expense_date);
CREATE INDEX idx_expenses_category_date ON expenses(category, expense_date);
CREATE INDEX idx_bills_user_due_date ON bills(user_id, due_date);
CREATE INDEX idx_bills_status ON bills(status);
