"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"
import type { Database, BudgetSummary } from "@/types/database"

type MonthlyBudget = Database["public"]["Tables"]["monthly_budgets"]["Row"]
type MonthlyBudgetInsert = Database["public"]["Tables"]["monthly_budgets"]["Insert"]

export async function getMonthlyBudgets(
  month?: string,
): Promise<{ data: MonthlyBudget[] | null; error: string | null }> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { data: null, error: "User not authenticated" }
    }

    let query = supabase.from("monthly_budgets").select("*").eq("user_id", user.id).eq("is_active", true)

    if (month) {
      query = query.eq("budget_month", `${month}-01`)
    }

    const { data, error } = await query.order("budget_month", { ascending: false })

    if (error) {
      return { data: null, error: error.message }
    }

    return { data, error: null }
  } catch (error) {
    return { data: null, error: "Failed to fetch monthly budgets" }
  }
}

export async function getBudgetSummary(month: string): Promise<{ data: BudgetSummary[] | null; error: string | null }> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { data: null, error: "User not authenticated" }
    }

    const { data, error } = await supabase
      .from("budget_performance")
      .select("*")
      .eq("user_id", user.id)
      .eq("tracking_month", `${month}-01`)

    if (error) {
      return { data: null, error: error.message }
    }

    const summary: BudgetSummary[] =
      data?.map((item) => ({
        category: item.category,
        subcategory: item.subcategory,
        budgeted: item.budgeted_amount,
        actual: item.actual_spent,
        variance: item.variance,
        variancePercentage: item.variance_percentage,
      })) || []

    return { data: summary, error: null }
  } catch (error) {
    return { data: null, error: "Failed to fetch budget summary" }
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

    const budgetData: MonthlyBudgetInsert = {
      user_id: user.id,
      budget_month: formData.get("budget_month") as string,
      category: formData.get("category") as "needs" | "wants" | "savings" | "miscellaneous",
      subcategory: formData.get("subcategory") as string,
      budgeted_amount: Number.parseFloat(formData.get("budgeted_amount") as string),
      currency: (formData.get("currency") as string) || "TZS",
    }

    const { error } = await supabase.from("monthly_budgets").insert(budgetData)

    if (error) {
      return { success: false, error: error.message }
    }

    revalidatePath("/budget-center")
    return { success: true, error: null }
  } catch (error) {
    return { success: false, error: "Failed to create monthly budget" }
  }
}

export async function updateMonthlyBudget(
  budgetId: string,
  formData: FormData,
): Promise<{ success: boolean; error: string | null }> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: "User not authenticated" }
    }

    const updateData = {
      budgeted_amount: Number.parseFloat(formData.get("budgeted_amount") as string),
      subcategory: formData.get("subcategory") as string,
    }

    const { error } = await supabase
      .from("monthly_budgets")
      .update(updateData)
      .eq("id", budgetId)
      .eq("user_id", user.id)

    if (error) {
      return { success: false, error: error.message }
    }

    revalidatePath("/budget-center")
    return { success: true, error: null }
  } catch (error) {
    return { success: false, error: "Failed to update monthly budget" }
  }
}

export async function deleteMonthlyBudget(budgetId: string): Promise<{ success: boolean; error: string | null }> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: "User not authenticated" }
    }

    const { error } = await supabase
      .from("monthly_budgets")
      .update({ is_active: false })
      .eq("id", budgetId)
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
