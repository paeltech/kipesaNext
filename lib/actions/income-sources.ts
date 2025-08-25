"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"
import type { Database } from "@/types/database"

type IncomeSource = Database["public"]["Tables"]["income_sources"]["Row"]
type IncomeSourceInsert = Database["public"]["Tables"]["income_sources"]["Insert"]

export async function getIncomeSources(): Promise<{ data: IncomeSource[] | null; error: string | null }> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { data: null, error: "User not authenticated" }
    }

    const { data, error } = await supabase
      .from("income_sources")
      .select(`
        *,
        income_breakdowns (*)
      `)
      .eq("user_id", user.id)
      .eq("is_active", true)
      .order("created_at", { ascending: false })

    if (error) {
      return { data: null, error: error.message }
    }

    return { data, error: null }
  } catch (error) {
    return { data: null, error: "Failed to fetch income sources" }
  }
}

export async function createIncomeSource(formData: FormData): Promise<{ success: boolean; error: string | null }> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: "User not authenticated" }
    }

    const incomeData: IncomeSourceInsert = {
      user_id: user.id,
      source_name: formData.get("source_name") as string,
      source_type: formData.get("source_type") as "salary" | "business" | "investment",
      amount: Number.parseFloat(formData.get("amount") as string),
      frequency: formData.get("frequency") as "monthly" | "weekly" | "yearly",
    }

    const { data: income, error } = await supabase.from("income_sources").insert(incomeData).select().single()

    if (error) {
      return { success: false, error: error.message }
    }

    // Create income breakdowns if provided
    const breakdowns = JSON.parse((formData.get("breakdowns") as string) || "[]")
    if (breakdowns.length > 0) {
      const breakdownData = breakdowns.map((breakdown: any) => ({
        income_source_id: income.id,
        breakdown_name: breakdown.name,
        amount: Number.parseFloat(breakdown.amount),
      }))

      await supabase.from("income_breakdowns").insert(breakdownData)
    }

    revalidatePath("/budget-center/expected-income")
    return { success: true, error: null }
  } catch (error) {
    return { success: false, error: "Failed to create income source" }
  }
}

export async function updateIncomeSource(
  incomeId: string,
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
      source_name: formData.get("source_name") as string,
      amount: Number.parseFloat(formData.get("amount") as string),
      frequency: formData.get("frequency") as "monthly" | "weekly" | "yearly",
    }

    const { error } = await supabase.from("income_sources").update(updateData).eq("id", incomeId).eq("user_id", user.id)

    if (error) {
      return { success: false, error: error.message }
    }

    revalidatePath("/budget-center/expected-income")
    return { success: true, error: null }
  } catch (error) {
    return { success: false, error: "Failed to update income source" }
  }
}

export async function deleteIncomeSource(incomeId: string): Promise<{ success: boolean; error: string | null }> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: "User not authenticated" }
    }

    const { error } = await supabase
      .from("income_sources")
      .update({ is_active: false })
      .eq("id", incomeId)
      .eq("user_id", user.id)

    if (error) {
      return { success: false, error: error.message }
    }

    revalidatePath("/budget-center/expected-income")
    return { success: true, error: null }
  } catch (error) {
    return { success: false, error: "Failed to delete income source" }
  }
}
