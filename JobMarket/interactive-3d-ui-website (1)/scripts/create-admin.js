#!/usr/bin/env node
/**
 * create-admin.js
 *
 * Usage:
 *  - Unix/macOS:
 *      SUPABASE_URL="https://..." SUPABASE_SERVICE_ROLE_KEY="<service-role-key>" node scripts/create-admin.js
 *  - Windows PowerShell:
 *      $env:SUPABASE_URL = "https://..."; $env:SUPABASE_SERVICE_ROLE_KEY = "<service-role-key>"; node scripts/create-admin.js
 *
 * This script uses the Supabase service-role key. Do NOT commit that key.
 */

const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error('Error: Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in your environment.');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

(async () => {
  try {
    const accounts = [
      { email: 'admin@nexora.io', password: '909', full_name: 'Nexora Admin', role: 'admin' },
      { email: 'guest@nexora.io', password: '909', full_name: 'Nexora Guest', role: 'guest' },
    ];

    for (const account of accounts) {
      console.log('Creating auth user:', account.email);
      const { data, error } = await supabase.auth.admin.createUser({
        email: account.email,
        password: account.password,
        email_confirm: true,
      });

      if (error) {
        if (error.message.includes('already exists')) {
          console.log(`User already exists: ${account.email}`);
        } else {
          console.error('Failed to create auth user:', error);
          process.exit(1);
        }
      }

      const userId = data?.user?.id || data?.id;
      if (!userId) {
        console.warn('Warning: could not determine user id from response. Response:', data);
      } else {
        console.log('Auth user created with id:', userId);

        // Upsert a matching profiles row (so frontend role checks work)
        const { error: upsertErr } = await supabase.from('profiles').upsert({
          id: userId,
          email: account.email,
          full_name: account.full_name,
          role: account.role,
        }, { onConflict: 'id' });

        if (upsertErr) {
          console.error('Failed to upsert profiles row:', upsertErr);
          process.exit(1);
        }
        console.log(`Profile upserted for ${account.email}.`);
      }
    }

    process.exit(0);
  } catch (err) {
    console.error('Unexpected error:', err);
    process.exit(1);
  }
})();
