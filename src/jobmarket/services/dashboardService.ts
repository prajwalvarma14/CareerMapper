import { supabase } from '@/jobmarket/lib/supabase';
import type { Profile, Review, VerificationRequest, Application, Job } from '@/jobmarket/types/supabase';
import type {
  DashboardMetrics,
  GrowthPoint,
  AiTrendPoint,
  DistributionPoint,
  FunnelStage,
  IndustryMetric,
  ActivityItem,
  VerificationRow,
  PlatformInsight,
} from '@/jobmarket/types/dashboard';

const today = new Date();
const startOfYear = new Date(today.getFullYear() - 1, today.getMonth(), 1);

const monthLabels = Array.from({ length: 12 }).map((_, idx) => {
  const date = new Date(startOfYear.getFullYear(), startOfYear.getMonth() + idx, 1);
  return date.toLocaleDateString('en-US', { month: 'short' });
});

const insightTemplates: PlatformInsight[] = [
  {
    id: 'growth',
    title: 'Overall Platform Growth',
    value: '+156.8%',
    subtitle: 'Compared to last year',
    gradient: 'from-blue-500 to-cyan-500',
    icon: 'TrendingUp',
  },
  {
    id: 'jobs',
    title: 'Increase in Jobs Posted',
    value: '+602 jobs',
    subtitle: 'In the last 30 days',
    gradient: 'from-purple-500 to-pink-500',
    icon: 'Briefcase',
  },
  {
    id: 'applications',
    title: 'Increase in Applications',
    value: '+8,240',
    subtitle: 'Growing engagement',
    gradient: 'from-orange-500 to-red-500',
    icon: 'FileText',
  },
  {
    id: 'bounce',
    title: 'Reduced Bounce Rate',
    value: '-24.5%',
    subtitle: 'Better user experience',
    gradient: 'from-green-500 to-emerald-500',
    icon: 'BarChart3',
  },
  {
    id: 'retention',
    title: 'Increased Retention',
    value: '+45.2%',
    subtitle: 'User loyalty improved',
    gradient: 'from-yellow-500 to-orange-500',
    icon: 'Users',
  },
  {
    id: 'satisfaction',
    title: 'User Satisfaction Score',
    value: '91.8/100',
    subtitle: 'Excellent platform rating',
    gradient: 'from-rose-500 to-pink-500',
    icon: 'Award',
  },
];

const normalizeDocuments = (submitted: VerificationRequest['submitted_documents']) => {
  if (Array.isArray(submitted)) {
    return submitted;
  }

  if (!submitted || typeof submitted !== 'object') {
    return [];
  }

  return Object.entries(submitted).map(([name, url]) => ({ name, url }));
};

export async function fetchDashboardMetrics(): Promise<DashboardMetrics> {
  const [totalJobSeekers, totalEmployers, totalApplications, pendingVerificationRequests] = await Promise.all([
    getTotalJobSeekers(),
    getTotalEmployers(),
    getTotalApplications(),
    getPendingVerifications(),
  ]);

  const activeJobsRes = await supabase
    .from('jobs')
    .select('id', { count: 'exact', head: true })
    .eq('active', true);

  const totalActiveJobs = activeJobsRes.count ?? 0;
  const aiSuccessRate = await calculateAiSuccessRate(totalApplications);

  return {
    totalJobSeekers,
    totalEmployers,
    totalActiveJobs,
    totalApplications,
    pendingVerificationRequests,
    aiSuccessRate,
  };
}

async function calculateAiSuccessRate(totalApplications: number): Promise<number> {
  if (totalApplications === 0) {
    return 0;
  }

  const hiredRes = await supabase
    .from('applications')
    .select('id', { count: 'exact', head: false })
    .eq('status', 'hired');

  if (hiredRes.error || !hiredRes.data) {
    return 0;
  }

  const hiredIds = hiredRes.data.map((application) => application.id);
  if (hiredIds.length === 0) {
    return 0;
  }

  const reviewedRes = await supabase
    .from('reviews')
    .select('application_id', { count: 'exact', head: true })
    .in('application_id', hiredIds)
    .gte('rating', 4);

  const successful = reviewedRes.count ?? 0;
  return Number(((successful / totalApplications) * 100).toFixed(1));
}

export async function getTotalJobSeekers(): Promise<number> {
  const { count, error } = await supabase
    .from('profiles')
    .select('id', { count: 'exact', head: true })
    .eq('role', 'job_seeker');

  if (error) {
    console.error('getTotalJobSeekers error', error);
    return 0;
  }

  return count ?? 0;
}

export async function getTotalEmployers(): Promise<number> {
  const { count, error } = await supabase
    .from('profiles')
    .select('id', { count: 'exact', head: true })
    .eq('role', 'employer');

  if (error) {
    console.error('getTotalEmployers error', error);
    return 0;
  }

  return count ?? 0;
}

