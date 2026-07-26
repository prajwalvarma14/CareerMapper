-- Supabase schema and seed data for Nexora admin dashboard
-- Run this in your Supabase project's SQL editor (SQL > New query)

/* Enable pgcrypto for gen_random_uuid() if not already enabled */
create extension if not exists pgcrypto;

-- Profiles table (user metadata separate from auth.users)
create table if not exists profiles (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  full_name text,
  role text default 'user',
  metadata jsonb,
  created_at timestamptz default now()
);

-- Verification requests (admin workflows)
create table if not exists verification_requests (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references profiles(id) on delete cascade,
  status text default 'pending',
  request_data jsonb,
  created_at timestamptz default now(),
  processed_at timestamptz
);

-- Jobs / hiring feed
create table if not exists jobs (
  id uuid primary key default gen_random_uuid(),
  company text,
  title text,
  location text,
  salary_range text,
  description text,
  posted_at timestamptz default now()
);

-- Applications for jobs
create table if not exists applications (
  id uuid primary key default gen_random_uuid(),
  job_id uuid references jobs(id) on delete cascade,
  profile_id uuid references profiles(id),
  status text default 'applied',
  created_at timestamptz default now()
);

-- Seed a basic admin profile and sample jobs/requests
insert into profiles (email, full_name, role)
values ('admin@nexora.local', 'Nexora Admin', 'admin')
on conflict (email) do nothing;

insert into jobs (company, title, location, salary_range, description)
values
('Acme Corp', 'Frontend Engineer', 'Remote', '$80k-$110k', 'Work on interactive UIs'),
('Globex', 'Backend Engineer', 'New York, NY', '$100k-$140k', 'Build reliable APIs'),
('Initech', 'Product Designer', 'San Francisco, CA', '$90k-$130k', 'Design intuitive interfaces')
on conflict do nothing;

insert into verification_requests (profile_id, request_data)
select id, jsonb_build_object('notes','Initial test request') from profiles limit 1
on conflict do nothing;

-- Quick sanity queries (uncomment to run individually in SQL editor)
-- select count(*) from profiles;
-- select * from jobs order by posted_at desc limit 10;
-- select * from verification_requests order by created_at desc limit 10;
-- Nexora Admin Dashboard SQL Schema

-- Enable uuid generation if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Profiles table for admin, employer and job seeker accounts
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  role text NOT NULL CHECK (role IN ('admin', 'employer', 'job_seeker')),
  full_name text NOT NULL,
  email text NOT NULL UNIQUE,
  verified boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Jobs table with industry metadata
CREATE TABLE IF NOT EXISTS jobs (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  employer_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  company text NOT NULL,
  industry text NOT NULL,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Applications table capturing AI match score and status
CREATE TABLE IF NOT EXISTS applications (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  job_id uuid NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  ai_match_score numeric(5,2) NOT NULL DEFAULT 0,
  status text NOT NULL CHECK (status IN ('pending', 'reviewed', 'interview', 'hired', 'rejected')),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Reviews table for completed applications
CREATE TABLE IF NOT EXISTS reviews (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  application_id uuid NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
  rating integer NOT NULL CHECK (rating BETWEEN 1 AND 5),
  feedback text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Verification requests for users and employers
CREATE TABLE IF NOT EXISTS verification_requests (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  status text NOT NULL CHECK (status IN ('pending', 'approved', 'rejected')),
  submitted_documents jsonb NOT NULL DEFAULT '[]',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Indexes for fast analytics queries
CREATE INDEX IF NOT EXISTS idx_profiles_role_created_at ON profiles(role, created_at);
CREATE INDEX IF NOT EXISTS idx_jobs_active_created_at ON jobs(active, created_at);
CREATE INDEX IF NOT EXISTS idx_applications_status_created_at ON applications(status, created_at);
CREATE INDEX IF NOT EXISTS idx_reviews_application_id_rating ON reviews(application_id, rating);
CREATE INDEX IF NOT EXISTS idx_verification_status_created_at ON verification_requests(status, created_at);
