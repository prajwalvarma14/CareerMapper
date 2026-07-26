import { createClient } from '@supabase/supabase-js';

async function checkProject(name, url, anonKey) {
  console.log(`\n========================================`);
  console.log(`Checking project: ${name}`);
  console.log(`URL: ${url}`);
  console.log(`========================================`);

  if (!url || !anonKey) {
    console.error("Missing environment variables for this project!");
    return;
  }

  const supabase = createClient(url, anonKey);

  const tables = ['companies', 'company_roles', 'job_markets', 'hiring_jobs', 'jobs', 'applications'];

  for (const table of tables) {
    const { data, error } = await supabase.from(table).select('*').limit(1);
    if (error) {
      console.log(`❌ Table '${table}' check failed: ${error.message}`);
    } else {
      console.log(`✅ Table '${table}' EXISTS! Rows found: ${data.length}`);
    }
  }
}

async function run() {
  await checkProject("MAIN CAREER GUIDANCE APP", process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_ANON_KEY);
  await checkProject("JOB MARKET (NEXORA)", process.env.VITE_JOBMARKET_SUPABASE_URL, process.env.VITE_JOBMARKET_SUPABASE_ANON_KEY);
}

run();