export async function getTotalJobs(): Promise<number> {
  const { count, error } = await supabase
    .from('jobs')
    .select('id', { count: 'exact', head: true });

  if (error) {
    console.error('getTotalJobs error', error);
    return 0;
  }

  return count ?? 0;
}

export async function getTotalApplications(): Promise<number> {
  const { count, error } = await supabase
    .from('applications')
    .select('id', { count: 'exact', head: true });

  if (error) {
    console.error('getTotalApplications error', error);
    return 0;
  }

  return count ?? 0;
}

export async function getPendingVerifications(): Promise<number> {
  const { count, error } = await supabase
    .from('verification_requests')
    .select('id', { count: 'exact', head: true })
    .eq('status', 'pending');

  if (error) {
    console.error('getPendingVerifications error', error);
    return 0;
  }

  return count ?? 0;
}

export async function fetchMonthlyGrowth(): Promise<GrowthPoint[]> {
  const [profilesRes, jobsRes, applicationsRes] = await Promise.all([
    supabase.from('profiles').select('id, role, created_at'),
    supabase.from('jobs').select('id, active, created_at'),
    supabase.from('applications').select('id, created_at'),
  ]);

  const profileRows = (profilesRes.data ?? []) as Pick<Profile, 'id' | 'role' | 'created_at'>[];
  const jobRows = (jobsRes.data ?? []) as Pick<Job, 'id' | 'created_at'>[];
  const applicationRows = (applicationsRes.data ?? []) as Pick<Application, 'id' | 'created_at'>[];

  return monthLabels.map((label, idx) => {
    const date = new Date(startOfYear.getFullYear(), startOfYear.getMonth() + idx, 1);
    const monthEnd = new Date(date.getFullYear(), date.getMonth() + 1, 1);

    return {
      label,
      jobSeekers: profileRows.filter((profile) => profile.role === 'job_seeker' && new Date(profile.created_at) < monthEnd).length,
      employers: profileRows.filter((profile) => profile.role === 'employer' && new Date(profile.created_at) < monthEnd).length,
      jobs: jobRows.filter((job) => new Date(job.created_at) < monthEnd).length,
      applications: applicationRows.filter((application) => new Date(application.created_at) < monthEnd).length,
    };
  });
}

export async function fetchAiSuccessTrend(): Promise<AiTrendPoint[]> {
  const { data: reviews, error: reviewsError } = await supabase
    .from('reviews')
    .select('rating, created_at');

  if (reviewsError || !reviews) {
    return [];
  }

  const buckets = Array.from({ length: 10 }).map((_, idx) => {
    const weekLabel = `W${idx + 1}`;
    return { label: weekLabel, aiSuccess: 0, satisfaction: 0, quality: 0, count: 0 };
  });

  (reviews as Pick<Review, 'rating' | 'created_at'>[]).forEach((review) => {
    const created = new Date(review.created_at);
    const diff = Math.max(0, Math.min(9, Math.floor((today.getTime() - created.getTime()) / (7 * 24 * 60 * 60 * 1000))));
    const index = 9 - diff;
    if (!buckets[index]) return;
    buckets[index].aiSuccess += review.rating * 20;
    buckets[index].satisfaction += review.rating * 20;
    buckets[index].quality += review.rating * 20;
    buckets[index].count += 1;
  });

  return buckets.map((bucket) => ({
    label: bucket.label,
    aiSuccess: bucket.count ? Number((bucket.aiSuccess / bucket.count).toFixed(1)) : 0,
    satisfaction: bucket.count ? Number((bucket.satisfaction / bucket.count).toFixed(1)) : 0,
    quality: bucket.count ? Number((bucket.quality / bucket.count).toFixed(1)) : 0,
  }));
}

export async function fetchUserDistribution(): Promise<DistributionPoint[]> {
  const [jobSeekersRes, employersRes, adminRes] = await Promise.all([
    supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'job_seeker'),
    supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'employer'),
    supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'admin'),
  ]);

  return [
    { name: 'Job Seekers', value: jobSeekersRes.count ?? 0, fill: '#3b82f6' },
    { name: 'Employers', value: employersRes.count ?? 0, fill: '#a855f7' },
    { name: 'Admins', value: adminRes.count ?? 0, fill: '#f59e0b' },
  ];
}

export async function fetchTopIndustries(): Promise<IndustryMetric[]> {
  const { data, error } = await supabase.from('jobs').select('industry');
  const industryCounts: Record<string, number> = {};

  if (!data || error) {
    return [];
  }

  (data as Pick<Job, 'industry'>[]).forEach((job) => {
    const industry = job.industry || 'Other';
    industryCounts[industry] = (industryCounts[industry] ?? 0) + 1;
  });

  return Object.entries(industryCounts)
    .map(([industry, applications]) => ({ industry, applications }))
    .sort((a, b) => b.applications - a.applications)
    .slice(0, 5);
}

