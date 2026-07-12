import { createClient } from '@supabase/supabase-js'

// Supabase (hosted Postgres + auth). Configured via Vite env vars — see
// .env.example and the README's "Cloud accounts & database" section.
//
// When the env vars are missing this exports null and the app runs in
// local-only mode: simulated sign-in and localStorage persistence. That way a
// fresh clone works with zero setup.
const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = url && anonKey ? createClient(url, anonKey) : null

// Map a Supabase auth user to the app's user shape ({ email, name, avatar }).
export const toAppUser = (u) => ({
  id: u.id,
  email: u.email,
  name:
    u.user_metadata?.full_name ||
    u.user_metadata?.name ||
    u.email?.split('@')[0] ||
    'User',
  avatar: u.user_metadata?.avatar_url || null,
})
