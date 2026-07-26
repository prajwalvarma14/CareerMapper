import { createClient } from '@supabase/supabase-js';

async function inspectProfiles() {
  const url = process.env.VITE_JOBMARKET_SUPABASE_URL;
  const anonKey = process.env.VITE_JOBMARKET_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    console.error("Missing environment variables!");
    return;
  }

  const supabase = createClient(url, anonKey);

  console.log("Checking if profiles table exists by trying a select...");
  const { data, error } = await supabase.from('profiles').select('*').limit(1);
  if (error) {
    console.error("profiles table error:", error.message);
  } else {
    console.log("profiles EXISTS! Rows found:", data.length);
    console.log("profiles columns:", Object.keys(data[0] || {}));
  }
}

inspectProfiles();
