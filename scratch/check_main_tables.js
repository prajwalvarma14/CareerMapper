import { createClient } from '@supabase/supabase-js';

async function testMainApp() {
  const url = process.env.VITE_SUPABASE_URL;
  const anonKey = process.env.VITE_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    console.error("Missing environment variables for main app!");
    return;
  }

  const supabase = createClient(url, anonKey);

  console.log("Checking VITE_SUPABASE_URL:", url);

  const { data: sessions, error: sError } = await supabase.from('career_sessions').select('*').limit(5);
  if (sError) {
    console.error("career_sessions table error:", sError.message);
  } else {
    console.log(`Success! Found ${sessions.length} sessions in career_sessions table.`);
  }

  const { data: notes, error: nError } = await supabase.from('session_notes').select('*').limit(5);
  if (nError) {
    console.error("session_notes table error:", nError.message);
  } else {
    console.log(`Success! Found ${notes.length} notes in session_notes table.`);
  }
}

testMainApp();
