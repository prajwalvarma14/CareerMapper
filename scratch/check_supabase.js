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

  console.log("\n--- Checking profiles table ---");
  const { data: profiles, error: pError } = await supabase.from('profiles').select('*');
  if (pError) {
    console.error("Profiles error:", pError.message);
  } else {
    console.log(`Success! Found ${profiles.length} profiles.`);
    if (profiles.length > 0) console.log("Sample:", profiles.slice(0, 2));
  }

  console.log("\n--- Checking jobs table ---");
  const { data: jobs, error: jError } = await supabase.from('jobs').select('*');
  if (jError) {
    console.error("Jobs error:", jError.message);
  } else {
    console.log(`Success! Found ${jobs.length} jobs.`);
    if (jobs.length > 0) console.log("Sample:", jobs.slice(0, 2));
  }

  console.log("\n--- Checking applications table ---");
  const { data: apps, error: aError } = await supabase.from('applications').select('*');
  if (aError) {
    console.error("Applications error:", aError.message);
  } else {
    console.log(`Success! Found ${apps.length} applications.`);
  }

  console.log("\n--- Checking verification_requests table ---");
  const { data: verifs, error: vError } = await supabase.from('verification_requests').select('*');
  if (vError) {
    console.error("Verification Requests error:", vError.message);
  } else {
    console.log(`Success! Found ${verifs.length} verification requests.`);
  }
}

async function run() {
  await checkProject("MAIN CAREER GUIDANCE APP", process.env.VITE_SUPABASE_URL, process.env.VITE_SUPABASE_ANON_KEY);
  await checkProject("JOB MARKET (NEXORA)", process.env.VITE_JOBMARKET_SUPABASE_URL, process.env.VITE_JOBMARKET_SUPABASE_ANON_KEY);
  await checkProject("VERCEL.JSON SANDBOX DB", "https://vdrcvcyrvqkcbasgmxor.supabase.co", "sb_publishable_u-3OLkhco3y-Kyw5KWauLg_GSteHLJw");
}

run();
