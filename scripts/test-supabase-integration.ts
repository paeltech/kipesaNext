#!/usr/bin/env tsx

// Test script for Supabase integration
import { runSupabaseTests } from "../lib/testing/integration-tests"
import { debugHelpers } from "../lib/debug/supabase-debug"

async function main() {
  console.log("🚀 Supabase Integration Test Suite")
  console.log("==================================")

  // Check environment first
  console.log("\n📋 Environment Check:")
  debugHelpers.checkEnv()

  // Check authentication
  console.log("\n🔐 Authentication Check:")
  const authResult = await debugHelpers.checkAuth()

  if (!authResult.session?.user?.id) {
    console.error("❌ No authenticated user found. Please log in first.")
    process.exit(1)
  }

  const userId = authResult.session.user.id

  // Run integration tests
  console.log("\n🧪 Running Integration Tests:")
  await runSupabaseTests(userId)

  // Test RLS policies
  console.log("\n🔒 Testing RLS Policies:")
  await debugHelpers.testRLS(userId)

  console.log("\n✅ Test suite completed!")
}

// Run if called directly
if (require.main === module) {
  main().catch(console.error)
}

export { main as testSupabaseIntegration }
