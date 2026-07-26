import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_JOBMARKET_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_JOBMARKET_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Types for TypeScript support
export interface JobApplicant {
  id: string;
  name: string;
  age: number;
  area: string;
  skills: string[];
}

export interface HiringJob {
  id: string;
  company_name: string;
  required_skills: string[];
  required_applicants: JobApplicant[];
  created_at: string;
  updated_at: string;
}
