import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Briefcase, MapPin, Clock, Zap, Loader2, ExternalLink, Search, X, Check, Filter } from 'lucide-react';
import { supabase } from '@/jobmarket/lib/supabase';

interface JobMarket {
  id: string | number;
  title: string;
  company: string;
  location: string;
  type: string;
  salary: string;
  logo: string;
  bg: string;
  color: string;
  tags: string[];
  rating: number;
  remote: boolean;
  source_name?: string;
  job_link?: string;
}

// Color palette for skill tags per job
const jobColors = ['#7c3aed', '#6366f1', '#0ea5e9', '#10b981', '#f59e0b', '#ec4899', '#ef4444', '#8b5cf6'];

export default function SkillsPage() {
  const [jobs, setJobs] = useState<JobMarket[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  // Fetch live jobs on mount
  useEffect(() => {
    fetchJobs();

    // Realtime subscription for live updates
    const subscription = supabase
      .channel('skills_jobs_channel')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'job_markets' }, () => {
        fetchJobs();
      })
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const fetchJobs = async () => {
    try {
      setIsLoading(true);
      const { data, error } = await supabase
        .from('job_markets')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Fetch jobs error:', error);
        setJobs([]);
      } else if (data && data.length > 0) {
        const mapped: JobMarket[] = data.map((d: any) => ({
          ...d,
          bg: d.bg_color || '#f3f4f6',
          color: d.text_color || '#374151',
          tags: d.tags || [],
          source_name: d.source_name || null,
          job_link: d.job_link || null,
        }));
        setJobs(mapped);
      } else {
        setJobs([]);
      }
    } catch (err) {
      console.error(err);
      setJobs([]);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleSkillSelection = (skill: string) => {
    setSelectedSkills(prev =>
      prev.includes(skill) ? prev.filter(s => s !== skill) : [...prev, skill]
    );
  };

  const clearFilters = () => {
    setSelectedSkills([]);
    setSearchQuery('');
  };

  // Only show jobs that have tags/skills
  const jobsWithSkills = jobs.filter(j => j.tags && j.tags.length > 0);

  // Collect all unique skills across all jobs with counts
  const skillCounts: Record<string, number> = {};
  jobsWithSkills.forEach(job => {
    job.tags.forEach(tag => {
      skillCounts[tag] = (skillCounts[tag] || 0) + 1;
    });
  });
  const topSkills = Object.entries(skillCounts)
    .sort((a, b) => b[1] - a[1]);

  // Filter skills pill list based on search query if any
  const filteredSkills = topSkills.filter(([skill]) =>
    skill.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Filter jobs based on selected skills & search query
  const filteredJobs = jobsWithSkills.filter(job => {
    const matchesSearch = searchQuery === '' ||
      job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesSelectedSkills = selectedSkills.length === 0 ||
      selectedSkills.every(selectedSkill =>
        job.tags.some(tag => tag.toLowerCase() === selectedSkill.toLowerCase())
      );

    return matchesSearch && matchesSelectedSkills;
  });

  return (
    <div>
      <div className="mb-6 flex justify-between items-start flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-black text-[var(--color-foreground)] mb-1 uppercase tracking-wide">
            Skills <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-blue-500">Dashboard</span>
          </h1>
          <p className="text-[var(--color-muted)] uppercase text-sm tracking-wider">
            Click on skills to filter live jobs matching your criteria
          </p>
        </div>
        {!isLoading && jobsWithSkills.length > 0 && (
          <div className="flex items-center gap-2 px-4 py-2 rounded-2xl" style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.25)' }}>
            <Briefcase size={14} className="text-[var(--color-primary-light)]" />
            <span className="text-xs font-bold text-[var(--color-primary-light)] uppercase tracking-wider">
              {jobsWithSkills.length} Live Jobs Analyzed
            </span>
          </div>
        )}
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}>
            <Loader2 size={36} className="text-purple-500" />
          </motion.div>
          <p className="text-xs text-[var(--color-muted)] uppercase tracking-widest font-bold">Analyzing live job listings...</p>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && jobsWithSkills.length === 0 && (
        <div className="text-center py-20">
          <div className="text-5xl mb-4 opacity-40">📭</div>
          <p className="text-sm text-[var(--color-muted)] uppercase tracking-wider">No jobs with skills data found. Jobs will appear here once listed.</p>
        </div>
      )}

      {/* Content */}
      {!isLoading && jobsWithSkills.length > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>

          {/* Search + Active Filters Bar */}
          <div className="mb-5 space-y-3">
            <div className="relative">
              <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search skills, job titles, or companies..."
                className="w-full pl-10 pr-10 py-3 rounded-2xl text-sm outline-none transition-all"
                style={{
                  background: 'var(--color-panel)',
                  border: '1.5px solid var(--color-panel-border)',
                  color: 'var(--color-foreground)',
                }}
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            {/* Selected Skills Chips Bar */}
            {(selectedSkills.length > 0 || searchQuery !== '') && (
              <motion.div
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-2 flex-wrap p-3 rounded-2xl"
                style={{ background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)' }}
              >
                <span className="text-xs font-bold text-[var(--color-primary-light)] uppercase tracking-wider flex items-center gap-1.5 mr-1">
                  <Filter size={12} /> Active Filter ({filteredJobs.length} {filteredJobs.length === 1 ? 'Job' : 'Jobs'} Found):
                </span>

                {selectedSkills.map(skill => (
                  <button
                    key={skill}
                    onClick={() => toggleSkillSelection(skill)}
                    className="flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold uppercase tracking-wider text-white transition-all hover:scale-105"
                    style={{ background: 'linear-gradient(135deg, #7c3aed, #6366f1)', boxShadow: '0 2px 8px rgba(124,58,237,0.3)' }}
                  >
                    <span>✓ {skill}</span>
                    <X size={12} className="opacity-70 hover:opacity-100" />
                  </button>
                ))}

                <button
                  onClick={clearFilters}
                  className="ml-auto text-xs font-bold uppercase tracking-wider text-red-400 hover:underline px-2 py-1"
                >
                  Clear All
                </button>
              </motion.div>
            )}
          </div>

          {/* Top In-Demand Skills Summary (Interactive Filter Buttons) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="p-5 rounded-3xl mb-5"
            style={{ background: 'var(--color-panel)', border: '1px solid var(--color-panel-border)', backdropFilter: 'blur(12px)' }}
          >
            <div className="flex items-center gap-2 mb-4 flex-wrap">
              <Zap size={18} className="text-amber-400" />
              <h3 className="font-bold text-[var(--color-foreground)] uppercase tracking-wide">
                Most In-Demand Skills <span className="text-xs text-[var(--color-muted)] font-normal">(Click to filter)</span>
              </h3>
              <span className="text-xs text-[var(--color-primary-light)] bg-[rgba(99,102,241,0.15)] px-2.5 py-0.5 rounded-full font-bold ml-auto uppercase tracking-wider">
                {selectedSkills.length > 0 ? `${selectedSkills.length} selected` : `from ${jobsWithSkills.length} live jobs`}
              </span>
            </div>

            <div className="flex gap-2.5 flex-wrap max-h-72 overflow-y-auto pr-1">
              {filteredSkills.map(([skill, count]) => {
                const isSelected = selectedSkills.includes(skill);
                return (
                  <motion.button
                    key={skill}
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => toggleSkillSelection(skill)}
                    className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all cursor-pointer"
                    style={{
                      background: isSelected ? 'linear-gradient(135deg, #7c3aed, #6366f1)' : 'rgba(99,102,241,0.08)',
                      color: isSelected ? '#ffffff' : 'var(--color-primary-light)',
                      border: `1.5px solid ${isSelected ? '#7c3aed' : 'rgba(99,102,241,0.2)'}`,
                      boxShadow: isSelected ? '0 4px 14px rgba(124,58,237,0.35)' : 'none',
                    }}
                  >
                    {isSelected && <Check size={13} className="text-emerald-400" />}
                    <span>{skill}</span>
                    <span
                      className="text-[10px] font-black px-1.5 py-0.5 rounded-md transition-colors"
                      style={{
                        background: isSelected ? 'rgba(255,255,255,0.2)' : 'rgba(245,158,11,0.15)',
                        color: isSelected ? '#ffffff' : '#f59e0b',
                      }}
                    >
                      {count}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>

          {/* Job-wise Skills Breakdown */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="p-5 rounded-3xl"
            style={{ background: 'var(--color-panel)', border: '1px solid var(--color-panel-border)', backdropFilter: 'blur(12px)' }}
          >
            <div className="flex items-center gap-2 mb-5 justify-between">
              <div className="flex items-center gap-2">
                <Briefcase size={18} className="text-[var(--color-primary-light)]" />
                <h3 className="font-bold text-[var(--color-foreground)] uppercase tracking-wide">
                  Jobs Matching Skills ({filteredJobs.length})
                </h3>
              </div>
              <span className="text-xs text-emerald-400 bg-[rgba(16,185,129,0.12)] px-2.5 py-1 rounded-full font-bold uppercase tracking-wider">
                Live Data
              </span>
            </div>

            {filteredJobs.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-4xl mb-3">🔍</div>
                <p className="text-xs text-[var(--color-muted)] uppercase tracking-wider font-bold mb-2">
                  No jobs found matching all selected skills
                </p>
                <button
                  onClick={clearFilters}
                  className="text-xs font-bold text-purple-400 hover:underline uppercase tracking-wider"
                >
                  Clear skill filters
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <AnimatePresence>
                  {filteredJobs.map((job, idx) => {
                    const accentColor = jobColors[idx % jobColors.length];
                    return (
                      <motion.div
                        key={job.id}
                        layout
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ delay: idx * 0.04 }}
                        className="p-4 rounded-2xl transition-all hover:scale-[1.005] group"
                        style={{
                          background: 'rgba(255,255,255,0.02)',
                          border: `1px solid ${accentColor}25`,
                        }}
                      >
                        {/* Job Header */}
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <div
                              className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0"
                              style={{ background: job.bg }}
                            >
                              {job.logo}
                            </div>
                            <div>
                              <h4 className="text-sm font-bold text-[var(--color-foreground)] uppercase tracking-wide">{job.title}</h4>
                              <p className="text-[10px] text-[var(--color-muted)] uppercase tracking-widest mt-0.5">{job.company}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            {job.location && (
                              <span className="text-[10px] text-[var(--color-muted)] uppercase tracking-wider flex items-center gap-0.5">
                                <MapPin size={9} /> {job.location}
                              </span>
                            )}
                            {job.type && (
                              <span className="text-[10px] text-[var(--color-muted)] uppercase tracking-wider px-2 py-0.5 rounded-full flex items-center gap-0.5" style={{ background: 'rgba(255,255,255,0.05)' }}>
                                <Clock size={9} /> {job.type}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Skills Tags */}
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[10px] text-[var(--color-muted)] uppercase tracking-widest font-bold mr-1">Required:</span>
                          {job.tags.map((tag) => {
                            const isSelected = selectedSkills.some(s => s.toLowerCase() === tag.toLowerCase());
                            return (
                              <motion.button
                                key={tag}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => toggleSkillSelection(tag)}
                                className="px-3 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer transition-all flex items-center gap-1"
                                style={{
                                  background: isSelected ? 'linear-gradient(135deg, #7c3aed, #6366f1)' : `${accentColor}12`,
                                  color: isSelected ? '#ffffff' : accentColor,
                                  border: `1px solid ${isSelected ? '#7c3aed' : `${accentColor}30`}`,
                                  boxShadow: isSelected ? '0 2px 8px rgba(124,58,237,0.3)' : 'none',
                                }}
                              >
                                {isSelected && <Check size={11} />}
                                {tag}
                              </motion.button>
                            );
                          })}

                          {/* Apply link */}
                          {job.job_link && (
                            <a
                              href={job.job_link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="ml-auto flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[var(--color-primary-light)] opacity-80 group-hover:opacity-100 transition-opacity hover:underline"
                            >
                              Apply <ExternalLink size={9} />
                            </a>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}
