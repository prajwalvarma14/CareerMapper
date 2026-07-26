import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Filter, MapPin, Clock, DollarSign, Bookmark, Star, X, ChevronDown } from 'lucide-react';
import { supabase } from '@/jobmarket/lib/supabase';
import BarLoader from '@/jobmarket/components/BarLoader';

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

const MOCK_JOBS: JobMarket[] = [
  { id: 1, title: 'Machine Learning Engineer', company: 'Google', location: 'Bengaluru, India', type: 'Full-time', salary: '18 - 25 LPA', match: 95, logo: '🇬', bg: '#e8f0fe', color: '#4285f4', tags: ['Python', 'TensorFlow', 'ML Ops'], rating: 4.9, remote: true },
  { id: 2, title: 'Data Scientist', company: 'Microsoft', location: 'Hyderabad, India', type: 'Full-time', salary: '14 - 20 LPA', match: 92, logo: '⊞', bg: '#e3f2fd', color: '#00a4ef', tags: ['Python', 'Azure ML', 'Statistics'], rating: 4.7, remote: false },
  { id: 3, title: 'SDE - II', company: 'Amazon', location: 'Bengaluru, India', type: 'Full-time', salary: '16 - 22 LPA', match: 90, logo: '📦', bg: '#fff8e1', color: '#ff9900', tags: ['Java', 'AWS', 'System Design'], rating: 4.5, remote: false },
  { id: 4, title: 'Data Analyst', company: 'Swiggy', location: 'Bengaluru, India', type: 'Full-time', salary: '8 - 12 LPA', match: 88, logo: '🍜', bg: '#fff3e0', color: '#fc8019', tags: ['SQL', 'Tableau', 'Python'], rating: 4.3, remote: true },
  { id: 5, title: 'AI Research Intern', company: 'Meta', location: 'Remote', type: 'Internship', salary: '3 - 5 LPA', match: 85, logo: '🔵', bg: '#e3f2fd', color: '#1877f2', tags: ['PyTorch', 'Research', 'NLP'], rating: 4.8, remote: true },
  { id: 6, title: 'Full Stack Developer', company: 'Flipkart', location: 'Bengaluru, India', type: 'Full-time', salary: '12 - 18 LPA', match: 82, logo: '🛒', bg: '#fffde7', color: '#f59e0b', tags: ['React', 'Node.js', 'MongoDB'], rating: 4.2, remote: false },
  { id: 7, title: 'Backend Engineer', company: 'Razorpay', location: 'Bengaluru, India', type: 'Full-time', salary: '15 - 22 LPA', match: 80, logo: '💳', bg: '#f3e5f5', color: '#7c3aed', tags: ['Go', 'Kafka', 'PostgreSQL'], rating: 4.6, remote: false },
  { id: 8, title: 'Product Analyst', company: 'CRED', location: 'Bengaluru, India', type: 'Full-time', salary: '10 - 15 LPA', match: 78, logo: '⚫', bg: '#fafafa', color: '#374151', tags: ['SQL', 'Analytics', 'Python'], rating: 4.4, remote: true },
];

const types = ['All', 'Full-time', 'Internship', 'Part-time'];

