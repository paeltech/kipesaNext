"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { createClient as createServiceClient } from "@supabase/supabase-js"

export async function login(formData: FormData) {
  const supabase = await createClient()

  const data = {
    email: formData.get("email") as string,
    password: formData.get("password") as string,
  }

  const { error } = await supabase.auth.signInWithPassword(data)

  if (error) {
    return { error: error.message }
  }

  revalidatePath("/", "layout")
  // Don't redirect here - let the client handle it
  return { success: true }
}

export async function signup(formData: FormData) {
  const supabase = await createClient()

  // Test with minimal signup data to isolate the issue
  const signupData = {
    email: formData.get("email") as string,
    password: formData.get("password") as string,
  }

  console.log("Testing minimal signup with data:", {
    email: signupData.email,
    password: signupData.password ? "***" : "empty"
  })

  try {
    // Test 1: Try minimal signup first
    console.log("Attempting minimal signup...")
    const { error: minimalError, data: minimalResult } = await supabase.auth.signUp(signupData)

    if (minimalError) {
      console.error("Minimal signup error:", minimalError)
      
      // If minimal signup fails, try with email confirmation disabled
      console.log("Trying with email confirmation disabled...")
      const { error: noConfirmError, data: noConfirmResult } = await supabase.auth.signUp({
        ...signupData,
        options: {
          emailRedirectTo: process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL || `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback`
        }
      })

      if (noConfirmError) {
        console.error("No confirm signup error:", noConfirmError)
        return { error: `Signup failed: ${noConfirmError.message}` }
      }

      console.log("No confirm signup successful:", noConfirmResult)
      
      // Create profile for no-confirm user
      if (noConfirmResult.user && noConfirmResult.user.id) {
        await createUserProfile(noConfirmResult.user.id, formData)
      }

      return { 
        success: "Account created successfully!",
        user: noConfirmResult.user 
      }
    }

    console.log("Minimal signup successful:", minimalResult)

    // Create profile for minimal user
    if (minimalResult.user && minimalResult.user.id) {
      await createUserProfile(minimalResult.user.id, formData)
    }

    return { 
      success: "Account created successfully! Please check your email to verify your account.",
      user: minimalResult.user 
    }

  } catch (catchError) {
    console.error("Unexpected error during signup:", catchError)
    return { error: `Unexpected error: ${catchError instanceof Error ? catchError.message : 'Unknown error'}` }
  }
}

// Helper function to create user profile
async function createUserProfile(userId: string, formData: FormData) {
  try {
    // Check if service role key is properly configured
    if (!process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY === 'your_supabase_service_role_key') {
      console.error("SUPABASE_SERVICE_ROLE_KEY is not properly configured")
      return false
    }

    // Use service role client to bypass RLS
    const serviceSupabase = createServiceClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    const { error: profileError } = await serviceSupabase
      .from('users_profile')
      .insert([
        {
          id: userId,
          full_name: formData.get("full_name") as string,
          phone_number: formData.get("phone_number") as string,
        }
      ])

    if (profileError) {
      console.error("Profile creation error:", profileError)
      return false
    } else {
      console.log("User profile created successfully")
      return true
    }
  } catch (profileCatchError) {
    console.error("Profile creation catch error:", profileCatchError)
    return false
  }
}

// Diagnostic function to test Supabase configuration
export async function diagnosticTest() {
  try {
    console.log("=== SUPABASE DIAGNOSTIC TEST ===")
    
    // Test 1: Check environment variables
    console.log("1. Testing environment variables:")
    console.log("NEXT_PUBLIC_SUPABASE_URL:", process.env.NEXT_PUBLIC_SUPABASE_URL ? "✓ Set" : "✗ Missing")
    console.log("NEXT_PUBLIC_SUPABASE_ANON_KEY:", process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? "✓ Set" : "✗ Missing")
    console.log("SUPABASE_SERVICE_ROLE_KEY:", process.env.SUPABASE_SERVICE_ROLE_KEY ? "✓ Set" : "✗ Missing")
    
    // Test 2: Check basic client connection
    console.log("\n2. Testing basic client connection:")
    const supabase = await createClient()
    
    // Test 3: Check if users_profile table exists
    console.log("\n3. Testing database table access:")
    const { data: tableData, error: tableError } = await supabase
      .from('users_profile')
      .select('id')
      .limit(1)
    
    if (tableError) {
      console.log("users_profile table error:", tableError)
    } else {
      console.log("users_profile table: ✓ Accessible")
    }
    
    // Test 4: Check service role access
    console.log("\n4. Testing service role access:")
    if (process.env.SUPABASE_SERVICE_ROLE_KEY && process.env.SUPABASE_SERVICE_ROLE_KEY !== 'your_supabase_service_role_key') {
      const serviceSupabase = createServiceClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!
      )
      
      const { data: serviceData, error: serviceError } = await serviceSupabase
        .from('users_profile')
        .select('id')
        .limit(1)
      
      if (serviceError) {
        console.log("Service role access error:", serviceError)
      } else {
        console.log("Service role access: ✓ Working")
      }
    } else {
      console.log("Service role key: ✗ Not configured")
    }
    
    // Test 5: Check trigger function exists
    console.log("\n5. Testing trigger function:")
    if (process.env.SUPABASE_SERVICE_ROLE_KEY && process.env.SUPABASE_SERVICE_ROLE_KEY !== 'your_supabase_service_role_key') {
      const serviceSupabase = createServiceClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!
      )
      
      const { data: functionData, error: functionError } = await serviceSupabase
        .rpc('version') // Simple built-in function to test RPC
      
      if (functionError) {
        console.log("RPC functions error:", functionError)
      } else {
        console.log("RPC functions: ✓ Working")
      }
      
      // Check if handle_new_user function exists
      try {
        const { data, error } = await serviceSupabase
          .from('pg_proc')
          .select('proname')
          .eq('proname', 'handle_new_user')
          .limit(1)
        
        if (error || !data || data.length === 0) {
          console.log("handle_new_user function: ✗ Not found")
        } else {
          console.log("handle_new_user function: ✓ Exists")
        }
      } catch (err) {
        console.log("Cannot check function existence (this is normal if pg_proc is not accessible)")
      }
    }
    
    // Test 6: Check auth configuration
    console.log("\n6. Testing auth configuration:")
    const { data: authData, error: authError } = await supabase.auth.getSession()
    if (authError) {
      console.log("Auth error:", authError)
    } else {
      console.log("Auth client: ✓ Working")
    }
    
    console.log("=== END DIAGNOSTIC TEST ===")
    
    return { success: "Diagnostic test completed. Check console for results." }
  } catch (error) {
    console.error("Diagnostic test error:", error)
    return { error: `Diagnostic test failed: ${error instanceof Error ? error.message : 'Unknown error'}` }
  }
}

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  revalidatePath("/", "layout")
  redirect("/auth/login")
}

export async function resetPassword(formData: FormData) {
  const supabase = await createClient()
  const email = formData.get("email") as string

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/reset-password`,
  })

  if (error) {
    return { error: error.message }
  }

  return { success: "Password reset email sent" }
}

export async function updatePassword(formData: FormData) {
  const supabase = await createClient()
  const password = formData.get("password") as string

  const { error } = await supabase.auth.updateUser({
    password: password,
  })

  if (error) {
    return { error: error.message }
  }

  revalidatePath("/", "layout")
  redirect("/")
}

export async function getUser() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  return user
}
