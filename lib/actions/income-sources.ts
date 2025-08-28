"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"
import type { Database } from "@/types/database"

type IncomeSource = Database["public"]["Tables"]["income_sources"]["Row"]
type IncomeSourceInsert = Database["public"]["Tables"]["income_sources"]["Insert"]
type IncomeSourceUpdate = Database["public"]["Tables"]["income_sources"]["Update"]
type IncomeBreakdown = Database["public"]["Tables"]["income_breakdowns"]["Row"]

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

export async function getIncomeSourceById(id: string): Promise<{ data: IncomeSource | null; error: string | null }> {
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
      .eq("id", id)
      .eq("user_id", user.id)
      .single()

    if (error) {
      return { data: null, error: error.message }
    }

    return { data, error: null }
  } catch (error) {
    return { data: null, error: "Failed to fetch income source" }
  }
}

export async function createIncomeSource(formData: FormData): Promise<{ success: boolean; error: string | null }> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError) {
      console.error("Auth error:", authError)
      return { success: false, error: `Authentication error: ${authError.message}` }
    }

    if (!user) {
      console.error("No user found in auth context")
      return { success: false, error: "User not authenticated. Please log in again." }
    }

    console.log("Creating income source for user:", user.id)

    // Check if user profile exists first
    const { data: profile, error: profileError } = await supabase
      .from("users_profile")
      .select("id")
      .eq("id", user.id)
      .single()

    if (profileError) {
      console.error("Profile error:", profileError)
      
      if (profileError.code === 'PGRST116') {
        // Profile doesn't exist - this is the root cause of the foreign key constraint error
        return { 
          success: false, 
          error: "User profile not found. This usually happens when the user profile wasn't created during signup. Please contact support or try logging out and back in." 
        }
      } else {
        return { success: false, error: `Profile error: ${profileError.message}` }
      }
    }

    console.log("User profile found:", profile.id)

    const incomeData: IncomeSourceInsert = {
      user_id: user.id,
      source_name: formData.get("source_name") as string,
      source_type: formData.get("source_type") as "salary" | "business" | "investment",
      amount: Number.parseFloat(formData.get("amount") as string) || 0,
      frequency: formData.get("frequency") as "daily" | "weekly" | "monthly" | "yearly" | "once-off",
      income_month: formData.get("frequency") === "once-off" ? (formData.get("income_month") as string) : null,
    }

    console.log("Inserting income data:", incomeData)

    const { data: income, error } = await supabase.from("income_sources").insert(incomeData).select().single()

    if (error) {
      console.error("Income source creation error:", error)
      
      // Check for specific foreign key constraint error
      if (error.message.includes('violates foreign key constraint')) {
        return { 
          success: false, 
          error: "Database constraint error: User profile not found. This suggests the user profile wasn't created properly during signup. Please contact support." 
        }
      }
      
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

      const { error: breakdownError } = await supabase.from("income_breakdowns").insert(breakdownData)
      if (breakdownError) {
        console.error("Failed to create breakdowns:", breakdownError)
        // Don't fail the whole operation if breakdown creation fails
      }
    }

    revalidatePath("/budget-center")
    revalidatePath("/budget-center/expected-income")
    return { success: true, error: null }
  } catch (error) {
    console.error("Unexpected error in createIncomeSource:", error)
    return { success: false, error: "Failed to create income source" }
  }
}

export async function updateIncomeSource(
  id: string,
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

    const updateData: IncomeSourceUpdate = {
      source_name: formData.get("source_name") as string,
      source_type: formData.get("source_type") as "salary" | "business" | "investment",
      amount: Number.parseFloat(formData.get("amount") as string) || 0,
      frequency: formData.get("frequency") as "daily" | "weekly" | "monthly" | "yearly" | "once-off",
      income_month: formData.get("frequency") === "once-off" ? (formData.get("income_month") as string) : null,
    }

    const { error } = await supabase
      .from("income_sources")
      .update(updateData)
      .eq("id", id)
      .eq("user_id", user.id)

    if (error) {
      return { success: false, error: error.message }
    }

    // Update income breakdowns if provided
    const breakdowns = JSON.parse((formData.get("breakdowns") as string) || "[]")
    if (breakdowns.length > 0) {
      // Delete existing breakdowns
      await supabase.from("income_breakdowns").delete().eq("income_source_id", id)

      // Insert new breakdowns
      const breakdownData = breakdowns.map((breakdown: any) => ({
        income_source_id: id,
        breakdown_name: breakdown.name,
        amount: Number.parseFloat(breakdown.amount),
      }))

      await supabase.from("income_breakdowns").insert(breakdownData)
    }

    revalidatePath("/budget-center")
    revalidatePath("/budget-center/expected-income")
    return { success: true, error: null }
  } catch (error) {
    return { success: false, error: "Failed to update income source" }
  }
}

export async function deleteIncomeSource(id: string): Promise<{ success: boolean; error: string | null }> {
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
      .eq("id", id)
      .eq("user_id", user.id)

    if (error) {
      return { success: false, error: error.message }
    }

    revalidatePath("/budget-center")
    revalidatePath("/budget-center/expected-income")
    return { success: true, error: null }
  } catch (error) {
    return { success: false, error: "Failed to delete income source" }
  }
}

export async function getTotalExpectedIncome(): Promise<{ data: number | null; error: string | null }> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { data: null, error: "User not authenticated" }
    }

    // Use the computed_monthly_amount column for better performance
    const { data, error } = await supabase
      .from("income_sources")
      .select("computed_monthly_amount")
      .eq("user_id", user.id)
      .eq("is_active", true)

    if (error) {
      return { data: null, error: error.message }
    }

    // Sum up the pre-calculated monthly amounts
    const totalMonthlyIncome = data?.reduce((sum, source) => {
      return sum + (source.computed_monthly_amount || 0)
    }, 0) || 0

    return { data: totalMonthlyIncome, error: null }
  } catch (error) {
    return { data: null, error: "Failed to fetch total expected income" }
  }
}

export async function getMonthlyIncomeForMonth(month: string): Promise<{ data: number | null; error: string | null }> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { data: null, error: "User not authenticated" }
    }

    // Use the database function for accurate month-specific calculations
    const { data, error } = await supabase.rpc('get_monthly_income_for_month', {
      user_id_param: user.id,
      month_param: month
    })

    if (error) {
      return { data: null, error: error.message }
    }

    return { data: data || 0, error: null }
  } catch (error) {
    return { data: null, error: "Failed to fetch monthly income for specified month" }
  }
}
