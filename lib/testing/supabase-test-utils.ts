// import { createClient } from "@/lib/supabase/server"

// // Test utilities for Supabase integration
// export class SupabaseTestUtils {
//   private supabase: ReturnType<typeof createClient>

//   constructor() {
//     this.supabase = createClient()
//   }

//   // Test database connection
//   async testConnection(): Promise<{ success: boolean; error?: string }> {
//     try {
//       const { data, error } = await this.supabase.from("users_profile").select("count").limit(1)

//       if (error) {
//         return { success: false, error: error.message }
//       }

//       return { success: true }
//     } catch (error) {
//       return { success: false, error: "Failed to connect to database" }
//     }
//   }

//   // Test authentication
//   async testAuth(): Promise<{ success: boolean; user?: any; error?: string }> {
//     try {
//       const {
//         data: { user },
//         error,
//       } = await this.supabase.auth.getUser()

//       if (error) {
//         return { success: false, error: error.message }
//       }

//       return { success: true, user }
//     } catch (error) {
//       return { success: false, error: "Authentication test failed" }
//     }
//   }

//   // Test RLS policies
//   async testRLSPolicies(userId: string): Promise<{ success: boolean; results: any[]; error?: string }> {
//     try {
//       const results = []

//       // Test users_profile access
//       const { data: profile, error: profileError } = await this.supabase
//         .from("users_profile")
//         .select("*")
//         .eq("id", userId)
//         .single()

//       results.push({
//         table: "users_profile",
//         success: !profileError,
//         error: profileError?.message,
//         hasData: !!profile,
//       })

//       // Test financial_accounts access
//       const { data: accounts, error: accountsError } = await this.supabase
//         .from("financial_accounts")
//         .select("*")
//         .eq("user_id", userId)

//       results.push({
//         table: "financial_accounts",
//         success: !accountsError,
//         error: accountsError?.message,
//         count: accounts?.length || 0,
//       })

//       // Test expenses access
//       const { data: expenses, error: expensesError } = await this.supabase
//         .from("expenses")
//         .select("*")
//         .eq("user_id", userId)
//         .limit(5)

//       results.push({
//         table: "expenses",
//         success: !expensesError,
//         error: expensesError?.message,
//         count: expenses?.length || 0,
//       })

//       return { success: true, results }
//     } catch (error) {
//       return { success: false, results: [], error: "RLS policy test failed" }
//     }
//   }

//   // Create test data
//   async createTestData(userId: string): Promise<{ success: boolean; data?: any; error?: string }> {
//     try {
//       // Create test financial account
//       const { data: account, error: accountError } = await this.supabase
//         .from("financial_accounts")
//         .insert({
//           user_id: userId,
//           account_name: "Test Integration Account",
//           account_type: "bank",
//           bank_name: "Integration Test Bank",
//           balance: 5000,
//           currency: "TZS",
//         })
//         .select()
//         .single()

//       if (accountError) {
//         return { success: false, error: accountError.message }
//       }

//       // Create test expense
//       const { data: expense, error: expenseError } = await this.supabase
//         .from("expenses")
//         .insert({
//           user_id: userId,
//           expense_name: "Test Integration Expense",
//           category: "needs",
//           amount: 250,
//           expense_date: new Date().toISOString().split("T")[0],
//           frequency: "one-time",
//         })
//         .select()
//         .single()

//       if (expenseError) {
//         return { success: false, error: expenseError.message }
//       }

//       return { success: true, data: { account, expense } }
//     } catch (error) {
//       return { success: false, error: "Failed to create test data" }
//     }
//   }

//   // Cleanup test data
//   async cleanupTestData(userId: string): Promise<{ success: boolean; error?: string }> {
//     try {
//       // Delete test expenses
//       await this.supabase.from("expenses").delete().eq("user_id", userId).eq("expense_name", "Test Integration Expense")
//       // Delete test accounts
//       await this.supabase.from("financial_accounts").delete().eq("user_id", userId).eq("account_name", "Test Integration Account")

//       return { success: true }
//     } catch (error) {
//       return { success: false, error: "Failed to cleanup test data" }
//     }
//   }

//   // Test database functions
//   async testDatabaseFunctions(): Promise<{ success: boolean; results: any[]; error?: string }> {
//     try {
//       const results = []

//       // Test get_total_net_worth function
//       const { data: netWorth, error: netWorthError } = await this.supabase.rpc("get_total_net_worth", {
//         user_id_param: "test-user-id",
//       })

//       results.push({
//         function: "get_total_net_worth",
//         success: !netWorthError,
//         error: netWorthError?.message,
//         result: netWorth,
//       })

//       return { success: true, results }
//     } catch (error) {
//       return { success: false, results: [], error: "Database functions test failed" }
//     }
//   }
// }

// Debug helper functions
export const debugSupabase = {
  logQuery: (table: string, operation: string, data?: any) => {
    if (process.env.NODE_ENV === "development") {
      console.log(`[Supabase Debug] ${operation} on ${table}:`, data)
    }
  },

  logError: (operation: string, error: any) => {
    if (process.env.NODE_ENV === "development") {
      console.error(`[Supabase Error] ${operation}:`, error)
    }
  },

  logAuth: (user: any) => {
    if (process.env.NODE_ENV === "development") {
      console.log("[Supabase Auth] Current user:", user?.id || "Not authenticated")
    }
  },
}