export async function fetchApplicationFunnel(): Promise<FunnelStage[]> {
  const statuses: FunnelStage[] = [
    { stage: 'Applications', value: 0 },
    { stage: 'Shortlisted', value: 0 },
    { stage: 'Interviews', value: 0 },
    { stage: 'Offered', value: 0 },
    { stage: 'Accepted', value: 0 },
  ];

  const { data, error } = await supabase.from('applications').select('status');
  if (!data || error) {
    return statuses;
  }

  (data as Pick<Application, 'status'>[]).forEach((application) => {
    if (application.status === 'pending') statuses[0].value += 1;
    if (application.status === 'reviewed') statuses[1].value += 1;
    if (application.status === 'interview') statuses[2].value += 1;
    if (application.status === 'hired') statuses[3].value += 1;
    if (application.status === 'rejected') statuses[4].value += 1;
  });

  return statuses;
}

export async function fetchRecentActivity(): Promise<ActivityItem[]> {
  const [profilesRes, appsRes, verifsRes, jobsRes] = await Promise.all([
    supabase.from('profiles').select('id, role, full_name, created_at'),
    supabase.from('applications').select('id, user_id, job_id, status, created_at'),
    supabase.from('verification_requests').select('id, user_id, status, submitted_documents, created_at'),
    supabase.from('jobs').select('id, employer_id, title, company, created_at'),
  ]);

  const profiles = (profilesRes.data ?? []) as Pick<Profile, 'id' | 'role' | 'full_name' | 'created_at'>[];
  const apps = (appsRes.data ?? []) as Pick<Application, 'id' | 'user_id' | 'job_id' | 'status' | 'created_at'>[];
  const verifs = (verifsRes.data ?? []) as Pick<VerificationRequest, 'id' | 'user_id' | 'status' | 'created_at'>[];
  const jobs = (jobsRes.data ?? []) as Pick<Job, 'id' | 'employer_id' | 'title' | 'company' | 'created_at'>[];

  const profileMap = Object.fromEntries(profiles.map((profile) => [profile.id, profile]));
  const jobMap = Object.fromEntries(jobs.map((job) => [job.id, job]));

  const registrations = profiles.map((profile) => ({
    id: `reg-${profile.id}`,
    type: 'registration' as const,
    title: `${profile.full_name} joined Nexora`,
    subtitle: profile.role === 'employer' ? 'Employer registered' : 'Job seeker registered',
    timestamp: profile.created_at,
    detail: `${profile.full_name} signed up as ${profile.role.replace('_', ' ')}`,
  }));

  const applications = apps.map((application) => {
    const user = profileMap[application.user_id];
    const job = jobMap[application.job_id];
    return {
      id: `app-${application.id}`,
      type: 'application' as const,
      title: `${user?.full_name ?? 'Applicant'} applied to ${job?.title ?? 'a job'}`,
      subtitle: `Application ${application.status}`,
      timestamp: application.created_at,
      detail: `${job?.company ?? 'Company'} application recorded`,
    };
  });

  const verificationEvents = verifs.map((request) => {
    const user = profileMap[request.user_id];
    return {
      id: `ver-${request.id}`,
      type: 'verification' as const,
      title: `Verification ${request.status}`,
      subtitle: user ? `${user.full_name} verification` : 'User verification activity',
      timestamp: request.created_at,
      detail: `${user?.full_name ?? 'User'} submitted documents for verification`,
    };
  });

  return [...registrations, ...applications, ...verificationEvents]
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 10);
}

export async function fetchVerificationRequests(): Promise<VerificationRow[]> {
  const { data, error } = await supabase
    .from('verification_requests')
    .select('id, status, submitted_documents, created_at, user:profiles(id, full_name, email)')
    .order('created_at', { ascending: false });

  if (error || !data) {
    return [];
  }

  return data.map((row: any) => ({
    id: row.id,
    userId: row.user?.id ?? '',
    userName: row.user?.full_name ?? 'Unknown',
    email: row.user?.email ?? 'unknown@example.com',
    status: row.status,
    submittedDocuments: normalizeDocuments(row.submitted_documents),
    createdAt: row.created_at,
  }));
}

export async function approveVerificationRequest(requestId: string, userId: string): Promise<boolean> {
  const { error } = await supabase
    .from('verification_requests')
    .update({ status: 'approved' })
    .eq('id', requestId);

  if (error) {
    return false;
  }

  const { error: profileError } = await supabase
    .from('profiles')
    .update({ verified: true })
    .eq('id', userId);

  return !profileError;
}

export async function rejectVerificationRequest(requestId: string): Promise<boolean> {
  const { error } = await supabase
    .from('verification_requests')
    .update({ status: 'rejected' })
    .eq('id', requestId);

  return !error;
}

export async function fetchPlatformInsights(): Promise<PlatformInsight[]> {
  return insightTemplates;
}
