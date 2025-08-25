"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"
import type { Database } from "@/types/database"

type Expense = Database["public"]["Tables"]["expenses"]["Row"]
type ExpenseInsert = Database["public"]["Tables"]["expenses"]["Insert"]
type ExpenseUpdate = Database["public"]["Tables"]["expenses"]["Update"]

// Helper function to convert month string (YYYY-MM) to proper date
function monthStringToDate(monthString: string): string {
  // monthString format: "2025-08"
  // Convert to first day of month: "2025-08-01"
  return `${monthString}-01`
}

export async function getExpenses(month?: string): Promise<{ data: Expense[] | null; error: string | null }> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { data: null, error: "User not authenticated" }
    }

    let query = supabase
      .from("expenses")
      .select(`
        *,
        financial_accounts (
          account_name,
          account_type
        ),
        monthly_budgets (
          category,
          subcategory
        )
      `)
      .eq("user_id", user.id)
      .eq("is_active", true)

    if (month) {
      // Convert month string to proper date format for expense_date
      const monthDate = monthStringToDate(month)
      const startOfMonth = new Date(monthDate)
      const endOfMonth = new Date(startOfMonth.getFullYear(), startOfMonth.getMonth() + 1, 0)
      
      query = query
        .gte("expense_date", startOfMonth.toISOString().split('T')[0])
        .lte("expense_date", endOfMonth.toISOString().split('T')[0])
    }

    const { data, error } = await query.order("expense_date", { ascending: false })

    if (error) {
      return { data: null, error: error.message }
    }

    return { data, error: null }
  } catch (error) {
    return { data: null, error: "Failed to fetch expenses" }
  }
}

export async function getExpenseById(id: string): Promise<{ data: Expense | null; error: string | null }> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { data: null, error: "User not authenticated" }
    }

    const { data, error } = await supabase
      .from("expenses")
      .select(`
        *,
        financial_accounts (
          account_name,
          account_type
        ),
        monthly_budgets (
          category,
          subcategory
        )
      `)
      .eq("id", id)
      .eq("user_id", user.id)
      .single()

    if (error) {
      return { data: null, error: error.message }
    }

    return { data, error: null }
  } catch (error) {
    return { data: null, error: "Failed to fetch expense" }
  }
}

export async function createExpense(formData: FormData): Promise<{ success: boolean; error: string | null }> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: "User not authenticated" }
    }

    const expenseData: ExpenseInsert = {
      user_id: user.id,
      account_id: formData.get("account_id") as string || null,
      budget_id: formData.get("budget_id") as string || null,
      expense_name: formData.get("expense_name") as string,
      amount: Number.parseFloat(formData.get("amount") as string) || 0,
      category: formData.get("category") as "needs" | "wants" | "savings" | "miscellaneous",
      subcategory: formData.get("subcategory") as string || null,
      expense_date: formData.get("expense_date") as string,
      frequency: formData.get("frequency") as "one-time" | "monthly" | "weekly" | "yearly",
      is_bill: formData.get("is_bill") === "true",
      is_recurring: formData.get("is_recurring") === "true",
    }

    const { data: expense, error } = await supabase.from("expenses").insert(expenseData).select().single()

    if (error) {
      return { success: false, error: error.message }
    }

    // Update budget tracking if budget_id is provided
    if (expense.budget_id) {
      const { data: budget } = await supabase
        .from("monthly_budgets")
        .select("budget_month")
        .eq("id", expense.budget_id)
        .single()

      if (budget) {
        // Convert budget_month to proper date format
        const budgetMonthDate = monthStringToDate(budget.budget_month)
        
        const { error: trackingError } = await supabase
          .from("budget_tracking")
          .upsert({
            user_id: user.id,
            budget_id: expense.budget_id,
            tracking_month: budgetMonthDate,
            budgeted_amount: 0, // This will be updated from the budget
            actual_spent: expense.amount,
          })

        if (trackingError) {
          console.error("Failed to update budget tracking:", trackingError)
        }
      }
    }

    revalidatePath("/budget-center")
    revalidatePath("/financial-account")
    return { success: true, error: null }
  } catch (error) {
    return { success: false, error: "Failed to create expense" }
  }
}

