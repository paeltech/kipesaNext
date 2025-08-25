"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"
import type { Database } from "@/types/database"

type UserProfile = Database["public"]["Tables"]["users_profile"]["Row"]
type UserProfileInsert = Database["public"]["Tables"]["users_profile"]["Insert"]
type UserProfileUpdate = Database["public"]["Tables"]["users_profile"]["Update"]

export async function getUserProfile(): Promise<{ data: UserProfile | null; error: string | null }> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { data: null, error: "User not authenticated" }
    }

    const { data, error } = await supabase.from("users_profile").select("*").eq("id", user.id).single()

    if (error) {
      return { data: null, error: error.message }
    }

    return { data, error: null }
  } catch (error) {
    return { data: null, error: "Failed to fetch user profile" }
  }
}

export async function updateUserProfile(formData: FormData): Promise<{ success: boolean; error: string | null }> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: "User not authenticated" }
    }

    const updateData: UserProfileUpdate = {
      full_name: formData.get("full_name") as string,
      phone_number: formData.get("phone_number") as string,
      age_range: formData.get("age_range") as UserProfile["age_range"],
      gender: formData.get("gender") as UserProfile["gender"],
      preferred_language: formData.get("preferred_language") as string,
      default_currency: formData.get("default_currency") as string,
    }

    const { error } = await supabase.from("users_profile").update(updateData).eq("id", user.id)

    if (error) {
      return { success: false, error: error.message }
    }

    revalidatePath("/profile")
    return { success: true, error: null }
  } catch (error) {
    return { success: false, error: "Failed to update user profile" }
  }
}
