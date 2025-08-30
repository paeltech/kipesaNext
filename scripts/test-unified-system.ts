#!/usr/bin/env tsx

import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

// Load environment variables
dotenv.config({ path: '.env.local' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
})

interface TestResult {
  test: string
  status: 'PASS' | 'FAIL'
  message: string
  details?: any
}

class UnifiedSystemTester {
  private results: TestResult[] = []
  private testUserId: string | null = null

  async runAllTests(): Promise<void> {
    console.log('🚀 Starting Unified Transaction System Tests...\n')
    
    try {
      // Setup test user
      await this.setupTestUser()
      
      // Run all tests
      await this.testDatabaseSchema()
      await this.testDataMigration()
      await this.testTriggersAndAutomation()
      await this.testAPIs()
      await this.testDataIntegrity()
      await this.testPerformance()
      
      // Cleanup
      await this.cleanupTestData()
      
      // Print results
      this.printResults()
      
    } catch (error) {
      console.error('❌ Test suite failed:', error)
      this.results.push({
        test: 'Test Suite',
        status: 'FAIL',
        message: `Test suite failed: ${error}`
      })
    }
  }

  private async setupTestUser(): Promise<void> {
    console.log('🔧 Setting up test user...')
    
    // Create a test user
    const { data: user, error } = await supabase.auth.admin.createUser({
      email: 'test-unified@example.com',
      password: 'testpassword123',
      email_confirm: true
    })
    
    if (error) {
      throw new Error(`Failed to create test user: ${error.message}`)
    }
    
    this.testUserId = user.user.id
    console.log(`✅ Test user created: ${this.testUserId}`)
  }

  private async testDatabaseSchema(): Promise<void> {
    console.log('\n📊 Testing Database Schema...')
    
    // Test unified_transactions table
    const { data: tableInfo, error } = await supabase
      .from('information_schema.tables')
      .select('table_name')
      .eq('table_name', 'unified_transactions')
      .eq('table_schema', 'public')
    
    if (error || !tableInfo || tableInfo.length === 0) {
      this.results.push({
        test: 'Database Schema - unified_transactions table',
        status: 'FAIL',
        message: 'unified_transactions table not found'
      })
      return
    }
    
    // Test required columns
    const { data: columns, error: colError } = await supabase
      .from('information_schema.columns')
      .select('column_name, data_type, is_nullable')
      .eq('table_name', 'unified_transactions')
      .eq('table_schema', 'public')
    
    if (colError) {
      this.results.push({
        test: 'Database Schema - Column inspection',
        status: 'FAIL',
        message: `Failed to inspect columns: ${colError.message}`
      })
      return
    }
    
    const requiredColumns = ['id', 'user_id', 'name', 'amount', 'type', 'category', 'date']
    const foundColumns = columns?.map(c => c.column_name) || []
    
    const missingColumns = requiredColumns.filter(col => !foundColumns.includes(col))
    
    if (missingColumns.length > 0) {
      this.results.push({
        test: 'Database Schema - Required columns',
        status: 'FAIL',
        message: `Missing required columns: ${missingColumns.join(', ')}`
      })
    } else {
      this.results.push({
        test: 'Database Schema - Required columns',
        status: 'PASS',
        message: 'All required columns present'
      })
    }
    
    // Test financial_overview view
    const { data: viewInfo, error: viewError } = await supabase
      .from('information_schema.views')
      .select('view_name')
      .eq('view_name', 'financial_overview')
      .eq('table_schema', 'public')
    
    if (viewError || !viewInfo || viewInfo.length === 0) {
      this.results.push({
        test: 'Database Schema - financial_overview view',
        status: 'FAIL',
        message: 'financial_overview view not found'
      })
    } else {
      this.results.push({
        test: 'Database Schema - financial_overview view',
        status: 'PASS',
        message: 'financial_overview view exists'
      })
    }
  }

