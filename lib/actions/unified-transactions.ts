"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export interface UnifiedTransactionWithRelations {
  id: string
  user_id: string
  name: string
  amount: number
  type: "income" | "expense" | "transfer"
  category: "needs" | "wants" | "savings" | "miscellaneous"
  subcategory: string | null
  date: string
  frequency: "one-time" | "daily" | "weekly" | "monthly" | "yearly"
  budget_id: string | null
  account_id: string | null
  is_budgeted: boolean
  is_recurring: boolean
  related_bill_id: string | null
  status: "pending" | "completed" | "cancelled"
  description: string | null
  metadata: any
  created_at: string
  updated_at: string
  // Related data
  budget_name?: string
  budget_category?: string
  account_name?: string
  account_type?: string
}

export interface FinancialOverview {
  user_id: string
  full_name: string | null
  net_worth: number
  monthly_income: number
  monthly_expenses: number
  total_budgets: number
  over_budget_count: number
  total_accounts: number
  last_transaction_date: string | null
}

export async function createUnifiedTransaction(formData: FormData): Promise<{ success: boolean; error: string | null; data?: any }> {
  try {
    const supabase = await createClient()

    // Get current user
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    if (userError || !user) {
      return { success: false, error: "User not authenticated" }
    }

    // Extract form data
    const name = formData.get("name") as string
    const amount = parseFloat(formData.get("amount") as string)
    const type = formData.get("type") as "income" | "expense" | "transfer"
    const category = formData.get("category") as "needs" | "wants" | "savings" | "miscellaneous"
    const subcategory = formData.get("subcategory") as string
    const date = formData.get("date") as string
    const frequency = formData.get("frequency") as "one-time" | "daily" | "weekly" | "monthly" | "yearly"
    const description = formData.get("description") as string
    const budget_id = formData.get("budget_id") as string
    const account_id = formData.get("account_id") as string
    const related_bill_id = formData.get("related_bill_id") as string

    // Validate required fields
    if (!name || !amount || !type || !category || !date) {
      return { success: false, error: "Missing required fields" }
    }

    // Check if budget_id is "no-budget" and set to null
    const finalBudgetId = budget_id === "no-budget" ? null : budget_id
    const is_budgeted = !!finalBudgetId

    // Check if account_id is "no-account" and set to null
    const finalAccountId = account_id === "no-account" ? null : account_id

    // Insert unified transaction
    const { data, error } = await supabase
      .from("unified_transactions")
      .insert({
        user_id: user.id,
        name,
        amount,
        type,
        category,
        subcategory: subcategory || null,
        date,
        frequency: frequency || "one-time",
        description: description || null,
        budget_id: finalBudgetId,
        account_id: finalAccountId,
        is_budgeted,
        is_recurring: frequency !== "one-time",
        related_bill_id: related_bill_id || null,
        status: "completed"
      })
      .select()
      .single()

    if (error) {
      console.error("Error creating unified transaction:", error)
      return { success: false, error: error.message }
    }

    // Revalidate all related paths
    revalidatePath("/transactions")
    revalidatePath("/budget-center")
    revalidatePath("/financial-account")
    revalidatePath("/bill-centre")
    revalidatePath("/")

    return { success: true, error: null, data }
  } catch (error) {
    console.error("Error creating unified transaction:", error)
    return { success: false, error: "An unexpected error occurred" }
  }
}

export async function getUnifiedTransactions(
  month?: string,
  category?: string,
  type?: string,
  status?: string
): Promise<{ success: boolean; error: string | null; data?: UnifiedTransactionWithRelations[] }> {
  try {
    const supabase = await createClient()

    // Get current user
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    if (userError || !user) {
      return { success: false, error: "User not authenticated" }
    }

    let query = supabase
      .from("unified_transactions")
      .select(`
        *,
        monthly_budgets(
          budget_month,
          category,
          subcategory
        ),
        financial_accounts(
          account_name,
          account_type
        )
      `)
      .eq("user_id", user.id)

    // Apply filters
    if (month) {
      // Parse month string (e.g., "2025-08") and create date range
      const [year, monthNum] = month.split('-')
      const startDate = `${year}-${monthNum}-01`
      const endDate = new Date(parseInt(year), parseInt(monthNum), 0).toISOString().split('T')[0]
      
      query = query.gte("date", startDate).lte("date", endDate)
    }
    if (category && category !== "all") {
      query = query.eq("category", category)
    }
    if (type && type !== "all") {
      query = query.eq("type", type)
    }
    if (status && status !== "all") {
      query = query.eq("status", status)
    }

    const { data, error } = await query.order("date", { ascending: false })

    if (error) {
      console.error("Error fetching unified transactions:", error)
      return { success: false, error: error.message }
    }

    // Transform data to include budget and account names
    const transformedData: UnifiedTransactionWithRelations[] = (data || []).map(transaction => ({
      ...transaction,
      budget_name: transaction.monthly_budgets ? 
        `${transaction.monthly_budgets.category}${transaction.monthly_budgets.subcategory ? ` - ${transaction.monthly_budgets.subcategory}` : ''}` : 
        null,
      budget_category: transaction.monthly_budgets?.category || null,
      account_name: transaction.financial_accounts?.account_name || null,
      account_type: transaction.financial_accounts?.account_type || null
    }))

    return { success: true, error: null, data: transformedData }
  } catch (error) {
    console.error("Error fetching unified transactions:", error)
    return { success: false, error: "An unexpected error occurred" }
  }
}

