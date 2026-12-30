import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.4";

export const SUPABASE_URL = "https://jwpnnttqquvatjmjreql.supabase.co";
export const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_Uo7_3TCYv0EN9GMHeora7w_mBAhCOoq";
export const SUPABASE_SITE_URL = "https://mhndhlaly94-a11y.github.io/infinite-learning/home.html";

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    autoRefreshToken: true,
    detectSessionInUrl: true,
    persistSession: true,
    storageKey: "mai-supabase-auth",
  },
});
