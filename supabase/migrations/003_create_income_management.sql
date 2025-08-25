-- Create income sources table
CREATE TABLE income_sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users_profile(id) ON DELETE CASCADE,
  source_name TEXT NOT NULL,
  source_type TEXT CHECK (source_type IN ('salary', 'business', 'investment')),
  amount DECIMAL(15,2) NOT NULL,
  frequency TEXT CHECK (frequency IN ('monthly', 'weekly', 'yearly')),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create income breakdowns table
CREATE TABLE income_breakdowns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  income_source_id UUID REFERENCES income_sources(id) ON DELETE CASCADE,
  breakdown_name TEXT NOT NULL,
  amount DECIMAL(15,2) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE income_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE income_breakdowns ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for income_sources
CREATE POLICY "Users can manage own income sources" ON income_sources
  FOR ALL USING (auth.uid() = user_id);

-- Create RLS policies for income_breakdowns
CREATE POLICY "Users can manage own income breakdowns" ON income_breakdowns
  FOR ALL USING (
    auth.uid() = (SELECT user_id FROM income_sources WHERE id = income_breakdowns.income_source_id)
  );

-- Create indexes
CREATE INDEX idx_income_sources_user_id ON income_sources(user_id);
CREATE INDEX idx_income_breakdowns_source_id ON income_breakdowns(income_source_id);
