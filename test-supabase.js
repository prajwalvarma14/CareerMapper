import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import dotenv from 'dotenv';

dotenv.config();

const supabase = createClient(process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_ANON_KEY);

async function test() {
  console.log('Fetching sessions...');
  const { data: sessions, error: fetchError } = await supabase.from('career_sessions').select('*').limit(1);
  
  if (fetchError) {
    console.error('Fetch Error:', fetchError);
    return;
  }
  
  if (sessions.length === 0) {
    console.log('No sessions found.');
    return;
  }
  
  console.log('Session found:', sessions[0].id, sessions[0].user_name);
  
  console.log('Attempting update...');
  const { error: updateError } = await supabase
    .from('career_sessions')
    .update({ user_name: sessions[0].user_name + ' test' })
    .eq('id', sessions[0].id);
    
  if (updateError) {
    console.error('Update Error:', updateError);
  } else {
    console.log('Update successful!');
  }
}

test();
