-- Enhanced RLS Policies for Financial Data Security

-- Additional policies for users_profile
CREATE POLICY "Users can delete own profile" ON users_profile
  FOR DELETE USING (auth.uid() = id);

-- Enhanced policies for financial_accounts
CREATE POLICY "Users can only view active accounts" ON financial_accounts
  FOR SELECT USING (auth.uid() = user_id AND is_active = true);

CREATE POLICY "Users can only update own active accounts" ON financial_accounts
  FOR UPDATE USING (auth.uid() = user_id AND is_active = true);

-- Enhanced policies for account_breakdowns
CREATE POLICY "Users can only view breakdowns of own accounts" ON account_breakdowns
  FOR SELECT USING (
    auth.uid() = (SELECT user_id FROM financial_accounts WHERE id = account_breakdowns.account_id AND is_active = true)
  );

-- Enhanced policies for income_sources
CREATE POLICY "Users can only view active income sources" ON income_sources
  FOR SELECT USING (auth.uid() = user_id AND is_active = true);

CREATE POLICY "Users can only update own active income sources" ON income_sources
  FOR UPDATE USING (auth.uid() = user_id AND is_active = true);

-- Enhanced policies for income_breakdowns
CREATE POLICY "Users can only view breakdowns of own income sources" ON income_breakdowns
  FOR SELECT USING (
    auth.uid() = (SELECT user_id FROM income_sources WHERE id = income_breakdowns.income_source_id AND is_active = true)
  );

-- Enhanced policies for monthly_budgets
CREATE POLICY "Users can only view active budgets" ON monthly_budgets
  FOR SELECT USING (auth.uid() = user_id AND is_active = true);

CREATE POLICY "Users can only update own active budgets" ON monthly_budgets
  FOR UPDATE USING (auth.uid() = user_id AND is_active = true);

-- Enhanced policies for expenses
CREATE POLICY "Users can only view own active expenses" ON expenses
  FOR SELECT USING (auth.uid() = user_id AND is_active = true);

CREATE POLICY "Users can only update own active expenses" ON expenses
  FOR UPDATE USING (auth.uid() = user_id AND is_active = true);

-- Enhanced policies for bills
CREATE POLICY "Users can only view own bills" ON bills
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can only update own bills" ON bills
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can only delete own bills" ON bills
  FOR DELETE USING (auth.uid() = user_id);

-- Enhanced policies for calendar_events
CREATE POLICY "Users can only view own calendar events" ON calendar_events
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can only update own calendar events" ON calendar_events
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can only delete own calendar events" ON calendar_events
  FOR DELETE USING (auth.uid() = user_id);
