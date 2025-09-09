"use server"

import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"
import type { Database } from "@/types/database"

type UserProfile = Database["public"]["Tables"]["users_profile"]["Row"]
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

    const { data, error } = await supabase
      .from("users_profile")
      .select("*")
      .eq("id", user.id)
      .maybeSingle()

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
      full_name: formData.get("full_name") as string || null,
      phone_number: formData.get("phone_number") as string || null,
      age_range: formData.get("age_range") as "18-25" | "26-35" | "36-45" | "46-55" | "56-65" | "65+" || null,
      gender: formData.get("gender") as "male" | "female" | "other" | "prefer_not_to_say" || null,
      preferred_language: formData.get("preferred_language") as string || "en",
      default_currency: formData.get("default_currency") as string || "TZS",
    }

    const { error } = await supabase
      .from("users_profile")
      .update(updateData)
      .eq("id", user.id)

    if (error) {
      return { success: false, error: error.message }
    }

    revalidatePath("/")
    revalidatePath("/financial-account")
    revalidatePath("/budget-center")
    return { success: true, error: null }
  } catch (error) {
    return { success: false, error: "Failed to update user profile" }
  }
}

export async function updateUserPreferences(
  preferences: Partial<UserProfileUpdate>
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
      .from("users_profile")
      .update(preferences)
      .eq("id", user.id)

    if (error) {
      return { success: false, error: error.message }
    }

    revalidatePath("/")
    return { success: true, error: null }
  } catch (error) {
    return { success: false, error: "Failed to update user preferences" }
  }
}

export async function getUserCurrency(): Promise<{ data: string | null; error: string | null }> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { data: null, error: "User not authenticated" }
    }

    const { data, error } = await supabase
      .from("users_profile")
      .select("default_currency")
      .eq("id", user.id)
      .maybeSingle()

    if (error) {
      return { data: null, error: error.message }
    }

    return { data: data?.default_currency || null, error: null }
  } catch (error) {
    return { data: null, error: "Failed to fetch user currency" }
  }
}

export async function getUserLanguage(): Promise<{ data: string | null; error: string | null }> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { data: null, error: "User not authenticated" }
    }

    const { data, error } = await supabase
      .from("users_profile")
      .select("preferred_language")
      .eq("id", user.id)
      .maybeSingle()

    if (error) {
      return { data: null, error: error.message }
    }

    return { data: data?.preferred_language || null, error: null }
  } catch (error) {
    return { data: null, error: "Failed to fetch user language" }
  }
}

export async function createUserProfile(userId: string, profileData: Partial<UserProfile>): Promise<{ success: boolean; error: string | null }> {
  try {
    const supabase = await createClient()

    const profile: Omit<UserProfile, "id" | "created_at" | "updated_at"> = {
      full_name: profileData.full_name || null,
      phone_number: profileData.phone_number || null,
      age_range: profileData.age_range || null,
      gender: profileData.gender || null,
      preferred_language: profileData.preferred_language || "en",
      default_currency: profileData.default_currency || "TZS",
    }

    const { error } = await supabase.from("users_profile").insert(profile)

    if (error) {
      return { success: false, error: error.message }
    }

    return { success: true, error: null }
  } catch (error) {
    return { success: false, error: "Failed to create user profile" }
  }
}

export async function deleteUserProfile(): Promise<{ success: boolean; error: string | null }> {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { success: false, error: "User not authenticated" }
    }

    const { error } = await supabase
      .from("users_profile")
      .delete()
      .eq("id", user.id)

    if (error) {
      return { success: false, error: error.message }
    }

    return { success: true, error: null }
  } catch (error) {
    return { success: false, error: "Failed to delete user profile" }
  }
}
