import { createClient } from "@/lib/supabase/server"
import { Date } from "date-fns"

interface RateLimitResult {
  success: boolean
  limit: number
  remaining: number
  resetTime: number
}

export async function checkRateLimit(
  userId: string,
  action: string,
  limit: number,
  windowMs = 60000, // 1 minute default
): Promise<RateLimitResult> {
  const now = Date.now()
  const windowStart = now - windowMs

  try {
    const supabase = await createClient()

    // Clean up old entries
    await supabase.from("rate_limits").delete().lt("timestamp", new Date(windowStart).toISOString())

    // Count current requests in window
    const { data: requests, error } = await supabase
      .from("rate_limits")
      .select("*")
      .eq("user_id", userId)
      .eq("action", action)
      .gte("timestamp", new Date(windowStart).toISOString())

    if (error) {
      // If rate limiting fails, allow the request but log the error
      console.error("Rate limiting error:", error)
      return {
        success: true,
        limit,
        remaining: limit - 1,
        resetTime: now + windowMs,
      }
    }

    const currentCount = requests?.length || 0

    if (currentCount >= limit) {
      return {
        success: false,
        limit,
        remaining: 0,
        resetTime: now + windowMs,
      }
    }

    // Record this request
    await supabase.from("rate_limits").insert({
      user_id: userId,
      action,
      timestamp: new Date().toISOString(),
    })

    return {
      success: true,
      limit,
      remaining: limit - currentCount - 1,
      resetTime: now + windowMs,
    }
  } catch (error) {
    // If rate limiting fails, allow the request
    console.error("Rate limiting error:", error)
    return {
      success: true,
      limit,
      remaining: limit - 1,
      resetTime: now + windowMs,
    }
  }
}

// Create rate limits table if it doesn't exist
export async function initializeRateLimiting() {
  const supabase = await createClient()

  await supabase.rpc("create_rate_limits_table", {})
}