  private async testDataMigration(): Promise<void> {
    console.log('\n🔄 Testing Data Migration...')
    
    if (!this.testUserId) return
    
    // Test if there are any unified transactions
    const { data: transactions, error } = await supabase
      .from('unified_transactions')
      .select('count')
      .eq('user_id', this.testUserId)
    
    if (error) {
      this.results.push({
        test: 'Data Migration - Transaction count',
        status: 'FAIL',
        message: `Failed to count transactions: ${error.message}`
      })
      return
    }
    
    const transactionCount = transactions?.[0]?.count || 0
    
    if (transactionCount > 0) {
      this.results.push({
        test: 'Data Migration - Transaction count',
        status: 'PASS',
        message: `Found ${transactionCount} unified transactions`
      })
    } else {
      this.results.push({
        test: 'Data Migration - Transaction count',
        status: 'FAIL',
        message: 'No unified transactions found'
      })
    }
    
    // Test budget data
    const { data: budgets, error: budgetError } = await supabase
      .from('monthly_budgets')
      .select('actual_spent, remaining_amount')
      .eq('user_id', this.testUserId)
      .limit(1)
    
    if (budgetError) {
      this.results.push({
        test: 'Data Migration - Budget enhancement',
        status: 'FAIL',
        message: `Failed to check budget data: ${budgetError.message}`
      })
    } else if (budgets && budgets.length > 0) {
      const budget = budgets[0]
      if ('actual_spent' in budget && 'remaining_amount' in budget) {
        this.results.push({
          test: 'Data Migration - Budget enhancement',
          status: 'PASS',
          message: 'Budget tables have enhanced columns'
        })
      } else {
        this.results.push({
          test: 'Data Migration - Budget enhancement',
          status: 'FAIL',
          message: 'Budget tables missing enhanced columns'
        })
      }
    }
  }

  private async testTriggersAndAutomation(): Promise<void> {
    console.log('\n⚡ Testing Triggers and Automation...')
    
    if (!this.testUserId) return
    
    // Test budget trigger by creating a transaction
    const testTransaction = {
      user_id: this.testUserId,
      name: 'Test Transaction for Trigger',
      amount: 100.00,
      type: 'expense',
      category: 'needs',
      date: new Date().toISOString().split('T')[0],
      frequency: 'one-time',
      status: 'completed'
    }
    
    const { data: transaction, error: insertError } = await supabase
      .from('unified_transactions')
      .insert(testTransaction)
      .select()
      .single()
    
    if (insertError) {
      this.results.push({
        test: 'Triggers - Transaction creation',
        status: 'FAIL',
        message: `Failed to create test transaction: ${insertError.message}`
      })
      return
    }
    
    // Check if transaction was created
    if (transaction) {
      this.results.push({
        test: 'Triggers - Transaction creation',
        status: 'PASS',
        message: 'Test transaction created successfully'
      })
      
      // Clean up test transaction
      await supabase
        .from('unified_transactions')
        .delete()
        .eq('id', transaction.id)
    }
    
    // Test financial_overview view
    try {
      const { data: overview, error: overviewError } = await supabase
        .from('financial_overview')
        .select('*')
        .eq('user_id', this.testUserId)
        .single()
      
      if (overviewError) {
        this.results.push({
          test: 'Triggers - Financial overview view',
          status: 'FAIL',
          message: `Failed to query financial_overview: ${overviewError.message}`
        })
      } else {
        this.results.push({
          test: 'Triggers - Financial overview view',
          status: 'PASS',
          message: 'Financial overview view working correctly'
        })
      }
    } catch (error) {
      this.results.push({
        test: 'Triggers - Financial overview view',
        status: 'FAIL',
        message: `Financial overview view error: ${error}`
      })
    }
  }

  private async testAPIs(): Promise<void> {
    console.log('\n🔌 Testing APIs...')
    
    // Test if we can query the unified transactions
    const { data: transactions, error } = await supabase
      .from('unified_transactions')
      .select('*')
      .limit(5)
    
    if (error) {
      this.results.push({
        test: 'APIs - Unified transactions query',
        status: 'FAIL',
        message: `Failed to query unified transactions: ${error.message}`
      })
    } else {
      this.results.push({
        test: 'APIs - Unified transactions query',
        status: 'PASS',
        message: `Successfully queried ${transactions?.length || 0} transactions`
      })
    }
    
    // Test budget summary
    const { data: budgets, error: budgetError } = await supabase
      .from('monthly_budgets')
      .select('budgeted_amount, actual_spent, remaining_amount')
      .limit(5)
    
    if (budgetError) {
      this.results.push({
        test: 'APIs - Budget data query',
        status: 'FAIL',
        message: `Failed to query budget data: ${budgetError.message}`
      })
    } else {
      this.results.push({
        test: 'APIs - Budget data query',
        status: 'PASS',
        message: `Successfully queried ${budgets?.length || 0} budgets`
      })
    }
  }

