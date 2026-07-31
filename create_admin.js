import 'dotenv/config'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.VITE_SUPABASE_URL
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  console.error("Missing Supabase credentials in .env")
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseAnonKey)

async function createAdmin() {
  console.log("Attempting to create admin user...")
  
  const { data, error } = await supabase.auth.signUp({
    email: 'testadmin@example.com',
    password: 'AdminPassword123!',
  })

  if (error) {
    console.error("Error creating admin:", error.message)
    return
  }

  console.log("Admin user created successfully!")
  console.log("Email: testadmin@example.com")
  console.log("Password: AdminPassword123!")
  
  if (data.user && data.user.identities && data.user.identities.length === 0) {
      console.log("Note: This email might already be registered.")
  } else {
      console.log("IMPORTANT: Depending on your Supabase settings, you may need to confirm this email address before logging in, or disable 'Confirm email' in the Supabase Auth settings.")
  }
}

createAdmin()
