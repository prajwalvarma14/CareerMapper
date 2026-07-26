export interface DashboardMetrics {
  totalJobSeekers: number;
  totalEmployers: number;
  totalActiveJobs: number;
  totalApplications: number;
  pendingVerificationRequests: number;
  aiSuccessRate: number;
}

export interface GrowthPoint {
  label: string;
  jobSeekers: number;
  employers: number;
  jobs: number;
  applications: number;
}

export interface AiTrendPoint {
  label: string;
  aiSuccess: number;
  satisfaction: number;
  quality: number;
}

export interface DistributionPoint {
  name: string;
  value: number;
  fill: string;
}

export interface FunnelStage {
  stage: string;
  value: number;
}

export interface IndustryMetric {
  industry: string;
  applications: number;
}

export type ActivityEventType = 'registration' | 'application' | 'verification' | 'posting';

export interface ActivityItem {
  id: string;
  type: ActivityEventType;
  title: string;
  subtitle: string;
  timestamp: string;
  detail: string;
}

export interface VerificationRow {
  id: string;
  userId: string;
  userName: string;
  email: string;
  status: 'pending' | 'approved' | 'rejected';
  submittedDocuments: Array<{ name: string; url: string }>; 
  createdAt: string;
}

export interface PlatformInsight {
  id: string;
  title: string;
  value: string;
  subtitle: string;
  gradient: string;
  icon: string;
}
