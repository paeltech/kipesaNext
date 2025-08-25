"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"
import type { Database } from "@/types/database"

type Bill = Database["public"]["Tables"]["bills"]["Row"]
type BillInsert = Database["public"]["Tables"]["bills"]["Insert"]

export async function getBills(status?: string): Promise<{ data: Bill[] | null; error: string | null }> {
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
        financial_accounts (account_name)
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
    return { data: null, error: "Failed to fetch bills" }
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
      amount: Number.parseFloat(formData.get("amount") as string),
      due_date: formData.get("due_date") as string,
      frequency: formData.get("frequency") as "monthly" | "weekly" | "yearly",
      account_id: (formData.get("account_id") as string) || null,
    }

    const { error } = await supabase.from("bills").insert(billData)

    if (error) {
      return { success: false, error: error.message }
    }

    revalidatePath("/bill-centre")
    return { success: true, error: null }
  } catch (error) {
    return { success: false, error: "Failed to create bill" }
  }
}

export async function updateBillStatus(
  billId: string,
  status: "upcoming" | "due" | "overdue" | "paid",
): Promise<{ success: boolean; error: string | null }> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: "User not authenticated" }
    }

    const { error } = await supabase.from("bills").update({ status }).eq("id", billId).eq("user_id", user.id)

    if (error) {
      return { success: false, error: error.message }
    }

    revalidatePath("/bill-centre")
    return { success: true, error: null }
  } catch (error) {
    return { success: false, error: "Failed to update bill status" }
  }
}

export async function deleteBill(billId: string): Promise<{ success: boolean; error: string | null }> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: "User not authenticated" }
    }

    const { error } = await supabase.from("bills").delete().eq("id", billId).eq("user_id", user.id)

    if (error) {
      return { success: false, error: error.message }
    }

    revalidatePath("/bill-centre")
    return { success: true, error: null }
  } catch (error) {
    return { success: false, error: "Failed to delete bill" }
  }
}
