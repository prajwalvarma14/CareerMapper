import { createClient } from '@supabase/supabase-js';

async function inspectTables() {
  const url = process.env.VITE_JOBMARKET_SUPABASE_URL;
  const anonKey = process.env.VITE_JOBMARKET_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    console.error("Missing environment variables!");
    return;
  }

  const supabase = createClient(url, anonKey);

  console.log("Inspecting companies table...");
  const { data: companies, error: cError } = await supabase.from('companies').select('*').limit(1);
  if (cError) {
    console.error("companies error:", cError.message);
  } else {
    console.log("companies columns:", Object.keys(companies[0] || {}));
    console.log("companies sample row:", companies[0]);
  }

  console.log("\nInspecting company_roles table...");
  const { data: roles, error: rError } = await supabase.from('company_roles').select('*').limit(1);
  if (rError) {
    console.error("company_roles error:", rError.message);
  } else {
    console.log("company_roles columns:", Object.keys(roles[0] || {}));
    console.log("company_roles sample row:", roles[0]);
  }

  console.log("\nInspecting job_markets table...");
  const { data: markets, error: mError } = await supabase.from('job_markets').select('*').limit(1);
  if (mError) {
    console.error("job_markets error:", mError.message);
  } else {
    console.log("job_markets columns:", Object.keys(markets[0] || {}));
    console.log("job_markets sample row:", markets[0]);
  }
}

inspectTables();
