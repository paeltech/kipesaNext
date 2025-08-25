"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"
import type { Database } from "@/types/database"

type CalendarEvent = Database["public"]["Tables"]["calendar_events"]["Row"]
type CalendarEventInsert = Database["public"]["Tables"]["calendar_events"]["Insert"]
type CalendarEventUpdate = Database["public"]["Tables"]["calendar_events"]["Update"]

export async function getCalendarEvents(
  month?: string,
  eventType?: string
): Promise<{ data: CalendarEvent[] | null; error: string | null }> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { data: null, error: "User not authenticated" }
    }

    let query = supabase
      .from("calendar_events")
      .select(`
        *,
        bills!inner(service_name, amount, due_date, status)
      `)
      .eq("user_id", user.id)

    if (month) {
      query = query.eq("event_date", month)
    }

    if (eventType) {
      query = query.eq("event_type", eventType)
    }

    const { data, error } = await query.order("event_date", { ascending: true })

    if (error) {
      return { data: null, error: error.message }
    }

    return { data, error: null }
  } catch (error) {
    return { data: null, error: "Failed to fetch calendar events" }
  }
}

export async function getCalendarEventById(id: string): Promise<{ data: CalendarEvent | null; error: string | null }> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { data: null, error: "User not authenticated" }
    }

    const { data, error } = await supabase
      .from("calendar_events")
      .select(`
        *,
        bills(service_name, amount, due_date, status)
      `)
      .eq("id", id)
      .eq("user_id", user.id)
      .single()

    if (error) {
      return { data: null, error: error.message }
    }

    return { data, error: null }
  } catch (error) {
    return { data: null, error: "Failed to fetch calendar event" }
  }
}

export async function createCalendarEvent(formData: FormData): Promise<{ success: boolean; error: string | null }> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: "User not authenticated" }
    }

    const eventData: CalendarEventInsert = {
      user_id: user.id,
      title: formData.get("title") as string,
      event_type: formData.get("event_type") as "bill" | "income" | "reminder" | "other",
      amount: formData.get("amount") ? Number.parseFloat(formData.get("amount") as string) : null,
      event_date: formData.get("event_date") as string,
      frequency: formData.get("frequency") as string || null,
      is_recurring: formData.get("is_recurring") === "true",
      related_bill_id: formData.get("related_bill_id") as string || null,
    }

    const { error } = await supabase.from("calendar_events").insert(eventData)

    if (error) {
      return { success: false, error: error.message }
    }

    revalidatePath("/calendar")
    return { success: true, error: null }
  } catch (error) {
    return { success: false, error: "Failed to create calendar event" }
  }
}

export async function updateCalendarEvent(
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

    const updateData: CalendarEventUpdate = {
      title: formData.get("title") as string,
      event_type: formData.get("event_type") as "bill" | "income" | "reminder" | "other",
      amount: formData.get("amount") ? Number.parseFloat(formData.get("amount") as string) : null,
      event_date: formData.get("event_date") as string,
      frequency: formData.get("frequency") as string || null,
      is_recurring: formData.get("is_recurring") === "true",
      related_bill_id: formData.get("related_bill_id") as string || null,
    }

    const { error } = await supabase
      .from("calendar_events")
      .update(updateData)
      .eq("id", id)
      .eq("user_id", user.id)

    if (error) {
      return { success: false, error: error.message }
    }

    revalidatePath("/calendar")
    return { success: true, error: null }
  } catch (error) {
    return { success: false, error: "Failed to update calendar event" }
  }
}

export async function deleteCalendarEvent(id: string): Promise<{ success: boolean; error: string | null }> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: "User not authenticated" }
    }

    const { error } = await supabase
      .from("calendar_events")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id)

    if (error) {
      return { success: false, error: error.message }
    }

    revalidatePath("/calendar")
    return { success: true, error: null }
  } catch (error) {
    return { success: false, error: "Failed to delete calendar event" }
  }
}

export async function getEventsByDate(date: string): Promise<{ data: CalendarEvent[] | null; error: string | null }> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { data: null, error: "User not authenticated" }
    }

    const { data, error } = await supabase
      .from("calendar_events")
      .select(`
        *,
        bills(service_name, amount, due_date, status)
      `)
      .eq("user_id", user.id)
      .eq("event_date", date)
      .order("created_at", { ascending: true })

    if (error) {
      return { data: null, error: error.message }
    }

    return { data, error: null }
  } catch (error) {
    return { data: null, error: "Failed to fetch events by date" }
  }
}

export async function getEventsByType(eventType: "bill" | "income" | "reminder" | "other"): Promise<{ data: CalendarEvent[] | null; error: string | null }> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { data: null, error: "User not authenticated" }
    }

    const { data, error } = await supabase
      .from("calendar_events")
      .select(`
        *,
        bills(service_name, amount, due_date, status)
      `)
      .eq("user_id", user.id)
      .eq("event_type", eventType)
      .order("event_date", { ascending: true })

    if (error) {
      return { data: null, error: error.message }
    }

    return { data, error: null }
  } catch (error) {
    return { data: null, error: "Failed to fetch events by type" }
  }
}

export async function getUpcomingEvents(days: number = 30): Promise<{ data: CalendarEvent[] | null; error: string | null }> {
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
      .from("calendar_events")
      .select(`
        *,
        bills(service_name, amount, due_date, status)
      `)
      .eq("user_id", user.id)
      .gte("event_date", new Date().toISOString().split('T')[0])
      .lte("event_date", futureDate.toISOString().split('T')[0])
      .order("event_date", { ascending: true })

    if (error) {
      return { data: null, error: error.message }
    }

    return { data, error: null }
  } catch (error) {
    return { data: null, error: "Failed to fetch upcoming events" }
  }
}

export async function createBillEvent(billId: string): Promise<{ success: boolean; error: string | null }> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: "User not authenticated" }
    }

    // Get bill details
    const { data: bill, error: billError } = await supabase
      .from("bills")
      .select("service_name, amount, due_date, frequency")
      .eq("id", billId)
      .eq("user_id", user.id)
      .single()

    if (billError || !bill) {
      return { success: false, error: "Bill not found" }
    }

    // Create calendar event for the bill
    const eventData: CalendarEventInsert = {
      user_id: user.id,
      title: bill.service_name,
      event_type: "bill",
      amount: bill.amount,
      event_date: bill.due_date,
      frequency: bill.frequency,
      is_recurring: true,
      related_bill_id: billId,
    }

    const { error } = await supabase.from("calendar_events").insert(eventData)

    if (error) {
      return { success: false, error: error.message }
    }

    revalidatePath("/calendar")
    return { success: true, error: null }
  } catch (error) {
    return { success: false, error: "Failed to create bill event" }
  }
}
