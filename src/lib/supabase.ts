import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || "";
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || "";

/**
 * If env vars are missing, createClient("", "") can lead to runtime hangs/failures.
 * Export a minimal no-op client so auth/loading can resolve and the app can render.
 */
const noOpSupabase: any = {
  auth: {
    getSession: async () => ({ data: { session: null } }),
    onAuthStateChange: () => ({
      data: { subscription: { unsubscribe: () => {} } },
    }),
    signOut: async () => ({}),
  },
  from: () => ({
    select: () => ({
      eq: () => ({
        maybeSingle: async () => ({ data: null, error: null }),
      }),
    }),
  }),
};

const supabase = !supabaseUrl || !supabaseAnonKey
  ? (console.warn(
      "Supabase credentials missing. Please define VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your .env file."
    ) as any, noOpSupabase)
  : createClient(supabaseUrl, supabaseAnonKey);

export { supabase };
