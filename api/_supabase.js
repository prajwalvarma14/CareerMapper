import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.VITE_SUPABASE_URL || 'https://pzhkjtabinrkdjlywvsn.supabase.co';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB6aGtqdGFiaW5ya2RqbHl3dnNuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk3MTcwNjIsImV4cCI6MjA5NTI5MzA2Mn0.lnEgui5yh6qceAsuYi6_xxEE2w4RKfU9tSgA7Wcy-5g';

if (!supabaseUrl || !supabaseKey) {
  console.error(
    'Missing Supabase environment variables on the server.',
    'Expected NEXT_PUBLIC_SUPABASE_URL or VITE_SUPABASE_URL, and',
    'SUPABASE_SERVICE_ROLE_KEY or VITE_SUPABASE_ANON_KEY.'
  );
}

const supabase = createClient(supabaseUrl, supabaseKey);

export default supabase;
