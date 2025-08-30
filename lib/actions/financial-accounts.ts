"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"
import type { Database } from "@/types/database"

export type FinancialAccount = Database["public"]["Tables"]["financial_accounts"]["Row"]
type FinancialAccountInsert = Database["public"]["Tables"]["financial_accounts"]["Insert"]
type FinancialAccountUpdate = Database["public"]["Tables"]["financial_accounts"]["Update"]
type AccountBreakdown = Database["public"]["Tables"]["account_breakdowns"]["Row"]

export async function getFinancialAccounts(): Promise<{ data: FinancialAccount[] | null; error: string | null }> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { data: null, error: "User not authenticated" }
    }

    const { data, error } = await supabase
      .from("financial_accounts")
      .select(`
        *,
        account_breakdowns (*)
      `)
      .eq("user_id", user.id)
      .eq("is_active", true)
      .order("created_at", { ascending: false })

    if (error) {
      return { data: null, error: error.message }
    }

    return { data, error: null }
  } catch (error) {
    return { data: null, error: "Failed to fetch financial accounts" }
  }
}

export async function getFinancialAccountById(id: string): Promise<{ data: FinancialAccount | null; error: string | null }> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { data: null, error: "User not authenticated" }
    }

    const { data, error } = await supabase
      .from("financial_accounts")
      .select(`
        *,
        account_breakdowns (*)
      `)
      .eq("id", id)
      .eq("user_id", user.id)
      .single()

    if (error) {
      return { data: null, error: error.message }
    }

    return { data, error: null }
  } catch (error) {
    return { data: null, error: "Failed to fetch financial account" }
  }
}

export async function createFinancialAccount(formData: FormData): Promise<{ success: boolean; error: string | null }> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: "User not authenticated" }
    }

    const accountData: FinancialAccountInsert = {
      user_id: user.id,
      account_name: formData.get("account_name") as string,
      account_type: formData.get("account_type") as "bank" | "mobile_money",
      bank_name: formData.get("bank_name") as string || null,
      account_number: formData.get("account_number") as string || null,
      balance: Number.parseFloat(formData.get("balance") as string) || 0,
      currency: (formData.get("currency") as string) || "TZS",
    }

    const { data: account, error } = await supabase.from("financial_accounts").insert(accountData).select().single()

    if (error) {
      return { success: false, error: error.message }
    }

    // Create account breakdowns if provided
    const breakdowns = JSON.parse((formData.get("breakdowns") as string) || "[]")
    if (breakdowns.length > 0) {
      const breakdownData = breakdowns.map((breakdown: any) => ({
        account_id: account.id,
        breakdown_type: breakdown.type,
        amount: Number.parseFloat(breakdown.amount),
      }))

      await supabase.from("account_breakdowns").insert(breakdownData)
    }

    revalidatePath("/financial-account")
    return { success: true, error: null }
  } catch (error) {
    return { success: false, error: "Failed to create financial account" }
  }
}

export async function updateFinancialAccount(
  accountId: string,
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

    const updateData: FinancialAccountUpdate = {
      account_name: formData.get("account_name") as string,
      bank_name: formData.get("bank_name") as string || null,
      account_number: formData.get("account_number") as string || null,
      balance: Number.parseFloat(formData.get("balance") as string) || 0,
      currency: (formData.get("currency") as string) || "TZS",
    }

    const { error } = await supabase
      .from("financial_accounts")
      .update(updateData)
      .eq("id", accountId)
      .eq("user_id", user.id)

    if (error) {
      return { success: false, error: error.message }
    }

    // Update account breakdowns if provided
    const breakdowns = JSON.parse((formData.get("breakdowns") as string) || "[]")
    if (breakdowns.length > 0) {
      // Delete existing breakdowns
      await supabase.from("account_breakdowns").delete().eq("account_id", accountId)

      // Insert new breakdowns
      const breakdownData = breakdowns.map((breakdown: any) => ({
        account_id: accountId,
        breakdown_type: breakdown.type,
        amount: Number.parseFloat(breakdown.amount),
      }))

      await supabase.from("account_breakdowns").insert(breakdownData)
    }

    revalidatePath("/financial-account")
    return { success: true, error: null }
  } catch (error) {
    return { success: false, error: "Failed to update financial account" }
  }
}

export async function deleteFinancialAccount(accountId: string): Promise<{ success: boolean; error: string | null }> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: "User not authenticated" }
    }

    const { error } = await supabase
      .from("financial_accounts")
      .update({ is_active: false })
      .eq("id", accountId)
      .eq("user_id", user.id)

    if (error) {
      return { success: false, error: error.message }
    }

    revalidatePath("/financial-account")
    return { success: true, error: null }
  } catch (error) {
    return { success: false, error: "Failed to delete financial account" }
  }
}

export async function getTotalNetWorth(): Promise<{ data: number | null; error: string | null }> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { data: null, error: "User not authenticated" }
    }

    const { data, error } = await supabase
      .from("financial_accounts")
      .select("balance")
      .eq("user_id", user.id)
      .eq("is_active", true)

    if (error) {
      return { data: null, error: error.message }
    }

    const total = data.reduce((sum, account) => sum + account.balance, 0)
    return { data: total, error: null }
  } catch (error) {
    return { data: null, error: "Failed to calculate total net worth" }
  }
}

export async function getAccountsByType(accountType: "bank" | "mobile_money"): Promise<{ data: FinancialAccount[] | null; error: string | null }> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { data: null, error: "User not authenticated" }
    }

    const { data, error } = await supabase
      .from("financial_accounts")
      .select(`
        *,
        account_breakdowns (*)
      `)
      .eq("user_id", user.id)
      .eq("account_type", accountType)
      .eq("is_active", true)
      .order("created_at", { ascending: false })

    if (error) {
      return { data: null, error: error.message }
    }

    return { data, error: null }
  } catch (error) {
    return { data: null, error: "Failed to fetch accounts by type" }
  }
}
