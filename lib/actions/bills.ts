"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"
import { calculateBillStatus } from "@/lib/utils"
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

    // Calculate and update bill statuses based on due dates
    if (data) {
      const updatedBills = await updateBillStatuses(data, user.id)
      return { data: updatedBills, error: null }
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

    const dueDate = formData.get("due_date") as string
    const calculatedStatus = calculateBillStatus(dueDate)

    const billData: BillInsert = {
      user_id: user.id,
      service_name: formData.get("service_name") as string,
      amount: Number.parseFloat(formData.get("amount") as string) || 0,
      due_date: dueDate,
      frequency: formData.get("frequency") as "daily" | "weekly" | "monthly" | "yearly",
      status: calculatedStatus,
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

    const dueDate = formData.get("due_date") as string
    const calculatedStatus = calculateBillStatus(dueDate)

    const updateData: BillUpdate = {
      service_name: formData.get("service_name") as string,
      amount: Number.parseFloat(formData.get("amount") as string) || 0,
      due_date: dueDate,
      frequency: formData.get("frequency") as "daily" | "weekly" | "monthly" | "yearly",
      status: calculatedStatus,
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

/**
 * Update bill statuses based on due dates
 * @param bills - Array of bills to update
 * @param userId - User ID for authentication
 * @returns Updated bills with correct statuses
 */
async function updateBillStatuses(bills: Bill[], userId: string): Promise<Bill[]> {
  try {
    const supabase = await createClient()
    const updatedBills: Bill[] = []
    const billsToUpdate: { id: string; status: string }[] = []

    for (const bill of bills) {
      // Skip paid bills - they shouldn't change status
      if (bill.status === "paid") {
        updatedBills.push(bill)
        continue
      }

      const calculatedStatus = calculateBillStatus(bill.due_date)
      
      // Only update if status has changed
      if (bill.status !== calculatedStatus) {
        billsToUpdate.push({ id: bill.id, status: calculatedStatus })
        updatedBills.push({ ...bill, status: calculatedStatus as any })
      } else {
        updatedBills.push(bill)
      }
    }

    // Batch update bills with new statuses
    if (billsToUpdate.length > 0) {
      for (const billUpdate of billsToUpdate) {
        await supabase
          .from("bills")
          .update({ status: billUpdate.status })
          .eq("id", billUpdate.id)
          .eq("user_id", userId)
      }
    }

    return updatedBills
  } catch (error) {
    console.error("Error updating bill statuses:", error)
    // Return original bills if update fails
    return bills
  }
}

/**
 * Update all bill statuses for a user based on current date
 * This function can be called independently to refresh all bill statuses
 */
export async function refreshAllBillStatuses(): Promise<{ success: boolean; error: string | null }> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: "User not authenticated" }
    }

    // Get all bills for the user
    const { data: bills, error } = await supabase
      .from("bills")
      .select("*")
      .eq("user_id", user.id)
      .neq("status", "paid") // Only update non-paid bills

    if (error) {
      return { success: false, error: error.message }
    }

    if (!bills || bills.length === 0) {
      return { success: true, error: null }
    }

    // Update statuses
    const updatedBills = await updateBillStatuses(bills, user.id)
    
    if (updatedBills.length > 0) {
      revalidatePath("/bill-centre")
      revalidatePath("/calendar")
    }

    return { success: true, error: null }
  } catch (error) {
    return { success: false, error: "Failed to refresh bill statuses" }
  }
}
