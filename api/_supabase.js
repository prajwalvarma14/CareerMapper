import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error(
    'Missing Supabase environment variables on the server.',
    'Expected NEXT_PUBLIC_SUPABASE_URL or VITE_SUPABASE_URL, and',
    'SUPABASE_SERVICE_ROLE_KEY or VITE_SUPABASE_ANON_KEY.'
  );
}

const supabase = createClient(supabaseUrl || '', supabaseKey || '');

export default supabase;
