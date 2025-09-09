"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export interface DashboardMetrics {
  netWorth: number
  monthlyIncome: number
  monthlyExpenses: number
  monthlySavings: number
  budgetUtilization: number
  accountBalances: AccountBalance[]
  recentTransactions: RecentTransaction[]
  budgetStatus: BudgetStatus[]
  spendingTrends: SpendingTrend[]
}

export interface AccountBalance {
  id: string
  name: string
  type: string
  balance: number
  currency: string
  lastUpdated: string
}

export interface RecentTransaction {
  id: string
  name: string
  amount: number
  type: string
  category: string
  date: string
  budgetName?: string
  accountName?: string
}

export interface BudgetStatus {
  id: string
  category: string
  subcategory?: string
  budgeted: number
  actual: number
  remaining: number
  utilization: number
  status: "under" | "at" | "over"
}

export interface SpendingTrend {
  month: string
  income: number
  expenses: number
  savings: number
}

export async function getDashboardMetrics(month?: string): Promise<{ success: boolean; error: string | null; data?: DashboardMetrics }> {
  try {
    const supabase = await createClient()

    // Get current user
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    if (userError || !user) {
      return { success: false, error: "User not authenticated" }
    }

    const targetMonth = month || new Date().toISOString().slice(0, 7) // YYYY-MM format

    // Load all data in parallel
    const [
      accountsResult,
      transactionsResult,
      budgetsResult,
      overviewResult
    ] = await Promise.all([
      supabase
        .from("financial_accounts")
        .select("id, account_name, account_type, balance, currency, updated_at")
        .eq("user_id", user.id)
        .eq("is_active", true),
      
      supabase
        .from("unified_transactions")
        .select("id, name, amount, type, category, date, budget_id, account_id, status")
        .eq("user_id", user.id)
        .eq("status", "completed")
        .gte("date", `${targetMonth}-01`)
        .lte("date", `${targetMonth}-31`)
        .order("date", { ascending: false })
        .limit(10),
      
      supabase
        .from("monthly_budgets")
        .select("id, category, subcategory, budgeted_amount, actual_spent, remaining_amount")
        .eq("user_id", user.id)
        .eq("budget_month", targetMonth)
        .eq("is_active", true),
      
      supabase
        .from("financial_overview")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle()
    ])

    if (accountsResult.error) {
      console.error("Error fetching accounts:", accountsResult.error)
      return { success: false, error: accountsResult.error.message }
    }

    if (transactionsResult.error) {
      console.error("Error fetching transactions:", transactionsResult.error)
      return { success: false, error: transactionsResult.error.message }
    }

    if (budgetsResult.error) {
      console.error("Error fetching budgets:", budgetsResult.error)
      return { success: false, error: budgetsResult.error.message }
    }

    // Process account balances
    const accountBalances: AccountBalance[] = (accountsResult.data || []).map(account => ({
      id: account.id,
      name: account.account_name,
      type: account.account_type,
      balance: account.balance,
      currency: account.currency,
      lastUpdated: account.updated_at
    }))

    // Process recent transactions
    const recentTransactions: RecentTransaction[] = (transactionsResult.data || []).map(transaction => ({
      id: transaction.id,
      name: transaction.name,
      amount: transaction.amount,
      type: transaction.type,
      category: transaction.category,
      date: transaction.date
    }))

    // Process budget status
    const budgetStatus: BudgetStatus[] = (budgetsResult.data || []).map(budget => {
      const actual = budget.actual_spent || 0
      const remaining = budget.remaining_amount || (budget.budgeted_amount - actual)
      const utilization = (actual / budget.budgeted_amount) * 100
      
      let status: "under" | "at" | "over" = "under"
      if (utilization >= 100) status = "over"
      else if (utilization >= 90) status = "at"

      return {
        id: budget.id,
        category: budget.category,
        subcategory: budget.subcategory,
        budgeted: budget.budgeted_amount,
        actual,
        remaining,
        utilization,
        status
      }
    })

    // Calculate spending trends for last 6 months
    const spendingTrends: SpendingTrend[] = []
    for (let i = 5; i >= 0; i--) {
      const trendMonth = new Date()
      trendMonth.setMonth(trendMonth.getMonth() - i)
      const monthStr = trendMonth.toISOString().slice(0, 7)
      
      // Get transactions for this month
      const { data: monthTransactions } = await supabase
        .from("unified_transactions")
        .select("amount, type")
        .eq("user_id", user.id)
        .eq("status", "completed")
        .gte("date", `${monthStr}-01`)
        .lte("date", `${monthStr}-31`)

      const income = monthTransactions?.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0) || 0
      const expenses = monthTransactions?.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0) || 0
      const savings = income - expenses

      spendingTrends.push({
        month: monthStr,
        income,
        expenses,
        savings
      })
    }

    // Calculate overall metrics
    const netWorth = accountBalances.reduce((sum, account) => sum + account.balance, 0)
    const monthlyIncome = recentTransactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0)
    const monthlyExpenses = recentTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0)
    const monthlySavings = monthlyIncome - monthlyExpenses
    
    const totalBudgeted = budgetStatus.reduce((sum, budget) => sum + budget.budgeted, 0)
    const totalActual = budgetStatus.reduce((sum, budget) => sum + budget.actual, 0)
    const budgetUtilization = totalBudgeted > 0 ? (totalActual / totalBudgeted) * 100 : 0

    const dashboardData: DashboardMetrics = {
      netWorth,
      monthlyIncome,
      monthlyExpenses,
      monthlySavings,
      budgetUtilization,
      accountBalances,
      recentTransactions,
      budgetStatus,
      spendingTrends
    }

    return { success: true, error: null, data: dashboardData }
  } catch (error) {
    console.error("Error fetching dashboard metrics:", error)
    return { success: false, error: "An unexpected error occurred" }
  }
}

