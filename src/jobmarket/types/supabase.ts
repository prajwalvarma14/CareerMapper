export type ProfileRole = 'admin' | 'employer' | 'job_seeker';

export interface Profile {
  id: string;
  role: ProfileRole;
  full_name: string;
  email: string;
  verified: boolean;
  created_at: string;
}

export interface Job {
  id: string;
  employer_id: string;
  title: string;
  company: string;
  industry: string;
  active: boolean;
  created_at: string;
}

export type ApplicationStatus = 'pending' | 'reviewed' | 'interview' | 'hired' | 'rejected';

export interface Application {
  id: string;
  job_id: string;
  user_id: string;
  ai_match_score: number;
  status: ApplicationStatus;
  created_at: string;
}

export interface Review {
  id: string;
  application_id: string;
  rating: number;
  feedback: string;
  created_at: string;
}

export type VerificationRequestStatus = 'pending' | 'approved' | 'rejected';

export interface VerificationRequest {
  id: string;
  user_id: string;
  status: VerificationRequestStatus;
  submitted_documents: Array<{ name: string; url: string }> | Record<string, string>;
  created_at: string;
}
