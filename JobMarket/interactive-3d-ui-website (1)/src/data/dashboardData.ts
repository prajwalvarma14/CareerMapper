export interface StatCardData {
  id: string;
  title: string;
  value: number;
  growth: number;
  icon: string;
  gradient: string;
  color: string;
  sparkData: number[];
}

export interface ChartDataPoint {
  date: string;
  jobSeekers?: number;
  employers?: number;
  jobs?: number;
  applications?: number;
  aiSuccess?: number;
  satisfaction?: number;
  quality?: number;
}

export interface ActivityItem {
  id: string;
  type: 'registration' | 'application' | 'verification' | 'posting';
  description: string;
  user: string;
  timestamp: string;
  status: 'pending' | 'completed' | 'verified';
}

export const statCardsData: StatCardData[] = [
  {
    id: 'job-seekers',
    title: 'Total Job Seekers',
    value: 28940,
    growth: 12.5,
    icon: 'Users',
    gradient: 'from-blue-400 to-cyan-400',
    color: 'text-blue-600',
    sparkData: [30, 45, 38, 52, 48, 65, 72],
  },
  {
    id: 'employers',
    title: 'Total Employers',
    value: 1240,
    growth: 8.3,
    icon: 'Building2',
    gradient: 'from-purple-400 to-pink-400',
    color: 'text-purple-600',
    sparkData: [20, 28, 35, 42, 38, 50, 58],
  },
  {
    id: 'active-jobs',
    title: 'Total Active Jobs',
    value: 5620,
    growth: 15.8,
    icon: 'Briefcase',
    gradient: 'from-orange-400 to-red-400',
    color: 'text-orange-600',
    sparkData: [25, 35, 40, 55, 52, 68, 75],
  },
  {
    id: 'applications',
    title: 'Total Applications',
    value: 42850,
    growth: 22.4,
    icon: 'FileText',
    gradient: 'from-green-400 to-emerald-400',
    color: 'text-green-600',
    sparkData: [40, 55, 65, 78, 85, 95, 110],
  },
  {
    id: 'ai-success',
    title: 'AI Match Success Rate',
    value: 94.2,
    growth: 5.6,
    icon: 'Zap',
    gradient: 'from-yellow-400 to-orange-400',
    color: 'text-yellow-600',
    sparkData: [88, 89, 90, 91, 92, 93, 94.2],
  },
  {
    id: 'satisfaction',
    title: 'User Satisfaction',
    value: 91.8,
    growth: 3.2,
    icon: 'Heart',
    gradient: 'from-rose-400 to-pink-400',
    color: 'text-rose-600',
    sparkData: [85, 86, 87, 89, 90, 91, 91.8],
  },
];

export const platformGrowthData: ChartDataPoint[] = [
  { date: 'Jan', jobSeekers: 2400, employers: 240, jobs: 800, applications: 2400 },
  { date: 'Feb', jobSeekers: 3210, employers: 380, jobs: 1200, applications: 3821 },
  { date: 'Mar', jobSeekers: 4500, employers: 520, jobs: 1800, applications: 5200 },
  { date: 'Apr', jobSeekers: 6200, employers: 780, jobs: 2400, applications: 7650 },
  { date: 'May', jobSeekers: 8900, employers: 1050, jobs: 3500, applications: 11200 },
  { date: 'Jun', jobSeekers: 12400, employers: 1200, jobs: 4800, applications: 18500 },
  { date: 'Jul', jobSeekers: 17500, employers: 1240, jobs: 5620, applications: 28400 },
  { date: 'Aug', jobSeekers: 22000, employers: 1240, jobs: 5500, applications: 35200 },
  { date: 'Sep', jobSeekers: 25600, employers: 1240, jobs: 5400, applications: 39500 },
  { date: 'Oct', jobSeekers: 27200, employers: 1240, jobs: 5500, applications: 41200 },
  { date: 'Nov', jobSeekers: 28500, employers: 1240, jobs: 5600, applications: 42300 },
  { date: 'Dec', jobSeekers: 28940, employers: 1240, jobs: 5620, applications: 42850 },
];

