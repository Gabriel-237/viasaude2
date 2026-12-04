import { createClient } from '@supabase/supabase-js';
import { config } from './config.js';

// Cliente com a chave privilegiada. Existe SOMENTE neste processo Node.
export const supabase = createClient(config.supabaseUrl, config.supabaseKey, {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
});
