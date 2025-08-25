-- Function to update budget tracking when expenses change
CREATE OR REPLACE FUNCTION update_budget_tracking()
RETURNS TRIGGER AS $$
DECLARE
  budget_record RECORD;
  total_spent DECIMAL(15,2);
BEGIN
  -- Handle INSERT and UPDATE
  IF TG_OP = 'INSERT' OR TG_OP = 'UPDATE' THEN
    -- Only process if expense has a budget_id
    IF NEW.budget_id IS NOT NULL THEN
      -- Get budget information
      SELECT * INTO budget_record FROM monthly_budgets WHERE id = NEW.budget_id;
      
      -- Calculate total spent for this budget in the expense month
      SELECT COALESCE(SUM(amount), 0) INTO total_spent
      FROM expenses 
      WHERE budget_id = NEW.budget_id 
        AND DATE_TRUNC('month', expense_date) = DATE_TRUNC('month', NEW.expense_date)
        AND is_active = true;
      
      -- Insert or update budget tracking
      INSERT INTO budget_tracking (user_id, budget_id, tracking_month, budgeted_amount, actual_spent)
      VALUES (
        NEW.user_id,
        NEW.budget_id,
        DATE_TRUNC('month', NEW.expense_date)::DATE,
        budget_record.budgeted_amount,
        total_spent
      )
      ON CONFLICT (user_id, budget_id, tracking_month)
      DO UPDATE SET 
        actual_spent = EXCLUDED.actual_spent,
        last_calculated = NOW();
    END IF;
    
    RETURN NEW;
  END IF;
  
  -- Handle DELETE
  IF TG_OP = 'DELETE' THEN
    IF OLD.budget_id IS NOT NULL THEN
      -- Recalculate total spent after deletion
      SELECT COALESCE(SUM(amount), 0) INTO total_spent
      FROM expenses 
      WHERE budget_id = OLD.budget_id 
        AND DATE_TRUNC('month', expense_date) = DATE_TRUNC('month', OLD.expense_date)
        AND is_active = true;
      
      -- Update budget tracking
      UPDATE budget_tracking 
      SET actual_spent = total_spent, last_calculated = NOW()
      WHERE budget_id = OLD.budget_id 
        AND tracking_month = DATE_TRUNC('month', OLD.expense_date)::DATE;
    END IF;
    
    RETURN OLD;
  END IF;
  
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for budget tracking updates
CREATE TRIGGER trigger_update_budget_tracking
  AFTER INSERT OR UPDATE OR DELETE ON expenses
  FOR EACH ROW EXECUTE FUNCTION update_budget_tracking();

-- Function to automatically create calendar events for bills
CREATE OR REPLACE FUNCTION create_bill_calendar_event()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO calendar_events (user_id, title, event_type, amount, event_date, related_bill_id)
  VALUES (
    NEW.user_id,
    NEW.service_name || ' Bill Due',
    'bill',
    NEW.amount,
    NEW.due_date,
    NEW.id
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for automatic bill calendar events
CREATE TRIGGER trigger_create_bill_calendar_event
  AFTER INSERT ON bills
  FOR EACH ROW EXECUTE FUNCTION create_bill_calendar_event();
