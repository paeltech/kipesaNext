-- Create rate limiting table
CREATE TABLE IF NOT EXISTS rate_limits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  action TEXT NOT NULL,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on rate_limits
ALTER TABLE rate_limits ENABLE ROW LEVEL SECURITY;

-- Users can only view their own rate limit records
CREATE POLICY "Users can view own rate limits" ON rate_limits
  FOR SELECT USING (auth.uid()::text = user_id::text);

-- Create indexes for performance
CREATE INDEX idx_rate_limits_user_action ON rate_limits(user_id, action);
CREATE INDEX idx_rate_limits_timestamp ON rate_limits(timestamp);

-- Function to create rate limits table (for initialization)
CREATE OR REPLACE FUNCTION create_rate_limits_table()
RETURNS VOID AS $$
BEGIN
  -- Table creation is handled above, this is just a placeholder
  -- for the initialization function
  NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant execute permission
GRANT EXECUTE ON FUNCTION create_rate_limits_table TO authenticated;
