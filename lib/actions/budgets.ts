"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"
import type { Database } from "@/types/database"

export type MonthlyBudget = Database["public"]["Tables"]["monthly_budgets"]["Row"]
type MonthlyBudgetInsert = Database["public"]["Tables"]["monthly_budgets"]["Insert"]
type MonthlyBudgetUpdate = Database["public"]["Tables"]["monthly_budgets"]["Update"]
type BudgetTracking = Database["public"]["Tables"]["budget_tracking"]["Row"]

// Helper function to convert month string (YYYY-MM) to proper date
function monthStringToDate(monthString: string): string {
  // monthString format: "2025-08"
  // Convert to first day of month: "2025-08-01"
  return `${monthString}-01`
}

export async function getMonthlyBudgets(month?: string): Promise<{ data: MonthlyBudget[] | null; error: string | null }> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { data: null, error: "User not authenticated" }
    }

    let query = supabase
      .from("monthly_budgets")
      .select(`
        *,
        budget_tracking (*)
      `)
      .eq("user_id", user.id)
      .eq("is_active", true)

    if (month) {
      // Convert month string to proper date format
      const monthDate = monthStringToDate(month)
      query = query.eq("budget_month", monthDate)
    }

    const { data, error } = await query.order("created_at", { ascending: false })

    if (error) {
      return { data: null, error: error.message }
    }

    return { data, error: null }
  } catch (error) {
    return { data: null, error: "Failed to fetch monthly budgets" }
  }
}

export async function getBudgetById(id: string): Promise<{ data: MonthlyBudget | null; error: string | null }> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { data: null, error: "User not authenticated" }
    }

    const { data, error } = await supabase
      .from("monthly_budgets")
      .select(`
        *,
        budget_tracking (*)
      `)
      .eq("id", id)
      .eq("user_id", user.id)
      .single()

    if (error) {
      return { data: null, error: error.message }
    }

    return { data, error: null }
  } catch (error) {
    return { data: null, error: "Failed to fetch budget" }
  }
}

export async function createMonthlyBudget(formData: FormData): Promise<{ success: boolean; error: string | null }> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: "User not authenticated" }
    }

    const budgetMonth = formData.get("budget_month") as string
    const budgetData: MonthlyBudgetInsert = {
      user_id: user.id,
      budget_month: monthStringToDate(budgetMonth), // Convert to proper date
      category: formData.get("category") as "needs" | "wants" | "savings" | "miscellaneous",
      subcategory: formData.get("subcategory") as string || null,
      budgeted_amount: Number.parseFloat(formData.get("budgeted_amount") as string) || 0,
      currency: (formData.get("currency") as string) || "TZS",
    }

    const { data: budget, error } = await supabase.from("monthly_budgets").insert(budgetData).select().single()

    if (error) {
      return { success: false, error: error.message }
    }

    // Create initial budget tracking entry
    const trackingData = {
      user_id: user.id,
      budget_id: budget.id,
      tracking_month: budgetData.budget_month, // Use the converted date
      budgeted_amount: budgetData.budgeted_amount,
    }

    const { error: trackingError } = await supabase.from("budget_tracking").insert(trackingData)

    if (trackingError) {
      console.error("Failed to create budget tracking:", trackingError)
      // Don't fail the whole operation if tracking creation fails
    }

    revalidatePath("/budget-center")
    return { success: true, error: null }
  } catch (error) {
    return { success: false, error: "Failed to create monthly budget" }
  }
}

export async function updateMonthlyBudget(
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

    const budgetMonth = formData.get("budget_month") as string
    const updateData: MonthlyBudgetUpdate = {
      budget_month: monthStringToDate(budgetMonth), // Convert to proper date
      category: formData.get("category") as "needs" | "wants" | "savings" | "miscellaneous",
      subcategory: formData.get("subcategory") as string || null,
      budgeted_amount: Number.parseFloat(formData.get("budgeted_amount") as string) || 0,
      currency: (formData.get("currency") as string) || "TZS",
    }

    const { error } = await supabase
      .from("monthly_budgets")
      .update(updateData)
      .eq("id", id)
      .eq("user_id", user.id)

    if (error) {
      return { success: false, error: error.message }
    }

    // Update budget tracking
    const { error: trackingError } = await supabase
      .from("budget_tracking")
      .update({
        tracking_month: updateData.budget_month, // Use the converted date
        budgeted_amount: updateData.budgeted_amount,
      })
      .eq("budget_id", id)
      .eq("user_id", user.id)

    if (trackingError) {
      console.error("Failed to update budget tracking:", trackingError)
    }

    revalidatePath("/budget-center")
    return { success: true, error: null }
  } catch (error) {
    return { success: false, error: "Failed to update monthly budget" }
  }
}

