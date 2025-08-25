import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

// Load environment variables
dotenv.config({ path: '.env' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing required environment variables!')
  console.error('NEXT_PUBLIC_SUPABASE_URL:', supabaseUrl ? '✅ Set' : '❌ Missing')
  console.error('SUPABASE_SERVICE_ROLE_KEY:', supabaseServiceKey ? '✅ Set' : '❌ Missing')
  process.exit(1)
}

async function testUserProfileCreation() {
  console.log('🔍 Testing user profile creation...')
  
  try {
    // Create service role client
    const supabase = createClient(supabaseUrl!, supabaseServiceKey!, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    })
    
    // Test 1: Check if users_profile table exists and has data
    console.log('\n📊 Checking users_profile table...')
    const { data: profiles, error: profilesError } = await supabase
      .from('users_profile')
      .select('*')
      .limit(5)
    
    if (profilesError) {
      console.error('❌ Error querying users_profile:', profilesError)
    } else {
      console.log(`✅ Found ${profiles?.length || 0} user profiles`)
      if (profiles && profiles.length > 0) {
        console.log('Sample profile:', profiles[0])
      }
    }
    
    // Test 2: Check if auth.users table has data (using service role)
    console.log('\n🔐 Checking auth.users table...')
    try {
      const { data: users, error: usersError } = await supabase.auth.admin.listUsers()
      
      if (usersError) {
        console.error('❌ Error querying auth.users:', usersError)
      } else {
        console.log(`✅ Found ${users?.users?.length || 0} auth users`)
        if (users?.users && users.users.length > 0) {
          console.log('Sample user:', {
            id: users.users[0].id,
            email: users.users[0].email,
            created_at: users.users[0].created_at
          })
        }
      }
    } catch (error) {
      console.log('⚠️  Could not query auth.users (this might be a permissions issue)')
    }
    
    // Test 3: Check if the trigger function exists
    console.log('\n⚡ Checking trigger function...')
    try {
      const { data: functions, error: functionsError } = await supabase
        .rpc('get_function_definition', { function_name: 'handle_new_user' })
      
      if (functionsError) {
        console.log('⚠️  Trigger function check failed (this is normal if function doesn\'t exist)')
      } else {
        console.log('✅ Trigger function exists')
      }
    } catch (error) {
      console.log('⚠️  Trigger function check failed (function might not exist)')
    }
    
    // Test 4: Check if the trigger exists
    console.log('\n🔗 Checking trigger...')
    try {
      const { data: triggers, error: triggersError } = await supabase
        .from('information_schema.triggers')
        .select('*')
        .eq('trigger_name', 'on_auth_user_created')
        .eq('event_object_table', 'users')
      
      if (triggersError) {
        console.error('❌ Error checking triggers:', triggersError)
      } else {
        console.log(`✅ Found ${triggers?.length || 0} triggers for auth.users`)
      }
    } catch (error) {
      console.log('⚠️  Could not check triggers (this might be a permissions issue)')
    }
    
    // Test 5: Try to manually create a user profile
    console.log('\n🧪 Testing manual user profile creation...')
    const testUserId = '00000000-0000-0000-0000-000000000001'
    
    try {
      const { data: insertResult, error: insertError } = await supabase
        .from('users_profile')
        .insert({
          id: testUserId,
          full_name: 'Test User'
        })
        .select()
      
      if (insertError) {
        console.error('❌ Error inserting test profile:', insertError)
        
        // Check if it's a foreign key constraint error
        if (insertError.message.includes('violates foreign key constraint')) {
          console.log('\n🔍 This suggests the auth.users table doesn\'t have a matching user ID')
          console.log('💡 The trigger should automatically create profiles when users sign up')
        }
      } else {
        console.log('✅ Successfully created test profile:', insertResult)
        
        // Clean up
        await supabase
          .from('users_profile')
          .delete()
          .eq('id', testUserId)
        console.log('🧹 Cleaned up test profile')
      }
    } catch (error) {
      console.error('❌ Unexpected error during test:', error)
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error)
  }
}

// Run the test
testUserProfileCreation()
  .then(() => {
    console.log('\n✅ Test completed')
    process.exit(0)
  })
  .catch((error) => {
    console.error('\n❌ Test failed:', error)
    process.exit(1)
  })
