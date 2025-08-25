#!/usr/bin/env tsx

import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

// Load environment variables
dotenv.config({ path: '.env' })

async function testSupabaseConnection() {
  console.log('🔍 Testing Supabase Connection...\n')

  // Check environment variables
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  console.log('📋 Environment Variables:')
  console.log(`  NEXT_PUBLIC_SUPABASE_URL: ${supabaseUrl ? '✅ Set' : '❌ Missing'}`)
  console.log(`  NEXT_PUBLIC_SUPABASE_ANON_KEY: ${supabaseAnonKey ? '✅ Set' : '❌ Missing'}`)
  console.log(`  SUPABASE_SERVICE_ROLE_KEY: ${serviceRoleKey ? '✅ Set' : '❌ Missing'}`)

  if (!supabaseUrl || !supabaseAnonKey) {
    console.log('\n❌ Missing required environment variables!')
    console.log('Please check your .env file.')
    return
  }

  try {
    // Test anonymous client
    console.log('\n🔗 Testing Anonymous Client...')
    const supabase = createClient(supabaseUrl, supabaseAnonKey)
    
    // Test basic connection
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    
    if (authError) {
      console.log('  ✅ Anonymous client created successfully')
      console.log('  ℹ️  No user authenticated (expected for anonymous access)')
    } else {
      console.log('  ✅ Anonymous client created successfully')
      console.log('  ℹ️  User found:', user?.email || 'Unknown')
    }

    // Test database connection by checking if we can query
    console.log('\n🗄️  Testing Database Connection...')
    
    try {
      // Try to query a simple table or view
      const { data, error } = await supabase
        .from('users_profile')
        .select('count')
        .limit(1)
      
      if (error) {
        if (error.code === 'PGRST116') {
          console.log('  ✅ Database connection successful')
          console.log('  ℹ️  Table "users_profile" not found (migrations may not be applied yet)')
        } else {
          console.log('  ❌ Database query error:', error.message)
        }
      } else {
        console.log('  ✅ Database connection successful')
        console.log('  ✅ Table "users_profile" exists and accessible')
        console.log(`  📊 Records found: ${data?.length || 0}`)
      }
    } catch (dbError) {
      console.log('  ❌ Database connection failed:', dbError)
    }

    // Test service role client if available
    if (serviceRoleKey) {
      console.log('\n🔐 Testing Service Role Client...')
      try {
        const serviceClient = createClient(supabaseUrl, serviceRoleKey)
        console.log('  ✅ Service role client created successfully')
        
        // Test admin access
        const { data: adminData, error: adminError } = await serviceClient
          .from('users_profile')
          .select('count')
          .limit(1)
        
        if (adminError) {
          if (adminError.code === 'PGRST116') {
            console.log('  ℹ️  Table "users_profile" not found (migrations may not be applied yet)')
          } else {
            console.log('  ❌ Service role query error:', adminError.message)
          }
        } else {
          console.log('  ✅ Service role access successful')
        }
      } catch (serviceError) {
        console.log('  ❌ Service role client error:', serviceError)
      }
    }

    console.log('\n✅ Supabase connection test completed!')
    
    // Provide next steps
    console.log('\n📋 Next Steps:')
    console.log('1. Apply database migrations (see SUPABASE_SETUP.md)')
    console.log('2. Test the application in browser')
    console.log('3. Check debug panels on each page')
    console.log('4. Verify data loading and CRUD operations')

  } catch (error) {
    console.log('\n❌ Connection test failed:', error)
  }
}

// Run the test
testSupabaseConnection().catch(console.error)