export default function JobsPage() {
  const [allJobs, setAllJobs] = useState<JobMarket[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedType, setSelectedType] = useState('All');
  const [savedJobs, setSavedJobs] = useState<(string | number)[]>([]);
  const [selectedJob, setSelectedJob] = useState<JobMarket | null>(null);
  const [showFilter, setShowFilter] = useState(false);
  const [remoteOnly, setRemoteOnly] = useState(false);

  useEffect(() => {
    fetchJobs();

    // Setup Supabase Realtime Subscription
    const subscription = supabase
      .channel('job_markets_channel')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'job_markets' }, (payload) => {
        if (payload.eventType === 'INSERT') {
          // Map DB keys to component keys if needed
          const newJob = {
            ...payload.new,
            bg: payload.new.bg_color,
            color: payload.new.text_color,
            source_name: payload.new.source_name,
            job_link: payload.new.job_link,
          } as JobMarket;
          setAllJobs((prev) => [newJob, ...prev]);
        } else if (payload.eventType === 'UPDATE') {
          const updatedJob = {
            ...payload.new,
            bg: payload.new.bg_color,
            color: payload.new.text_color,
            source_name: payload.new.source_name,
            job_link: payload.new.job_link,
          } as JobMarket;
          setAllJobs((prev) => prev.map((j) => (j.id === updatedJob.id ? updatedJob : j)));
          setSelectedJob((curr) => (curr?.id === updatedJob.id ? updatedJob : curr));
        } else if (payload.eventType === 'DELETE') {
          setAllJobs((prev) => prev.filter((j) => j.id !== payload.old?.id));
          setSelectedJob((curr) => (curr?.id === payload.old?.id ? null : curr));
        }
      })
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('job_markets')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error("Fetch jobs error:", error);
        setAllJobs([]); // Show 0 instead of 8 mocks so we know it failed
        setIsDemoMode(false);
      } else if (!data || data.length === 0) {
        // Stop forcing the 8 mock jobs here. Show the real empty state (0 jobs)
        setAllJobs([]);
        setIsDemoMode(false); 
      } else {
        // Map database columns to our component properties
        const mappedData: JobMarket[] = data.map((d: any) => ({
          ...d,
          bg: d.bg_color || '#f3f4f6',
          color: d.text_color || '#374151',
          tags: d.tags || [],
          source_name: d.source_name || null,
          job_link: d.job_link || null
        }));
        setAllJobs(mappedData);
        setIsDemoMode(false);
      }
    } catch (err) {
      console.error(err);
      setAllJobs([]); // Show 0 jobs instead of 8 mocks
      setIsDemoMode(false);
    } finally {
      setLoading(false);
    }
  };

  const filtered = allJobs.filter((j) => {
    const matchSearch = j.title.toLowerCase().includes(search.toLowerCase()) ||
      j.company.toLowerCase().includes(search.toLowerCase());
    const matchType = selectedType === 'All' || j.type === selectedType;
    const matchRemote = !remoteOnly || j.remote;
    return matchSearch && matchType && matchRemote;
  });

  const toggleSave = (id: string | number) => {
    setSavedJobs((prev) => prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]);
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-black text-[var(--color-foreground)] mb-1 flex items-center gap-3 font-display tracking-wide uppercase">
            Find Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-blue-500">Dream Job</span>
            {isDemoMode && <span className="text-xs font-bold uppercase tracking-wider bg-amber-100 text-amber-800 px-2.5 py-1 rounded-full border border-amber-200">Demo</span>}
          </h1>
          <p className="text-[var(--color-muted)] uppercase text-sm tracking-wider mt-2">
            {isDemoMode ? "Showing demo data (failed to connect to Supabase backend)." : `Discover ${allJobs.length} live matched opportunities tailored for you`}
          </p>
        </div>
      </div>

      {/* Search + Filter Bar */}
      <div className="flex gap-3 mb-5">
        <div className="flex-1 relative">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search jobs, companies..."
            className="w-full pl-10 pr-4 py-3 rounded-2xl text-sm outline-none transition-all"
            style={{
              background: 'var(--color-panel)',
              border: '1.5px solid var(--color-panel-border)',
              color: 'var(--color-foreground)',
            }}
            onFocus={(e) => e.target.style.borderColor = 'var(--color-primary)'}
            onBlur={(e) => e.target.style.borderColor = 'var(--color-panel-border)'}
          />
        </div>
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => setShowFilter(!showFilter)}
          className="flex items-center gap-2 px-4 py-3 rounded-2xl text-sm font-medium transition-all"
          style={{
            background: showFilter ? 'rgba(99,102,241,0.15)' : 'var(--color-panel)',
            border: '1.5px solid var(--color-panel-border)',
            color: showFilter ? 'var(--color-primary-light)' : 'var(--color-foreground)',
          }}
        >
          <Filter size={15} /> Filters
          <ChevronDown size={13} className={`transition-transform ${showFilter ? 'rotate-180' : ''}`} />
        </motion.button>
      </div>

      {/* Filter Panel */}
      <AnimatePresence>
        {showFilter && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-4 overflow-hidden"
          >
            <div
              className="p-4 rounded-2xl flex gap-8 items-center flex-wrap"
              style={{ background: 'var(--color-panel)', border: '1px solid var(--color-panel-border)' }}
            >
              <div>
                <p className="text-xs font-semibold text-[var(--color-muted)] mb-2">JOB TYPE</p>
                <div className="flex gap-2">
                  {types.map((t) => (
                    <button
                      key={t}
                      onClick={() => setSelectedType(t)}
                      className="px-3 py-1.5 rounded-xl text-xs font-medium transition-all"
                      style={{
                        background: selectedType === t ? 'rgba(99,102,241,0.15)' : 'rgba(255,255,255,0.05)',
                        color: selectedType === t ? 'var(--color-primary-light)' : 'var(--color-muted)',
                        border: `1px solid ${selectedType === t ? 'rgba(99,102,241,0.3)' : 'transparent'}`,
                      }}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold text-[var(--color-muted)] mb-2">WORK MODE</p>
                <button
                  onClick={() => setRemoteOnly(!remoteOnly)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium transition-all"
                  style={{
                    background: remoteOnly ? 'rgba(99,102,241,0.15)' : 'rgba(255,255,255,0.05)',
                    color: remoteOnly ? 'var(--color-primary-light)' : 'var(--color-muted)',
                    border: `1px solid ${remoteOnly ? 'rgba(99,102,241,0.3)' : 'transparent'}`,
                  }}
                >
                  🌐 Remote Only
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Job Cards Grid */}
      {loading ? (
        <div className="flex flex-col justify-center items-center h-64 gap-6">
          <BarLoader />
          <p className="text-slate-400 font-medium text-sm animate-pulse">Connecting to live feed...</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4">
          <AnimatePresence>
            {filtered.map((job, i) => (
              <motion.div
                key={job.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ delay: i * 0.06 }}
                onClick={() => setSelectedJob(job)}
                className="job-card cursor-pointer"
              >
                <div className="job-card2 p-5 flex flex-col justify-between">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl" style={{ background: job.bg }}>
                      {job.logo}
                    </div>
                    <div>
                      <h3 className="font-bold text-[var(--color-foreground)] uppercase tracking-wide text-lg">{job.title}</h3>
                      <p className="text-xs text-[var(--color-muted)] uppercase tracking-widest mt-1">{job.company}</p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-xs text-[var(--color-muted)] mb-3 flex-wrap uppercase tracking-wider">
                  <span className="flex items-center gap-1"><MapPin size={11} />{job.location}</span>
                  <span className="flex items-center gap-1"><Clock size={11} />{job.type}</span>
                  <span className="flex items-center gap-1"><DollarSign size={11} />{job.salary}</span>
                  {job.remote && <span className="text-[var(--color-primary-light)] font-bold">🌐 Remote</span>}
                </div>

                <div className="flex items-center gap-2 flex-wrap mb-4 mt-2">
                  {job.tags.map((tag) => (
                    <span key={tag} className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-[var(--color-primary-light)]" style={{ background: 'rgba(99,102,241,0.15)' }}>
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <Star size={12} className="text-amber-400 fill-amber-400" />
                    <span className="text-xs font-medium text-[var(--color-foreground)]">{job.rating}</span>
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); toggleSave(job.id); }}
                    className="transition-colors"
                  >
                    <Bookmark
                      size={15}
                      className={savedJobs.includes(job.id) ? 'text-purple-600 fill-purple-600' : 'text-gray-300 hover:text-purple-400'}
                    />
                  </button>
                </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {!loading && filtered.length === 0 && (
        <div className="text-center py-16">
          <div className="text-5xl mb-3">🔍</div>
          <p className="text-gray-500 font-medium">No jobs found matching your criteria</p>
          <button onClick={() => { setSearch(''); setSelectedType('All'); setRemoteOnly(false); }} className="mt-3 text-purple-600 text-sm hover:underline">Clear filters</button>
        </div>
      )}

      {/* Job Detail Modal */}
      <AnimatePresence>
        {selectedJob && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(6px)' }}
            onClick={() => setSelectedJob(null)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 30 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-3xl p-7"
              style={{ background: 'var(--color-background)', border: '1px solid var(--color-panel-border)', maxHeight: '90vh', overflowY: 'auto' }}
            >
              <div className="flex justify-between items-start mb-5">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl" style={{ background: selectedJob.bg }}>{selectedJob.logo}</div>
                  <div>
                    <h2 className="font-bold text-[var(--color-foreground)] text-xl uppercase tracking-wide">{selectedJob.title}</h2>
                    <p className="text-[var(--color-muted)] uppercase tracking-widest text-sm mt-1">{selectedJob.company}</p>
                    {selectedJob.source_name && (
                      <p className="text-xs text-[var(--color-primary-light)] font-bold mt-1 uppercase tracking-wider">Source: {selectedJob.source_name}</p>
                    )}
                    <div className="flex items-center gap-1 mt-2">
                      <Star size={13} className="text-amber-400 fill-amber-400" />
                      <span className="text-xs font-bold text-[var(--color-foreground)]">{selectedJob.rating} <span className="text-[var(--color-muted)] font-normal">rating</span></span>
                    </div>
                  </div>
                </div>
                <button onClick={() => setSelectedJob(null)} className="p-2 rounded-full hover:bg-[var(--color-panel)] transition-colors"><X size={20} className="text-[var(--color-muted)] hover:text-[var(--color-foreground)]" /></button>
              </div>

              <div className="flex gap-3 mb-5 flex-wrap">
                <span className="flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[var(--color-muted)] px-3 py-1.5 rounded-full" style={{ background: 'var(--color-panel)' }}><MapPin size={11} />{selectedJob.location}</span>
                <span className="flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[var(--color-muted)] px-3 py-1.5 rounded-full" style={{ background: 'var(--color-panel)' }}><Clock size={11} />{selectedJob.type}</span>
                <span className="flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[var(--color-muted)] px-3 py-1.5 rounded-full" style={{ background: 'var(--color-panel)' }}><DollarSign size={11} />{selectedJob.salary}</span>
                {selectedJob.remote && <span className="flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[var(--color-primary-light)] px-3 py-1.5 rounded-full" style={{ background: 'rgba(99,102,241,0.15)' }}>🌐 Remote</span>}
              </div>

              <div className="mb-6">
                <p className="text-xs font-semibold text-[var(--color-muted)] mb-3 uppercase tracking-widest">Required Skills</p>
                <div className="flex gap-2 flex-wrap">
                  {selectedJob.tags.map((tag) => (
                    <span key={tag} className="px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider text-[var(--color-primary-light)]" style={{ background: 'rgba(99,102,241,0.15)' }}>{tag}</span>
                  ))}
                </div>
              </div>

              <div className="flex gap-3">
                <motion.button
                  whileHover={{ scale: 1.03, boxShadow: '0 8px 24px rgba(124,58,237,0.35)' }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => selectedJob.job_link ? window.open(selectedJob.job_link, '_blank') : null}
                  className="flex-1 py-3.5 rounded-xl text-white font-semibold"
                  style={{ background: 'linear-gradient(135deg, #7c3aed, #6366f1)', opacity: selectedJob.job_link ? 1 : 0.6 }}
                  disabled={!selectedJob.job_link}
                >
                  {selectedJob.job_link ? 'Apply Now →' : 'No Link Available'}
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => toggleSave(selectedJob.id)}
                  className="px-5 py-3.5 rounded-xl font-bold uppercase tracking-wider border-2 transition-all"
                  style={{
                    borderColor: savedJobs.includes(selectedJob.id) ? 'var(--color-primary-light)' : 'var(--color-panel-border)',
                    color: savedJobs.includes(selectedJob.id) ? 'var(--color-primary-light)' : 'var(--color-foreground)',
                    background: savedJobs.includes(selectedJob.id) ? 'rgba(99,102,241,0.15)' : 'transparent'
                  }}
                >
                  {savedJobs.includes(selectedJob.id) ? '✓ Saved' : '🔖 Save'}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
