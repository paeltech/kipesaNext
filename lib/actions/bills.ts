"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"
import type { Database } from "@/types/database"

type Bill = Database["public"]["Tables"]["bills"]["Row"]
type BillInsert = Database["public"]["Tables"]["bills"]["Insert"]
type BillUpdate = Database["public"]["Tables"]["bills"]["Update"]

export async function getBills(): Promise<{ data: Bill[] | null; error: string | null }> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { data: null, error: "User not authenticated" }
    }

    const { data, error } = await supabase
      .from("bills")
      .select(`
        *,
        financial_accounts(account_name, account_type)
      `)
      .eq("user_id", user.id)
      .order("due_date", { ascending: true })

    if (error) {
      return { data: null, error: error.message }
    }

    return { data, error: null }
  } catch (error) {
    return { data: null, error: "Failed to fetch bills" }
  }
}

export async function getBillById(id: string): Promise<{ data: Bill | null; error: string | null }> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { data: null, error: "User not authenticated" }
    }

    const { data, error } = await supabase
      .from("bills")
      .select(`
        *,
        financial_accounts(account_name, account_type)
      `)
      .eq("id", id)
      .eq("user_id", user.id)
      .single()

    if (error) {
      return { data: null, error: error.message }
    }

    return { data, error: null }
  } catch (error) {
    return { data: null, error: "Failed to fetch bill" }
  }
}

export async function createBill(formData: FormData): Promise<{ success: boolean; error: string | null }> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: "User not authenticated" }
    }

    const billData: BillInsert = {
      user_id: user.id,
      service_name: formData.get("service_name") as string,
      amount: Number.parseFloat(formData.get("amount") as string) || 0,
      due_date: formData.get("due_date") as string,
      frequency: formData.get("frequency") as "daily" | "weekly" | "monthly" | "yearly",
      status: "upcoming",
      account_id: formData.get("account_id") as string || null,
      add_to_budget: formData.get("add_to_budget") === "true",
    }

    const { error } = await supabase.from("bills").insert(billData)

    if (error) {
      return { success: false, error: error.message }
    }

    revalidatePath("/bill-centre")
    revalidatePath("/calendar")
    return { success: true, error: null }
  } catch (error) {
    return { success: false, error: "Failed to create bill" }
  }
}

export async function updateBill(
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

    const updateData: BillUpdate = {
      service_name: formData.get("service_name") as string,
      amount: Number.parseFloat(formData.get("amount") as string) || 0,
      due_date: formData.get("due_date") as string,
      frequency: formData.get("frequency") as "daily" | "weekly" | "monthly" | "yearly",
      account_id: formData.get("account_id") as string || null,
      add_to_budget: formData.get("add_to_budget") === "true",
    }

    const { error } = await supabase
      .from("bills")
      .update(updateData)
      .eq("id", id)
      .eq("user_id", user.id)

    if (error) {
      return { success: false, error: error.message }
    }

    revalidatePath("/bill-centre")
    revalidatePath("/calendar")
    return { success: true, error: null }
  } catch (error) {
    return { success: false, error: "Failed to update bill" }
  }
}

export async function updateBillStatus(
  id: string,
  status: "upcoming" | "due" | "overdue" | "paid"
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
      .from("bills")
      .update({ status })
      .eq("id", id)
      .eq("user_id", user.id)

    if (error) {
      return { success: false, error: error.message }
    }

    revalidatePath("/bill-centre")
    revalidatePath("/calendar")
    return { success: true, error: null }
  } catch (error) {
    return { success: false, error: "Failed to update bill status" }
  }
}

export async function deleteBill(id: string): Promise<{ success: boolean; error: string | null }> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: "User not authenticated" }
    }

    const { error } = await supabase
      .from("bills")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id)

    if (error) {
      return { success: false, error: error.message }
    }

    revalidatePath("/bill-centre")
    revalidatePath("/calendar")
    return { success: true, error: null }
  } catch (error) {
    return { success: false, error: "Failed to delete bill" }
  }
}

export async function getBillsByStatus(status?: "upcoming" | "due" | "overdue" | "paid"): Promise<{ data: Bill[] | null; error: string | null }> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { data: null, error: "User not authenticated" }
    }

    let query = supabase
      .from("bills")
      .select(`
        *,
        financial_accounts(account_name, account_type)
      `)
      .eq("user_id", user.id)

    if (status) {
      query = query.eq("status", status)
    }

    const { data, error } = await query.order("due_date", { ascending: true })

    if (error) {
      return { data: null, error: error.message }
    }

    return { data, error: null }
  } catch (error) {
    return { data: null, error: "Failed to fetch bills by status" }
  }
}

export async function getUpcomingBills(days: number = 30): Promise<{ data: Bill[] | null; error: string | null }> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { data: null, error: "User not authenticated" }
    }

    const futureDate = new Date()
    futureDate.setDate(futureDate.getDate() + days)

    const { data, error } = await supabase
      .from("bills")
      .select(`
        *,
        financial_accounts(account_name, account_type)
      `)
      .eq("user_id", user.id)
      .gte("due_date", new Date().toISOString().split('T')[0])
      .lte("due_date", futureDate.toISOString().split('T')[0])
      .order("due_date", { ascending: true })

    if (error) {
      return { data: null, error: error.message }
    }

    return { data, error: null }
  } catch (error) {
    return { data: null, error: "Failed to fetch upcoming bills" }
  }
}

export async function getTotalBillsAmount(): Promise<{ data: number | null; error: string | null }> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { data: null, error: "User not authenticated" }
    }

    const { data, error } = await supabase
      .from("bills")
      .select("amount")
      .eq("user_id", user.id)

    if (error) {
      return { data: null, error: error.message }
    }

    const total = data.reduce((sum, bill) => sum + bill.amount, 0)
    return { data: total, error: null }
  } catch (error) {
    return { data: null, error: "Failed to calculate total bills amount" }
  }
}
