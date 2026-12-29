import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();
const supabaseEnabled = import.meta.env.VITE_ENABLE_SUPABASE === 'true';

export const isSupabaseConfigured = Boolean(supabaseEnabled && supabaseUrl && supabaseKey);

// Provide syntactically valid fallbacks so @supabase/supabase-js never throws at import time
// when running in local-only mode without Supabase configured.
export const supabase = createClient(
  supabaseUrl || 'https://offline.local.supabase.co',
  supabaseKey || 'offline-anon-key',
  isSupabaseConfigured
    ? undefined
    : {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
          detectSessionInUrl: false,
        },
      }
);
