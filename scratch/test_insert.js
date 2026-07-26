import { createClient } from '@supabase/supabase-js';

async function testInsert() {
  const url = process.env.VITE_JOBMARKET_SUPABASE_URL;
  const anonKey = process.env.VITE_JOBMARKET_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    console.error("Missing environment variables!");
    return;
  }

  const supabase = createClient(url, anonKey);

  console.log("Attempting to insert test profile...");
  const tempEmail = `test-${Date.now()}@example.com`;
  const { data, error } = await supabase.from('profiles').insert({
    email: tempEmail,
    full_name: 'Test User',
    role: 'job_seeker',
    verified: false
  }).select();

  if (error) {
    console.error("❌ Insert failed:", error.message);
    console.log("Trying alternative columns (admin dashboard profiles)...");
    
    const { data: data2, error: error2 } = await supabase.from('profiles').insert({
      email: tempEmail,
      full_name: 'Test User',
      role: 'user',
    }).select();

    if (error2) {
      console.error("❌ Alternative insert also failed:", error2.message);
    } else {
      console.log("✅ Alternative insert succeeded!", data2);
      // Delete the inserted test row
      await supabase.from('profiles').delete().eq('email', tempEmail);
    }
  } else {
    console.log("✅ Insert succeeded!", data);
    // Delete the inserted test row
    await supabase.from('profiles').delete().eq('email', tempEmail);
  }
}

testInsert();