export async function updateExpense(
  id: string,
  formData: FormData
): Promise<{ success: boolean; error: string | null }> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: "User not authenticated" }
    }

    const updateData: ExpenseUpdate = {
      account_id: formData.get("account_id") as string || null,
      budget_id: formData.get("budget_id") as string || null,
      expense_name: formData.get("expense_name") as string,
      amount: Number.parseFloat(formData.get("amount") as string) || 0,
      category: formData.get("category") as "needs" | "wants" | "savings" | "miscellaneous",
      subcategory: formData.get("subcategory") as string || null,
      expense_date: formData.get("expense_date") as string,
      frequency: formData.get("frequency") as "one-time" | "monthly" | "weekly" | "yearly",
      is_bill: formData.get("is_bill") === "true",
      is_recurring: formData.get("is_recurring") === "true",
    }

    const { error } = await supabase
      .from("expenses")
      .update(updateData)
      .eq("id", id)
      .eq("user_id", user.id)

    if (error) {
      return { success: false, error: error.message }
    }

    // Update budget tracking if budget_id is provided
    if (updateData.budget_id) {
      const { data: budget } = await supabase
        .from("monthly_budgets")
        .select("budget_month")
        .eq("id", updateData.budget_id)
        .single()

      if (budget) {
        // Convert budget_month to proper date format
        const budgetMonthDate = monthStringToDate(budget.budget_month)
        
        const { error: trackingError } = await supabase
          .from("budget_tracking")
          .upsert({
            user_id: user.id,
            budget_id: updateData.budget_id,
            tracking_month: budgetMonthDate,
            budgeted_amount: 0, // This will be updated from the budget
            actual_spent: updateData.amount,
          })

        if (trackingError) {
          console.error("Failed to update budget tracking:", trackingError)
        }
      }
    }

    revalidatePath("/budget-center")
    revalidatePath("/financial-account")
    return { success: true, error: null }
  } catch (error) {
    return { success: false, error: "Failed to update expense" }
  }
}

export async function deleteExpense(id: string): Promise<{ success: boolean; error: string | null }> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: "User not authenticated" }
    }

    // Soft delete by setting is_active to false
    const { error } = await supabase
      .from("expenses")
      .update({ is_active: false })
      .eq("id", id)
      .eq("user_id", user.id)

    if (error) {
      return { success: false, error: error.message }
    }

    revalidatePath("/budget-center")
    revalidatePath("/financial-account")
    return { success: true, error: null }
  } catch (error) {
    return { success: false, error: "Failed to delete expense" }
  }
}

export async function getExpensesByCategory(category: string, month?: string): Promise<{ data: Expense[] | null; error: string | null }> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { data: null, error: "User not authenticated" }
    }

    let query = supabase
      .from("expenses")
      .select("*")
      .eq("user_id", user.id)
      .eq("category", category)
      .eq("is_active", true)

    if (month) {
      // Convert month string to proper date format
      const monthDate = monthStringToDate(month)
      const startOfMonth = new Date(monthDate)
      const endOfMonth = new Date(startOfMonth.getFullYear(), startOfMonth.getMonth() + 1, 0)
      
      query = query
        .gte("expense_date", startOfMonth.toISOString().split('T')[0])
        .lte("expense_date", endOfMonth.toISOString().split('T')[0])
    }

    const { data, error } = await query.order("expense_date", { ascending: false })

    if (error) {
      return { data: null, error: error.message }
    }

    return { data, error: null }
  } catch (error) {
    return { data: null, error: "Failed to fetch expenses by category" }
  }
}

export async function getTotalExpenses(month?: string): Promise<{ data: number | null; error: string | null }> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { data: null, error: "User not authenticated" }
    }

    let query = supabase
      .from("expenses")
      .select("amount")
      .eq("user_id", user.id)
      .eq("is_active", true)

    if (month) {
      // Convert month string to proper date format
      const monthDate = monthStringToDate(month)
      const startOfMonth = new Date(monthDate)
      const endOfMonth = new Date(startOfMonth.getFullYear(), startOfMonth.getMonth() + 1, 0)
      
      query = query
        .gte("expense_date", startOfMonth.toISOString().split('T')[0])
        .lte("expense_date", endOfMonth.toISOString().split('T')[0])
    }

    const { data, error } = await query

    if (error) {
      return { data: null, error: error.message }
    }

    const total = data.reduce((sum, expense) => sum + Number(expense.amount), 0)
    return { data: total, error: null }
  } catch (error) {
    return { data: null, error: "Failed to fetch total expenses" }
  }
}