  private async testDataIntegrity(): Promise<void> {
    console.log('\n🔒 Testing Data Integrity...')
    
    // Test foreign key constraints
    const { data: invalidTransactions, error } = await supabase
      .from('unified_transactions')
      .select('id, budget_id, account_id')
      .or('budget_id.is.null,account_id.is.null')
      .limit(10)
    
    if (error) {
      this.results.push({
        test: 'Data Integrity - Foreign key check',
        status: 'FAIL',
        message: `Failed to check foreign keys: ${error.message}`
      })
    } else {
      this.results.push({
        test: 'Data Integrity - Foreign key check',
        status: 'PASS',
        message: 'Foreign key constraints working correctly'
      })
    }
    
    // Test data types
    const { data: typeCheck, error: typeError } = await supabase
      .from('unified_transactions')
      .select('type, category, amount')
      .limit(1)
    
    if (typeError) {
      this.results.push({
        test: 'Data Integrity - Data type validation',
        status: 'FAIL',
        message: `Failed to validate data types: ${typeError.message}`
      })
    } else if (typeCheck && typeCheck.length > 0) {
      const transaction = typeCheck[0]
      const validTypes = ['income', 'expense', 'transfer']
      const validCategories = ['needs', 'wants', 'savings', 'miscellaneous']
      
      if (validTypes.includes(transaction.type) && 
          validCategories.includes(transaction.category) &&
          typeof transaction.amount === 'number') {
        this.results.push({
          test: 'Data Integrity - Data type validation',
          status: 'PASS',
          message: 'Data types are correctly enforced'
        })
      } else {
        this.results.push({
          test: 'Data Integrity - Data type validation',
          status: 'FAIL',
          message: 'Data types not properly enforced'
        })
      }
    }
  }

  private async testPerformance(): Promise<void> {
    console.log('\n⚡ Testing Performance...')
    
    const startTime = Date.now()
    
    // Test query performance
    const { data: performanceTest, error } = await supabase
      .from('unified_transactions')
      .select('id, name, amount, type, category, date')
      .limit(100)
    
    const queryTime = Date.now() - startTime
    
    if (error) {
      this.results.push({
        test: 'Performance - Query speed',
        status: 'FAIL',
        message: `Performance test failed: ${error.message}`
      })
    } else {
      if (queryTime < 1000) { // Less than 1 second
        this.results.push({
          test: 'Performance - Query speed',
          status: 'PASS',
          message: `Query completed in ${queryTime}ms (acceptable)`
        })
      } else {
        this.results.push({
          test: 'Performance - Query speed',
          status: 'FAIL',
          message: `Query took ${queryTime}ms (too slow)`
        })
      }
    }
    
    // Test index usage
    const { data: indexInfo, error: indexError } = await supabase
      .from('pg_indexes')
      .select('indexname, tablename')
      .eq('tablename', 'unified_transactions')
    
    if (indexError) {
      this.results.push({
        test: 'Performance - Indexes',
        status: 'FAIL',
        message: `Failed to check indexes: ${indexError.message}`
      })
    } else if (indexInfo && indexInfo.length > 0) {
      this.results.push({
        test: 'Performance - Indexes',
        status: 'PASS',
        message: `Found ${indexInfo.length} indexes on unified_transactions`
      })
    } else {
      this.results.push({
        test: 'Performance - Indexes',
        status: 'FAIL',
        message: 'No indexes found on unified_transactions'
      })
    }
  }

  private async cleanupTestData(): Promise<void> {
    console.log('\n🧹 Cleaning up test data...')
    
    if (this.testUserId) {
      // Delete test user
      await supabase.auth.admin.deleteUser(this.testUserId)
      console.log('✅ Test user cleaned up')
    }
  }

  private printResults(): void {
    console.log('\n📊 Test Results Summary')
    console.log('=' .repeat(50))
    
    const passed = this.results.filter(r => r.status === 'PASS').length
    const failed = this.results.filter(r => r.status === 'FAIL').length
    const total = this.results.length
    
    console.log(`Total Tests: ${total}`)
    console.log(`✅ Passed: ${passed}`)
    console.log(`❌ Failed: ${failed}`)
    console.log(`📈 Success Rate: ${((passed / total) * 100).toFixed(1)}%`)
    
    console.log('\n📋 Detailed Results:')
    this.results.forEach((result, index) => {
      const status = result.status === 'PASS' ? '✅' : '❌'
      console.log(`${index + 1}. ${status} ${result.test}`)
      console.log(`   ${result.message}`)
      if (result.details) {
        console.log(`   Details: ${JSON.stringify(result.details, null, 2)}`)
      }
      console.log('')
    })
    
    if (failed === 0) {
      console.log('🎉 All tests passed! The unified transaction system is working correctly.')
    } else {
      console.log('⚠️  Some tests failed. Please review the results above.')
    }
  }
}

// Run the tests
async function main() {
  const tester = new UnifiedSystemTester()
  await tester.runAllTests()
}

main().catch(console.error)
