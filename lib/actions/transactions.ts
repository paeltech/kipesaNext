"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export interface TransactionWithBudget {
  id: string
  user_id: string
  transaction_name: string
  amount: number
  transaction_type: "income" | "expense" | "transfer"
  category: string | null
  subcategory: string | null
  transaction_date: string
  description: string | null
  budget_id: string | null
  account_id: string | null
  is_budgeted: boolean
  is_active: boolean
  created_at: string
  updated_at: string
  budget_name?: string
  budget_category?: string
  account_name?: string
}

export async function createTransaction(formData: FormData): Promise<{ success: boolean; error: string | null; data?: any }> {
  try {
    const supabase = await createClient()

    // Get current user
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    if (userError || !user) {
      return { success: false, error: "User not authenticated" }
    }

    // Extract form data
    const transaction_name = formData.get("transaction_name") as string
    const amount = parseFloat(formData.get("amount") as string)
    const transaction_type = formData.get("transaction_type") as "income" | "expense" | "transfer"
    const category = formData.get("category") as string
    const subcategory = formData.get("subcategory") as string
    const transaction_date = formData.get("transaction_date") as string
    const description = formData.get("description") as string
    const budget_id = formData.get("budget_id") as string
    const account_id = formData.get("account_id") as string

    // Validate required fields
    if (!transaction_name || !amount || !transaction_type || !transaction_date) {
      return { success: false, error: "Missing required fields" }
    }

    // Check if budget_id is "no-budget" and set to null
    const finalBudgetId = budget_id === "no-budget" ? null : budget_id
    const is_budgeted = !!finalBudgetId

    // Insert transaction
    const { data, error } = await supabase
      .from("transactions")
      .insert({
        user_id: user.id,
        transaction_name,
        amount,
        transaction_type,
        category: category || null,
        subcategory: subcategory || null,
        transaction_date,
        description: description || null,
        budget_id: finalBudgetId,
        account_id: account_id || null,
        is_budgeted
      })
      .select()
      .single()

    if (error) {
      console.error("Error creating transaction:", error)
      return { success: false, error: error.message }
    }

    revalidatePath("/transactions")
    return { success: true, error: null, data }
  } catch (error) {
    console.error("Error creating transaction:", error)
    return { success: false, error: "An unexpected error occurred" }
  }
}

export async function getTransactions(
  month?: string,
  category?: string,
  transaction_type?: string
): Promise<{ success: boolean; error: string | null; data?: TransactionWithBudget[] }> {
  try {
    const supabase = await createClient()

    // Get current user
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    if (userError || !user) {
      return { success: false, error: "User not authenticated" }
    }

    let query = supabase
      .from("transactions")
      .select(`
        *,
        monthly_budgets(
          budget_month,
          category,
          subcategory
        ),
        financial_accounts(
          account_name
        )
      `)
      .eq("user_id", user.id)
      .eq("is_active", true)

    // Apply filters
    if (month) {
      // Parse month string (e.g., "2025-08") and create date range
      const [year, monthNum] = month.split('-')
      const startDate = `${year}-${monthNum}-01`
      const endDate = new Date(parseInt(year), parseInt(monthNum), 0).toISOString().split('T')[0]
      
      query = query.gte("transaction_date", startDate).lte("transaction_date", endDate)
    }
    if (category) {
      query = query.eq("category", category)
    }
    if (transaction_type) {
      query = query.eq("transaction_type", transaction_type)
    }

    const { data, error } = await query.order("transaction_date", { ascending: false })

    if (error) {
      console.error("Error fetching transactions:", error)
      return { success: false, error: error.message }
    }

    // Transform data to include budget and account names
    const transformedData: TransactionWithBudget[] = (data || []).map(transaction => ({
      ...transaction,
      budget_name: transaction.monthly_budgets ? 
        `${transaction.monthly_budgets.category}${transaction.monthly_budgets.subcategory ? ` - ${transaction.monthly_budgets.subcategory}` : ''}` : 
        null,
      budget_category: transaction.monthly_budgets?.category || null,
      account_name: transaction.financial_accounts?.account_name || null
    }))

    return { success: true, error: null, data: transformedData }
  } catch (error) {
    console.error("Error fetching transactions:", error)
    return { success: false, error: "An unexpected error occurred" }
  }
}