export const aiMatchSuccessData: ChartDataPoint[] = [
  { date: 'Week 1', aiSuccess: 82, satisfaction: 79, quality: 81 },
  { date: 'Week 2', aiSuccess: 84, satisfaction: 81, quality: 83 },
  { date: 'Week 3', aiSuccess: 86, satisfaction: 83, quality: 85 },
  { date: 'Week 4', aiSuccess: 88, satisfaction: 85, quality: 87 },
  { date: 'Week 5', aiSuccess: 89, satisfaction: 87, quality: 88 },
  { date: 'Week 6', aiSuccess: 91, satisfaction: 89, quality: 90 },
  { date: 'Week 7', aiSuccess: 92, satisfaction: 90, quality: 91 },
  { date: 'Week 8', aiSuccess: 93, satisfaction: 91, quality: 92 },
  { date: 'Week 9', aiSuccess: 94, satisfaction: 91.5, quality: 93 },
  { date: 'Week 10', aiSuccess: 94.2, satisfaction: 91.8, quality: 93.5 },
];

export const userDistributionData = [
  { name: 'Job Seekers', value: 28940, fill: '#3b82f6' },
  { name: 'Employers', value: 1240, fill: '#a855f7' },
  { name: 'Admins', value: 45, fill: '#f59e0b' },
];

export const topIndustriesData = [
  { industry: 'Technology', applications: 12500, jobs: 2400 },
  { industry: 'Finance', applications: 9200, jobs: 1800 },
  { industry: 'Healthcare', applications: 7800, jobs: 1400 },
  { industry: 'Retail', applications: 5600, jobs: 1000 },
  { industry: 'Manufacturing', applications: 4200, jobs: 800 },
];

export const applicationFunnelData = [
  { stage: 'Applications', value: 42850 },
  { stage: 'Shortlisted', value: 18420 },
  { stage: 'Interviews', value: 8230 },
  { stage: 'Offered', value: 4115 },
  { stage: 'Accepted', value: 2870 },
];

export const recentActivityData: ActivityItem[] = [
  {
    id: 'act-001',
    type: 'registration',
    description: 'New job seeker registered',
    user: 'Priya Sharma',
    timestamp: '2 minutes ago',
    status: 'completed',
  },
  {
    id: 'act-002',
    type: 'application',
    description: 'Applied to Senior Developer role',
    user: 'Amit Kumar',
    timestamp: '5 minutes ago',
    status: 'completed',
  },
  {
    id: 'act-003',
    type: 'verification',
    description: 'Company verification pending',
    user: 'TechCorp India',
    timestamp: '12 minutes ago',
    status: 'pending',
  },
  {
    id: 'act-004',
    type: 'posting',
    description: 'New job posted: ML Engineer',
    user: 'DataFlow Solutions',
    timestamp: '18 minutes ago',
    status: 'completed',
  },
  {
    id: 'act-005',
    type: 'registration',
    description: 'New employer registered',
    user: 'CloudTech Ventures',
    timestamp: '25 minutes ago',
    status: 'completed',
  },
  {
    id: 'act-006',
    type: 'verification',
    description: 'User verification completed',
    user: 'Rajesh Patel',
    timestamp: '35 minutes ago',
    status: 'completed',
  },
];

export const platformInsightsData = [
  {
    id: 'growth',
    title: 'Overall Platform Growth',
    value: '+156.8%',
    subtitle: 'Compared to last year',
    icon: 'TrendingUp',
    gradient: 'from-blue-500 to-cyan-500',
  },
  {
    id: 'jobs',
    title: 'Increase in Jobs Posted',
    value: '+602 jobs',
    subtitle: 'In the last 30 days',
    icon: 'Briefcase',
    gradient: 'from-purple-500 to-pink-500',
  },
  {
    id: 'applications',
    title: 'Increase in Applications',
    value: '+8,240',
    subtitle: 'Growing engagement',
    icon: 'FileText',
    gradient: 'from-orange-500 to-red-500',
  },
  {
    id: 'bounce',
    title: 'Reduced Bounce Rate',
    value: '-24.5%',
    subtitle: 'Better user experience',
    icon: 'BarChart3',
    gradient: 'from-green-500 to-emerald-500',
  },
  {
    id: 'retention',
    title: 'Increased Retention',
    value: '+45.2%',
    subtitle: 'User loyalty improved',
    icon: 'Users',
    gradient: 'from-yellow-500 to-orange-500',
  },
  {
    id: 'satisfaction',
    title: 'User Satisfaction Score',
    value: '91.8/100',
    subtitle: 'Excellent platform rating',
    icon: 'Award',
    gradient: 'from-rose-500 to-pink-500',
  },
];