export async function getUnifiedTransactionSummary(month?: string): Promise<{ success: boolean; error: string | null; data?: any }> {
  try {
    const supabase = await createClient()

    // Get current user
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    if (userError || !user) {
      return { success: false, error: "User not authenticated" }
    }

    let query = supabase
      .from("unified_transactions")
      .select("amount, type, category, budget_id, status")
      .eq("user_id", user.id)
      .eq("status", "completed")

    if (month) {
      // Parse month string (e.g., "2025-08") and create date range
      const [year, monthNum] = month.split('-')
      const startDate = `${year}-${monthNum}-01`
      const endDate = new Date(parseInt(year), parseInt(monthNum), 0).toISOString().split('T')[0]
      
      query = query.gte("date", startDate).lte("date", endDate)
    }

    const { data, error } = await query

    if (error) {
      console.error("Error fetching unified transaction summary:", error)
      return { success: false, error: error.message }
    }

    // Calculate summary
    const summary = {
      total_income: 0,
      total_expenses: 0,
      total_transfers: 0,
      budgeted_expenses: 0,
      non_budgeted_expenses: 0,
      category_breakdown: {} as Record<string, number>,
      budget_breakdown: {} as Record<string, number>
    }

    data?.forEach((transaction: any) => {
      if (transaction.type === "income") {
        summary.total_income += transaction.amount
      } else if (transaction.type === "expense") {
        summary.total_expenses += transaction.amount
        if (transaction.budget_id) {
          summary.budgeted_expenses += transaction.amount
        } else {
          summary.non_budgeted_expenses += transaction.amount
        }
        
        // Category breakdown
        if (transaction.category) {
          summary.category_breakdown[transaction.category] = 
            (summary.category_breakdown[transaction.category] || 0) + transaction.amount
        }
      } else if (transaction.type === "transfer") {
        summary.total_transfers += transaction.amount
      }
    })

    return { success: true, error: null, data: summary }
  } catch (error) {
    console.error("Error fetching unified transaction summary:", error)
    return { success: false, error: "An unexpected error occurred" }
  }
}

export async function updateUnifiedTransaction(
  transactionId: string,
  formData: FormData
): Promise<{ success: boolean; error: string | null }> {
  try {
    const supabase = await createClient()

    // Get current user
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    if (userError || !user) {
      return { success: false, error: "User not authenticated" }
    }

    // Extract form data
    const name = formData.get("name") as string
    const amount = parseFloat(formData.get("amount") as string)
    const type = formData.get("type") as "income" | "expense" | "transfer"
    const category = formData.get("category") as "needs" | "wants" | "savings" | "miscellaneous"
    const subcategory = formData.get("subcategory") as string
    const date = formData.get("date") as string
    const frequency = formData.get("frequency") as "one-time" | "daily" | "weekly" | "monthly" | "yearly"
    const description = formData.get("description") as string
    const budget_id = formData.get("budget_id") as string
    const account_id = formData.get("account_id") as string
    const related_bill_id = formData.get("related_bill_id") as string

    // Validate required fields
    if (!name || !amount || !type || !category || !date) {
      return { success: false, error: "Missing required fields" }
    }

    // Check if budget_id is "no-budget" and set to null
    const finalBudgetId = budget_id === "no-budget" ? null : budget_id
    const is_budgeted = !!finalBudgetId

    // Check if account_id is "no-account" and set to null
    const finalAccountId = account_id === "no-account" ? null : account_id

    // Update unified transaction
    const { error } = await supabase
      .from("unified_transactions")
      .update({
        name,
        amount,
        type,
        category,
        subcategory: subcategory || null,
        date,
        frequency: frequency || "one-time",
        description: description || null,
        budget_id: finalBudgetId,
        account_id: finalAccountId,
        is_budgeted,
        is_recurring: frequency !== "one-time",
        related_bill_id: related_bill_id || null
      })
      .eq("id", transactionId)
      .eq("user_id", user.id)

    if (error) {
      console.error("Error updating unified transaction:", error)
      return { success: false, error: error.message }
    }

    // Revalidate all related paths
    revalidatePath("/transactions")
    revalidatePath("/budget-center")
    revalidatePath("/financial-account")
    revalidatePath("/bill-centre")
    revalidatePath("/")

    return { success: true, error: null }
  } catch (error) {
    console.error("Error updating unified transaction:", error)
    return { success: false, error: "An unexpected error occurred" }
  }
}

export async function deleteUnifiedTransaction(transactionId: string): Promise<{ success: boolean; error: string | null }> {
  try {
    const supabase = await createClient()

    // Get current user
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    if (userError || !user) {
      return { success: false, error: "User not authenticated" }
    }

    // Delete unified transaction
    const { error } = await supabase
      .from("unified_transactions")
      .delete()
      .eq("id", transactionId)
      .eq("user_id", user.id)

    if (error) {
      console.error("Error deleting unified transaction:", error)
      return { success: false, error: error.message }
    }

    // Revalidate all related paths
    revalidatePath("/transactions")
    revalidatePath("/budget-center")
    revalidatePath("/financial-account")
    revalidatePath("/bill-centre")
    revalidatePath("/")

    return { success: true, error: null }
  } catch (error) {
    console.error("Error deleting unified transaction:", error)
    return { success: false, error: "An unexpected error occurred" }
  }
}

export async function getFinancialOverview(): Promise<{ success: boolean; error: string | null; data?: FinancialOverview }> {
  try {
    const supabase = await createClient()

    // Get current user
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    if (userError || !user) {
      return { success: false, error: "User not authenticated" }
    }

    // Get financial overview from view
    const { data, error } = await supabase
      .from("financial_overview")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle()

    if (error) {
      console.error("Error fetching financial overview:", error)
      return { success: false, error: error.message }
    }

    return { success: true, error: null, data }
  } catch (error) {
    console.error("Error fetching financial overview:", error)
    return { success: false, error: "An unexpected error occurred" }
  }
}