export async function getFinancialInsights(): Promise<{ success: boolean; error: string | null; data?: any }> {
  try {
    const supabase = await createClient()

    // Get current user
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    if (userError || !user) {
      return { success: false, error: "User not authenticated" }
    }

    const currentMonth = new Date().toISOString().slice(0, 7)

    // Get spending patterns
    const { data: spendingPatterns } = await supabase
      .from("unified_transactions")
      .select("category, amount, type")
      .eq("user_id", user.id)
      .eq("type", "expense")
      .eq("status", "completed")
      .gte("date", `${currentMonth}-01`)
      .lte("date", `${currentMonth}-31`)

    // Get budget performance
    const { data: budgetPerformance } = await supabase
      .from("monthly_budgets")
      .select("category, budgeted_amount, actual_spent")
      .eq("user_id", user.id)
      .eq("budget_month", currentMonth)
      .eq("is_active", true)

    // Analyze spending patterns
    const categorySpending = spendingPatterns?.reduce((acc, transaction) => {
      const category = transaction.category
      acc[category] = (acc[category] || 0) + transaction.amount
      return acc
    }, {} as Record<string, number>) || {}

    // Find top spending category
    const topSpendingCategory = Object.entries(categorySpending)
      .sort(([,a], [,b]) => b - a)[0]

    // Analyze budget performance
    const budgetAnalysis = budgetPerformance?.map(budget => {
      const utilization = budget.actual_spent / budget.budgeted_amount
      return {
        category: budget.category,
        budgeted: budget.budgeted_amount,
        actual: budget.actual_spent,
        utilization,
        status: utilization > 1 ? "over" : utilization > 0.8 ? "warning" : "good"
      }
    }) || []

    // Generate insights
    const insights = {
      topSpendingCategory: topSpendingCategory ? {
        category: topSpendingCategory[0],
        amount: topSpendingCategory[1]
      } : null,
      budgetWarnings: budgetAnalysis.filter(b => b.status === "over" || b.status === "warning"),
      savingsOpportunity: Object.values(categorySpending).reduce((sum, amount) => sum + amount, 0) * 0.1, // 10% savings potential
      recommendations: [] as string[]
    }

    // Add recommendations based on analysis
    if (insights.topSpendingCategory && insights.topSpendingCategory.amount > 1000) {
      insights.recommendations.push(`Consider reviewing your ${insights.topSpendingCategory.category} spending`)
    }

    if (insights.budgetWarnings.length > 0) {
      insights.recommendations.push(`You have ${insights.budgetWarnings.length} budget categories that need attention`)
    }

    if (insights.savingsOpportunity > 500) {
      insights.recommendations.push(`You could potentially save ${insights.savingsOpportunity.toFixed(0)} this month`)
    }

    return { success: true, error: null, data: insights }
  } catch (error) {
    console.error("Error fetching financial insights:", error)
    return { success: false, error: "An unexpected error occurred" }
  }
}
