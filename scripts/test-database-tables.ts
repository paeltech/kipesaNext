#!/usr/bin/env tsx

import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

// Load environment variables
dotenv.config({ path: '.env' })

async function testDatabaseTables() {
  console.log('🔍 Testing Database Tables After Migrations...\n')

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!supabaseUrl || !supabaseAnonKey) {
    console.log('❌ Missing environment variables')
    return
  }

  const supabase = createClient(supabaseUrl, supabaseAnonKey)

  // List of tables that should exist after migrations
  const expectedTables = [
    'users_profile',
    'financial_accounts',
    'account_breakdowns',
    'income_sources',
    'income_breakdowns',
    'monthly_budgets',
    'budget_tracking',
    'expenses',
    'bills',
    'calendar_events'
  ]

  console.log('📋 Testing Table Access...\n')

  for (const tableName of expectedTables) {
    try {
      console.log(`🔍 Testing table: ${tableName}`)
      
      // Try to get the table schema
      const { data, error } = await supabase
        .from(tableName)
        .select('*')
        .limit(1)
      
      if (error) {
        if (error.code === 'PGRST116') {
          console.log(`  ❌ Table '${tableName}' not found`)
        } else if (error.code === '42501') {
          console.log(`  ✅ Table '${tableName}' exists but access denied (RLS working)`)
        } else {
          console.log(`  ⚠️  Table '${tableName}' error: ${error.message}`)
        }
      } else {
        console.log(`  ✅ Table '${tableName}' accessible`)
        console.log(`  📊 Sample data: ${JSON.stringify(data)}`)
      }
    } catch (err) {
      console.log(`  ❌ Table '${tableName}' test failed: ${err}`)
    }
    console.log('')
  }

  // Test a simple query that should work
  console.log('🧪 Testing Simple Query...')
  try {
    const { data, error } = await supabase
      .from('users_profile')
      .select('id')
      .limit(1)
    
    if (error) {
      console.log(`  ❌ Query failed: ${error.message}`)
      console.log(`  🔍 Error code: ${error.code}`)
    } else {
      console.log(`  ✅ Query successful`)
      console.log(`  📊 Result: ${JSON.stringify(data)}`)
    }
  } catch (err) {
    console.log(`  ❌ Query exception: ${err}`)
  }

  console.log('\n✅ Database table test completed!')
}

// Run the test
testDatabaseTables().catch(console.error)
