import { createClient } from "@/lib/supabase/client"

// Debug utilities for development
export class SupabaseDebugger {
  private supabase = createClient()

  // Log all Supabase operations
  enableQueryLogging() {
    if (process.env.NODE_ENV !== "development") return

    // Override the from method to log queries
    const originalFrom = this.supabase.from.bind(this.supabase)
    this.supabase.from = (table: string) => {
      console.log(`[Supabase Query] Accessing table: ${table}`)
      return originalFrom(table)
    }
  }

  // Check current user session
  async debugAuth() {
    const {
      data: { session },
      error,
    } = await this.supabase.auth.getSession()

    console.group("[Supabase Auth Debug]")
    console.log("Session exists:", !!session)
    console.log("User ID:", session?.user?.id || "Not authenticated")
    console.log("Email:", session?.user?.email || "N/A")
    console.log("Session expires:", session?.expires_at ? new Date(session.expires_at * 1000) : "N/A")
    if (error) console.error("Auth error:", error)
    console.groupEnd()

    return { session, error }
  }

  // Debug RLS policies
  async debugRLS(table: string, userId?: string) {
    console.group(`[RLS Debug] Testing ${table}`)

    try {
      // Test select without filters
      const { data: allData, error: allError } = await this.supabase.from(table).select("*").limit(5)

      console.log("Select all (should be filtered by RLS):", {
        count: allData?.length || 0,
        error: allError?.message,
      })

      // Test select with user filter if userId provided
      if (userId) {
        const { data: userData, error: userError } = await this.supabase
          .from(table)
          .select("*")
          .eq("user_id", userId)
          .limit(5)

        console.log("Select with user_id filter:", {
          count: userData?.length || 0,
          error: userError?.message,
        })
      }
    } catch (error) {
      console.error("RLS debug error:", error)
    }

    console.groupEnd()
  }

  // Debug database performance
  async debugPerformance(table: string, operation: () => Promise<any>) {
    const startTime = performance.now()

    try {
      const result = await operation()
      const endTime = performance.now()

      console.log(`[Performance] ${table} operation took ${(endTime - startTime).toFixed(2)}ms`)
      return result
    } catch (error) {
      const endTime = performance.now()
      console.error(`[Performance] ${table} operation failed after ${(endTime - startTime).toFixed(2)}ms:`, error)
      throw error
    }
  }

  // Debug environment variables
  debugEnvironment() {
    console.group("[Environment Debug]")
    console.log("Supabase URL:", process.env.NEXT_PUBLIC_SUPABASE_URL ? "✅ Set" : "❌ Missing")
    console.log("Supabase Anon Key:", process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? "✅ Set" : "❌ Missing")
    console.log("Service Role Key:", process.env.SUPABASE_SERVICE_ROLE_KEY ? "✅ Set" : "❌ Missing")
    console.log("Site URL:", process.env.NEXT_PUBLIC_SITE_URL || "Not set")
    console.log("Node Environment:", process.env.NODE_ENV)
    console.groupEnd()
  }

  // Test specific queries
  async testQuery(table: string, query: any) {
    console.group(`[Query Test] ${table}`)
    console.log("Query:", query)

    try {
      const startTime = performance.now()
      const result = await query
      const endTime = performance.now()

      console.log("Result:", {
        success: !result.error,
        count: result.data?.length || 0,
        time: `${(endTime - startTime).toFixed(2)}ms`,
        error: result.error?.message,
      })

      return result
    } catch (error) {
      console.error("Query failed:", error)
      throw error
    } finally {
      console.groupEnd()
    }
  }
}

// Global debug instance
export const supabaseDebugger = new SupabaseDebugger()

// Debug helpers for development
export const debugHelpers = {
  // Quick auth check
  checkAuth: () => supabaseDebugger.debugAuth(),

  // Quick environment check
  checkEnv: () => supabaseDebugger.debugEnvironment(),

  // Enable query logging
  enableLogging: () => supabaseDebugger.enableQueryLogging(),

  // Test RLS for common tables
  testRLS: async (userId: string) => {
    await supabaseDebugger.debugRLS("users_profile", userId)
    await supabaseDebugger.debugRLS("financial_accounts", userId)
    await supabaseDebugger.debugRLS("expenses", userId)
    await supabaseDebugger.debugRLS("bills", userId)
  },
}

// Development-only global access
if (process.env.NODE_ENV === "development") {
  ;(globalThis as any).supabaseDebug = debugHelpers
}
