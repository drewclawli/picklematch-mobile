import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

const SUPABASE_URL = 'https://qdzrsunlnodrwlakglhm.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_64DPKm8vpqRyl2ykNU9y4g_qTvPtHry';

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    persistSession: false,
    autoRefreshToken: true,
    detectSessionInUrl: false,
  },
});
