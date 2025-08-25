-- Create monthly budgets table
CREATE TABLE monthly_budgets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users_profile(id) ON DELETE CASCADE,
  budget_month DATE NOT NULL,
  category TEXT CHECK (category IN ('needs', 'wants', 'savings', 'miscellaneous')),
  subcategory TEXT,
  budgeted_amount DECIMAL(15,2) NOT NULL,
  currency TEXT DEFAULT 'TZS',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, budget_month, category, subcategory)
);

-- Create budget tracking table
CREATE TABLE budget_tracking (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users_profile(id) ON DELETE CASCADE,
  budget_id UUID REFERENCES monthly_budgets(id) ON DELETE CASCADE,
  tracking_month DATE NOT NULL,
  budgeted_amount DECIMAL(15,2) NOT NULL,
  actual_spent DECIMAL(15,2) DEFAULT 0,
  variance DECIMAL(15,2) GENERATED ALWAYS AS (budgeted_amount - actual_spent) STORED,
  variance_percentage DECIMAL(5,2) GENERATED ALWAYS AS (
    CASE 
      WHEN budgeted_amount > 0 THEN ((budgeted_amount - actual_spent) / budgeted_amount * 100)
      ELSE 0 
    END
  ) STORED,
  last_calculated TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, budget_id, tracking_month)
);

-- Enable RLS
ALTER TABLE monthly_budgets ENABLE ROW LEVEL SECURITY;
ALTER TABLE budget_tracking ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can manage own budgets" ON monthly_budgets
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can view own budget tracking" ON budget_tracking
  FOR ALL USING (auth.uid() = user_id);

-- Apply updated_at trigger to monthly_budgets
CREATE TRIGGER update_monthly_budgets_updated_at
  BEFORE UPDATE ON monthly_budgets
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create indexes
CREATE INDEX idx_monthly_budgets_user_month ON monthly_budgets(user_id, budget_month);
CREATE INDEX idx_budget_tracking_user_month ON budget_tracking(user_id, tracking_month);
