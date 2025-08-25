import { SupabaseTestUtils } from "./supabase-test-utils"
import { createFinancialAccount, getFinancialAccounts, createExpense, getExpenses } from "@/lib/actions"

// Integration tests for Supabase operations
export class IntegrationTests {
  private testUtils: SupabaseTestUtils
  private testUserId: string

  constructor(testUserId: string) {
    this.testUtils = new SupabaseTestUtils()
    this.testUserId = testUserId
  }

  async runAllTests(): Promise<{ success: boolean; results: any[]; summary: any }> {
    const results = []
    let passed = 0
    let failed = 0

    console.log("🧪 Starting Supabase Integration Tests...")

    // Test 1: Database Connection
    console.log("1. Testing database connection...")
    const connectionTest = await this.testUtils.testConnection()
    results.push({ test: "Database Connection", ...connectionTest })
    connectionTest.success ? passed++ : failed++

    // Test 2: Authentication
    console.log("2. Testing authentication...")
    const authTest = await this.testUtils.testAuth()
    results.push({ test: "Authentication", ...authTest })
    authTest.success ? passed++ : failed++

    // Test 3: RLS Policies
    console.log("3. Testing RLS policies...")
    const rlsTest = await this.testUtils.testRLSPolicies(this.testUserId)
    results.push({ test: "RLS Policies", ...rlsTest })
    rlsTest.success ? passed++ : failed++

    // Test 4: CRUD Operations
    console.log("4. Testing CRUD operations...")
    const crudTest = await this.testCRUDOperations()
    results.push({ test: "CRUD Operations", ...crudTest })
    crudTest.success ? passed++ : failed++

    // Test 5: Database Functions
    console.log("5. Testing database functions...")
    const functionsTest = await this.testUtils.testDatabaseFunctions()
    results.push({ test: "Database Functions", ...functionsTest })
    functionsTest.success ? passed++ : failed++

    // Cleanup
    console.log("🧹 Cleaning up test data...")
    await this.testUtils.cleanupTestData(this.testUserId)

    const summary = {
      total: results.length,
      passed,
      failed,
      success: failed === 0,
    }

    console.log(`✅ Tests completed: ${passed}/${results.length} passed`)

    return { success: summary.success, results, summary }
  }

  private async testCRUDOperations(): Promise<{ success: boolean; details: any[]; error?: string }> {
    try {
      const details = []

      // Test creating financial account
      const accountFormData = new FormData()
      accountFormData.append("account_name", "Test Integration Account")
      accountFormData.append("account_type", "bank")
      accountFormData.append("bank_name", "Integration Test Bank")
      accountFormData.append("balance", "5000")

      const createAccountResult = await createFinancialAccount(accountFormData)
      details.push({ operation: "Create Account", success: createAccountResult.success })

      // Test reading financial accounts
      const getAccountsResult = await getFinancialAccounts()
      details.push({
        operation: "Get Accounts",
        success: !getAccountsResult.error,
        count: getAccountsResult.data?.length || 0,
      })

      // Test creating expense
      const expenseFormData = new FormData()
      expenseFormData.append("expense_name", "Test Integration Expense")
      expenseFormData.append("category", "needs")
      expenseFormData.append("amount", "250")
      expenseFormData.append("expense_date", new Date().toISOString().split("T")[0])
      expenseFormData.append("frequency", "one-time")

      const createExpenseResult = await createExpense(expenseFormData)
      details.push({ operation: "Create Expense", success: createExpenseResult.success })

      // Test reading expenses
      const getExpensesResult = await getExpenses()
      details.push({
        operation: "Get Expenses",
        success: !getExpensesResult.error,
        count: getExpensesResult.data?.length || 0,
      })

      const allSuccessful = details.every((d) => d.success)
      return { success: allSuccessful, details }
    } catch (error) {
      return { success: false, details: [], error: "CRUD operations test failed" }
    }
  }
}

// Test runner utility
export async function runSupabaseTests(userId?: string): Promise<void> {
  if (!userId) {
    console.error("❌ User ID required for integration tests")
    return
  }

  const tests = new IntegrationTests(userId)
  const results = await tests.runAllTests()

  if (results.success) {
    console.log("🎉 All integration tests passed!")
  } else {
    console.error("❌ Some integration tests failed:")
    results.results.forEach((result) => {
      if (!result.success) {
        console.error(`  - ${result.test}: ${result.error}`)
      }
    })
  }
}
