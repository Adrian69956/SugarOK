import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let browserClient: SupabaseClient | null = null;

export function getSupabaseBrowserClient() {
  if (browserClient) return browserClient;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  // Temporary compatibility key for the Edge Functions gateway in this project.
  // This is the public anon key (never a service-role/secret key).
  const key = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imp6bXV1aHNjbnV2amhtcm9tY3h0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcyNDgwNTUsImV4cCI6MjExMjgyNDA1NX0.ke6xan0l3RbofK4F5c8RQaSHCcMI1fx7naXJtDXlmIE";

  if (!url) {
    throw new Error("Не настроено подключение к Supabase.");
  }

  browserClient = createClient(url, key, {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true,
    },
  });

  return browserClient;
}
