"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"
import type { Database, DateFilter } from "@/types/database"

type Expense = Database["public"]["Tables"]["expenses"]["Row"]
type ExpenseInsert = Database["public"]["Tables"]["expenses"]["Insert"]

export async function getExpenses(filters?: DateFilter): Promise<{ data: Expense[] | null; error: string | null }> {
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
        financial_accounts (account_name),
        monthly_budgets (category, subcategory)
      `)
      .eq("user_id", user.id)
      .eq("is_active", true)

    // Apply date filters
    if (filters?.startDate) {
      query = query.gte("expense_date", filters.startDate)
    }
    if (filters?.endDate) {
      query = query.lte("expense_date", filters.endDate)
    }
    if (filters?.month) {
      query = query.gte("expense_date", `${filters.month}-01`).lt("expense_date", `${getNextMonth(filters.month)}-01`)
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

export async function getSpendingTrends(months = 12): Promise<{ data: any[] | null; error: string | null }> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { data: null, error: "User not authenticated" }
    }

    const { data, error } = await supabase.rpc("get_spending_trends", {
      user_uuid: user.id,
      months_back: months,
    })

    if (error) {
      return { data: null, error: error.message }
    }

    return { data, error: null }
  } catch (error) {
    return { data: null, error: "Failed to fetch spending trends" }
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
      expense_name: formData.get("expense_name") as string,
      category: formData.get("category") as "needs" | "wants" | "savings" | "miscellaneous",
      subcategory: formData.get("subcategory") as string,
      amount: Number.parseFloat(formData.get("amount") as string),
      expense_date: formData.get("expense_date") as string,
      frequency: formData.get("frequency") as "one-time" | "monthly" | "weekly" | "yearly",
      account_id: (formData.get("account_id") as string) || null,
      budget_id: (formData.get("budget_id") as string) || null,
      is_recurring: formData.get("is_recurring") === "true",
    }

    const { error } = await supabase.from("expenses").insert(expenseData)

    if (error) {
      return { success: false, error: error.message }
    }

    revalidatePath("/budget-center")
    return { success: true, error: null }
  } catch (error) {
    return { success: false, error: "Failed to create expense" }
  }
}

export async function updateExpense(
  expenseId: string,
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
      expense_name: formData.get("expense_name") as string,
      amount: Number.parseFloat(formData.get("amount") as string),
      expense_date: formData.get("expense_date") as string,
      category: formData.get("category") as "needs" | "wants" | "savings" | "miscellaneous",
      subcategory: formData.get("subcategory") as string,
    }

    const { error } = await supabase.from("expenses").update(updateData).eq("id", expenseId).eq("user_id", user.id)

    if (error) {
      return { success: false, error: error.message }
    }

    revalidatePath("/budget-center")
    return { success: true, error: null }
  } catch (error) {
    return { success: false, error: "Failed to update expense" }
  }
}

export async function deleteExpense(expenseId: string): Promise<{ success: boolean; error: string | null }> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: "User not authenticated" }
    }

    const { error } = await supabase
      .from("expenses")
      .update({ is_active: false })
      .eq("id", expenseId)
      .eq("user_id", user.id)

    if (error) {
      return { success: false, error: error.message }
    }

    revalidatePath("/budget-center")
    return { success: true, error: null }
  } catch (error) {
    return { success: false, error: "Failed to delete expense" }
  }
}

// Helper function to get next month
function getNextMonth(month: string): string {
  const date = new Date(`${month}-01`)
  date.setMonth(date.getMonth() + 1)
  return date.toISOString().slice(0, 7)
}
