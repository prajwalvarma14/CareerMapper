import { createClient } from '@supabase/supabase-js';

async function testInsertEmailOnly() {
  const url = process.env.VITE_JOBMARKET_SUPABASE_URL;
  const anonKey = process.env.VITE_JOBMARKET_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    console.error("Missing environment variables!");
    return;
  }

  const supabase = createClient(url, anonKey);

  console.log("Attempting to insert profile with email only...");
  const tempEmail = `test-${Date.now()}@example.com`;
  const { data, error } = await supabase.from('profiles').insert({
    email: tempEmail
  }).select();

  if (error) {
    console.error("❌ Insert failed:", error.message);
  } else {
    console.log("✅ Insert succeeded!", data);
    await supabase.from('profiles').delete().eq('email', tempEmail);
  }
}

testInsertEmailOnly();