export async function deleteMonthlyBudget(id: string): Promise<{ success: boolean; error: string | null }> {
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
      .from("monthly_budgets")
      .update({ is_active: false })
      .eq("id", id)
      .eq("user_id", user.id)

    if (error) {
      return { success: false, error: error.message }
    }

    revalidatePath("/budget-center")
    return { success: true, error: null }
  } catch (error) {
    return { success: false, error: "Failed to delete monthly budget" }
  }
}

export async function getBudgetSummary(month: string): Promise<{ data: any | null; error: string | null }> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { data: null, error: "User not authenticated" }
    }

    // Convert month string to proper date format
    const monthDate = monthStringToDate(month)

    const { data, error } = await supabase
      .from("monthly_budgets")
      .select("*")
      .eq("user_id", user.id)
      .eq("budget_month", monthDate)
      .eq("is_active", true)

    if (error) {
      return { data: null, error: error.message }
    }

    // If we have the new columns, return enhanced data
    if (data && data.length > 0 && 'actual_spent' in data[0]) {
      const totalBudgeted = data.reduce((sum, budget) => sum + Number(budget.budgeted_amount), 0)
      const totalActualSpent = data.reduce((sum, budget) => sum + Number(budget.actual_spent || 0), 0)
      const totalRemaining = data.reduce((sum, budget) => sum + Number(budget.remaining_amount || 0), 0)

      return {
        data: {
          totalBudgeted,
          totalActualSpent,
          totalRemaining,
          budgetCount: data.length,
          budgets: data,
        },
        error: null,
      }
    }

    // Fallback: Calculate actual_spent from unified transactions
    if (data && month) {
      const enhancedData = await Promise.all(
        data.map(async (budget) => {
          const { data: transactions } = await supabase
            .from("unified_transactions")
            .select("amount")
            .eq("budget_id", budget.id)
            .eq("type", "expense")
            .eq("status", "completed")
            .gte("date", `${month}-01`)
            .lte("date", `${month}-31`)

          const actualSpent = transactions?.reduce((sum, t) => sum + (t.amount || 0), 0) || 0
          const remainingAmount = budget.budgeted_amount - actualSpent

          return {
            ...budget,
            actual_spent: actualSpent,
            remaining_amount: remainingAmount,
            last_updated: new Date().toISOString()
          }
        })
      )

      const totalBudgeted = enhancedData.reduce((sum, budget) => sum + Number(budget.budgeted_amount), 0)
      const totalActualSpent = enhancedData.reduce((sum, budget) => sum + Number(budget.actual_spent), 0)
      const totalRemaining = enhancedData.reduce((sum, budget) => sum + Number(budget.remaining_amount), 0)

      return {
        data: {
          totalBudgeted,
          totalActualSpent,
          totalRemaining,
          budgetCount: enhancedData.length,
          budgets: enhancedData,
        },
        error: null,
      }
    }

    return {
      data: {
        totalBudgeted: 0,
        totalActualSpent: 0,
        totalRemaining: 0,
        budgetCount: 0,
        budgets: [],
      },
      error: null,
    }
  } catch (error) {
    return { data: null, error: "Failed to fetch budget summary" }
  }
}

export async function updateBudgetTracking(
  budgetId: string,
  actualSpent: number
): Promise<{ success: boolean; error: string | null }> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: "User not authenticated" }
    }

    const { error } = await supabase
      .from("budget_tracking")
      .update({
        actual_spent: actualSpent,
        last_calculated: new Date().toISOString(),
      })
      .eq("budget_id", budgetId)
      .eq("user_id", user.id)

    if (error) {
      return { success: false, error: error.message }
    }

    revalidatePath("/budget-center")
    return { success: true, error: null }
  } catch (error) {
    return { success: false, error: "Failed to update budget tracking" }
  }
}