export async function getTransactionSummary(month?: string): Promise<{ success: boolean; error: string | null; data?: any }> {
  try {
    const supabase = await createClient()

    // Get current user
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    if (userError || !user) {
      return { success: false, error: "User not authenticated" }
    }

    let query = supabase
      .from("transactions")
      .select("amount, transaction_type, category, budget_id")
      .eq("user_id", user.id)
      .eq("is_active", true)

    if (month) {
      // Parse month string (e.g., "2025-08") and create date range
      const [year, monthNum] = month.split('-')
      const startDate = `${year}-${monthNum}-01`
      const endDate = new Date(parseInt(year), parseInt(monthNum), 0).toISOString().split('T')[0]
      
      query = query.gte("transaction_date", startDate).lte("transaction_date", endDate)
    }

    const { data, error } = await query

    if (error) {
      console.error("Error fetching transaction summary:", error)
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
      if (transaction.transaction_type === "income") {
        summary.total_income += transaction.amount
      } else if (transaction.transaction_type === "expense") {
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
      } else if (transaction.transaction_type === "transfer") {
        summary.total_transfers += transaction.amount
      }
    })

    return { success: true, error: null, data: summary }
  } catch (error) {
    console.error("Error fetching transaction summary:", error)
    return { success: false, error: "An unexpected error occurred" }
  }
}

export async function updateTransaction(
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
    const transaction_name = formData.get("transaction_name") as string
    const amount = parseFloat(formData.get("amount") as string)
    const transaction_type = formData.get("transaction_type") as "income" | "expense" | "transfer"
    const category = formData.get("category") as string
    const subcategory = formData.get("subcategory") as string
    const transaction_date = formData.get("transaction_date") as string
    const description = formData.get("description") as string
    const budget_id = formData.get("budget_id") as string
    const account_id = formData.get("account_id") as string

    // Validate required fields
    if (!transaction_name || !amount || !transaction_type || !transaction_date) {
      return { success: false, error: "Missing required fields" }
    }

    // Check if budget_id is "no-budget" and set to null
    const finalBudgetId = budget_id === "no-budget" ? null : budget_id
    const is_budgeted = !!finalBudgetId

    // Update transaction
    const { error } = await supabase
      .from("transactions")
      .update({
        transaction_name,
        amount,
        transaction_type,
        category: category || null,
        subcategory: subcategory || null,
        transaction_date,
        description: description || null,
        budget_id: finalBudgetId,
        account_id: account_id || null,
        is_budgeted
      })
      .eq("id", transactionId)
      .eq("user_id", user.id)

    if (error) {
      console.error("Error updating transaction:", error)
      return { success: false, error: error.message }
    }

    revalidatePath("/transactions")
    return { success: true, error: null }
  } catch (error) {
    console.error("Error updating transaction:", error)
    return { success: false, error: "An unexpected error occurred" }
  }
}

export async function deleteTransaction(transactionId: string): Promise<{ success: boolean; error: string | null }> {
  try {
    const supabase = await createClient()

    // Get current user
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    if (userError || !user) {
      return { success: false, error: "User not authenticated" }
    }

    // Soft delete transaction
    const { error } = await supabase
      .from("transactions")
      .update({ is_active: false })
      .eq("id", transactionId)
      .eq("user_id", user.id)

    if (error) {
      console.error("Error deleting transaction:", error)
      return { success: false, error: error.message }
    }

    revalidatePath("/transactions")
    return { success: true, error: null }
  } catch (error) {
    console.error("Error deleting transaction:", error)
    return { success: false, error: "An unexpected error occurred" }
  }
}
