# 🚀 Supabase Setup Guide for Kipesa Financial Management App

## 📋 Prerequisites

- Supabase CLI installed (you have v2.24.3)
- Supabase project created and running
- Environment variables configured

## 🔗 Step 1: Link Your Supabase Project

Since you have a Supabase project with reference ID `vvbcfcnzfwohenjxjlzh`, you need to link it:

```bash
# First, make sure you're logged in
supabase login

# Then link your project (you'll need the access token from Supabase dashboard)
supabase link --project-ref vvbcfcnzfwohenjxjlzh
```

**Note**: If you get permission errors, you may need to:
1. Go to your Supabase dashboard
2. Navigate to Settings > Access Tokens
3. Generate a new access token
4. Use that token to login: `supabase login --access-token YOUR_TOKEN`

## 🗄️ Step 2: Apply Database Migrations

Once linked, you can apply all migrations:

```bash
# Apply all pending migrations
supabase db push

# Or apply specific migrations
supabase migration up
```

## 📊 Step 3: Verify Database Schema

Check that all tables were created:

```bash
# List all migrations
supabase migration list

# Check database status
supabase status
```

## 🔧 Alternative: Manual Migration via Dashboard

If CLI linking doesn't work, you can manually apply migrations:

1. **Go to Supabase Dashboard**: https://supabase.com/dashboard
2. **Select your project**: `vvbcfcnzfwohenjxjlzh`
3. **Navigate to SQL Editor**
4. **Copy and paste each migration file** in order:

### Migration 001: User Profiles
```sql
-- Copy content from supabase/migrations/001_create_user_profiles.sql
```

### Migration 002: Financial Accounts
```sql
-- Copy content from supabase/migrations/002_create_financial_accounts.sql
```

### Migration 003: Income Management
```sql
-- Copy content from supabase/migrations/003_create_income_management.sql
```

### Migration 004: Budget Management
```sql
-- Copy content from supabase/migrations/004_create_budget_management.sql
```

### Migration 005: Expenses and Bills
```sql
-- Copy content from supabase/migrations/005_create_expenses_and_bills.sql
```

### Migration 006: Calendar Events
```sql
-- Copy content from supabase/migrations/006_create_calendar_events.sql
```

### Migration 007: Functions and Triggers
```sql
-- Copy content from supabase/migrations/007_create_functions_and_triggers.sql
```

### Migration 008: Views and Analytics
```sql
-- Copy content from supabase/migrations/008_create_views_and_analytics.sql
```

### Migration 009: Enhanced Security Policies
```sql
-- Copy content from supabase/migrations/009_enhanced_security_policies.sql
```

### Migration 010: Security Functions
```sql
-- Copy content from supabase/migrations/010_security_functions.sql
```

### Migration 011: Audit and Constraints
```sql
-- Copy content from supabase/migrations/011_audit_and_constraints.sql
```

### Migration 012: Rate Limiting
```sql
-- Copy content from supabase/migrations/012_rate_limiting.sql
```

## 🧪 Step 4: Test the Application

After applying migrations:

1. **Start the development server**:
   ```bash
   npm run dev
   ```

2. **Visit the application**: http://localhost:3000

3. **Check browser console** for any errors

4. **Test each page**:
   - Financial Account: http://localhost:3000/financial-account
   - Budget Center: http://localhost:3000/budget-center
   - Bill Centre: http://localhost:3000/bill-centre
   - Calendar: http://localhost:3000/calendar

## 🔍 Step 5: Debug Information

Each page now includes a **Debug Information Panel** that shows:
- Data loading status
- Error messages (if any)
- Raw data from Supabase
- Timestamps and counts

This will help you troubleshoot any issues with data loading.

## 🚨 Common Issues and Solutions

### Issue 1: Permission Denied
**Solution**: Generate new access token in Supabase dashboard

### Issue 2: Migration Already Applied
**Solution**: Check migration status with `supabase migration list`

### Issue 3: RLS Policies Blocking Data
**Solution**: Ensure you're authenticated and policies are correctly configured

### Issue 4: Environment Variables Not Loading
**Solution**: Check `.env.local` file and restart the development server

## 📱 Testing Data Flow

1. **Create a test user** through the signup process
2. **Add a financial account** to test CRUD operations
3. **Create some bills** to test bill management
4. **Add calendar events** to test calendar functionality

## 🔐 Security Notes

- All data is protected by Row Level Security (RLS)
- Users can only access their own data
- Service role key should be kept secure (server-side only)
- Anonymous key is safe for client-side use

## 📞 Support

If you encounter issues:
1. Check the debug information on each page
2. Review browser console for errors
3. Check Supabase dashboard logs
4. Verify environment variables are correct

## ✅ Success Indicators

You'll know everything is working when:
- ✅ All pages load without errors
- ✅ Debug panels show data counts > 0
- ✅ No console errors in browser
- ✅ Data persists between page refreshes
- ✅ CRUD operations work (create, read, update, delete)

---

**Next Steps**: Once migrations are applied, test the application and let me know if you encounter any issues!
