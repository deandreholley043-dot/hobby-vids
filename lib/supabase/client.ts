import { createBrowserClient as createSupabaseBrowserClient } from "@supabase/ssr"

let client: ReturnType<typeof createSupabaseBrowserClient> | null = null

export function getSupabaseBrowserClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  // Return null if credentials are missing
  if (!url || !key) {
    console.warn("Supabase credentials not configured. Some features will be disabled.")
    return null
  }

  if (client) return client

  client = createSupabaseBrowserClient(url, key)

  return client
}

export function createBrowserClient() {
  return getSupabaseBrowserClient()
}
