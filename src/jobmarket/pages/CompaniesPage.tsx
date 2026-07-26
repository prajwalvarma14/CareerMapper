import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Star, Users, MapPin, Briefcase, X, ExternalLink } from 'lucide-react';
import { supabase } from '@/jobmarket/lib/supabase';
// Dynamic industries will be computed inside the component body
export default function CompaniesPage() {
  const [search, setSearch] = useState('');
  const [selectedIndustry, setSelectedIndustry] = useState('All');
  const [companies, setCompanies] = useState<any[]>([]);
  const [selectedCompany, setSelectedCompany] = useState<any | null>(null);
  const [followed, setFollowed] = useState<any[]>([]);
  const [viewingJobsFor, setViewingJobsFor] = useState<string | null>(null);
  const [companyJobs, setCompanyJobs] = useState<any[]>([]);
  const [loadingJobs, setLoadingJobs] = useState(false);
  const [roleCounts, setRoleCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);

  const fetchCompaniesAndRoles = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('job_markets')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && data) {
        const grouped: Record<string, any> = {};
        
        data.forEach((row: any) => {
          const companyName = row.company;
          if (!grouped[companyName]) {
            grouped[companyName] = {
              id: row.id,
              name: companyName,
              logo: row.logo || '🏢',
              bg: row.bg_color || '#f3f4f6',
              color: row.text_color || '#374151',
              industry: row.company_industry || row.industry || 'Technology',
              rating: Number(row.rating) || 4.5,
              employees: row.company_employees || '100+',
              location: row.company_location || row.location || 'Remote',
              description: row.company_description || 'No description available.',
              culture: Number(row.company_culture_rating) || 4.2,
              workLife: Number(row.company_wlb_rating) || 4.0,
              perks: row.company_perks || [],
              tags: row.company_tags || row.tags || [],
              jobs: []
            };
          }
          grouped[companyName].jobs.push(row);
        });

        const companiesList = Object.values(grouped);
        setCompanies(companiesList);

        const counts: Record<string, number> = {};
        companiesList.forEach((c: any) => {
          counts[c.name] = c.jobs.length;
        });
        setRoleCounts(counts);
      }
    } catch (err) {
      console.error("Failed to fetch companies:", err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch companies on mount and subscribe to realtime changes
  useEffect(() => {
    fetchCompaniesAndRoles();

    const channel = supabase.channel('public:job_markets')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'job_markets' }, () => {
        fetchCompaniesAndRoles();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // Compute dynamic industries list based on loaded companies data
  const industries = ['All', ...Array.from(new Set(companies.map((c) => c.industry).filter(Boolean)))];

  const filtered = companies.filter((c) => {
    const matchSearch = (c.name || '').toLowerCase().includes(search.toLowerCase()) ||
      (c.tags && c.tags.some((t: string) => (t || '').toLowerCase().includes(search.toLowerCase())));
    const matchIndustry = selectedIndustry === 'All' || c.industry === selectedIndustry;
    return matchSearch && matchIndustry;
  });

  const toggleFollow = (id: any) => {
    setFollowed((prev) => prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]);
  };

  const handleViewJobs = async (companyName: string) => {
    setSelectedCompany(null);
    setViewingJobsFor(companyName);
    setLoadingJobs(true);
    const { data, error } = await supabase
      .from('job_markets')
      .select('*')
      .ilike('company', `%${companyName}%`);
    
    if (!error && data) {
      const mappedJobs = data.map((job: any) => ({
        ...job,
        bg: job.bg_color || '#f3f4f6',
        color: job.text_color || '#374151',
      }));
      setCompanyJobs(mappedJobs);
    } else {
      setCompanyJobs([]);
    }
    setLoadingJobs(false);
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-black text-[var(--color-foreground)] mb-1 uppercase tracking-wide">Top <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-blue-500">Companies</span></h1>
        <p className="text-[var(--color-muted)] uppercase text-sm tracking-wider mt-2">Explore {companies.length} companies hiring for your profile</p>
      </div>

      {/* Search */}
      <div className="flex gap-3 mb-4">
        <div className="flex-1 relative">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search companies or skills..."
            className="w-full pl-10 pr-4 py-3 rounded-2xl text-sm outline-none"
            style={{ background: 'var(--color-panel)', border: '1.5px solid var(--color-panel-border)', color: 'var(--color-foreground)' }}
            onFocus={(e) => e.target.style.borderColor = 'var(--color-primary)'}
            onBlur={(e) => e.target.style.borderColor = 'var(--color-panel-border)'}
          />
        </div>
      </div>

      {/* Industry Filter */}
      <div className="flex gap-2 mb-5 flex-wrap">
        {industries.map((ind) => (
          <button
            key={ind}
            onClick={() => setSelectedIndustry(ind)}
            className="px-4 py-2 rounded-xl text-sm font-bold uppercase tracking-wider transition-all"
            style={{
              background: selectedIndustry === ind ? 'rgba(99,102,241,0.15)' : 'var(--color-panel)',
              color: selectedIndustry === ind ? 'var(--color-primary-light)' : 'var(--color-muted)',
              border: `1px solid ${selectedIndustry === ind ? 'var(--color-primary)' : 'var(--color-panel-border)'}`,
            }}
          >
            {ind}
          </button>
        ))}
      </div>

      {/* Companies Grid */}
      <div className="grid grid-cols-3 gap-4">
        <AnimatePresence>
          {filtered.map((company, i) => (
            <motion.div
              key={company.id}
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ delay: i * 0.07 }}
              whileHover={{ y: -6, boxShadow: '0 20px 40px rgba(124,58,237,0.12)' }}
              className="p-5 rounded-3xl cursor-pointer transition-all"
              style={{ background: 'var(--color-panel)', border: '1px solid var(--color-panel-border)', backdropFilter: 'blur(12px)' }}
              onClick={() => setSelectedCompany(company)}
            >
              <div className="flex items-start justify-between mb-4">
                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center text-2xl font-bold"
                  style={{ background: company.bg, color: company.color }}
                >
                  {company.logo}
                </div>
              </div>

              <h3 className="font-bold text-[var(--color-foreground)] text-lg mb-0.5 uppercase tracking-wide">{company.name}</h3>
              <p className="text-xs text-[var(--color-muted)] mb-3 uppercase tracking-widest">{company.industry}</p>

              <div className="space-y-1 mb-3 text-xs text-[var(--color-muted)] uppercase tracking-wider">
                <div className="flex items-center gap-1.5"><Star size={11} className="text-amber-400" /> {company.rating} Rating</div>
                <div className="flex items-center gap-1.5"><Users size={11} /> {company.employees} employees</div>
                <div className="flex items-center gap-1.5"><MapPin size={11} /> {company.location}</div>
                <div className="flex items-center gap-1.5"><Briefcase size={11} /> <span className="font-semibold text-[var(--color-primary-light)]">{roleCounts[company.name] || 0}</span> openings</div>
              </div>

              <div className="flex gap-1.5 flex-wrap mb-3">
                {(company.tags || []).map((tag: string) => (
                  <span key={tag} className="px-2 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider text-[var(--color-primary-light)]" style={{ background: 'rgba(99,102,241,0.15)' }}>{tag}</span>
                ))}
              </div>

              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={(e) => { e.stopPropagation(); toggleFollow(company.id); }}
                className="w-full py-2 rounded-xl text-sm font-bold uppercase tracking-wider transition-all"
                style={{
                  background: followed.includes(company.id) ? 'rgba(99,102,241,0.15)' : 'linear-gradient(135deg, #7c3aed, #6366f1)',
                  color: followed.includes(company.id) ? 'var(--color-primary-light)' : 'white',
                  border: `1px solid ${followed.includes(company.id) ? 'var(--color-primary)' : 'transparent'}`,
                }}
              >
                {followed.includes(company.id) ? '✓ Following' : '+ Follow'}
              </motion.button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Company Detail Modal */}
      <AnimatePresence>
        {selectedCompany && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(6px)' }}
            onClick={() => setSelectedCompany(null)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 30 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-3xl p-7"
              style={{ background: 'var(--color-panel)', border: '1px solid var(--color-panel-border)', backdropFilter: 'blur(20px)', maxHeight: '90vh', overflowY: 'auto' }}
            >
              <div className="flex justify-between items-start mb-5">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl font-bold" style={{ background: selectedCompany.bg, color: selectedCompany.color }}>
                    {selectedCompany.logo}
                  </div>
                  <div>
                    <h2 className="font-bold text-[var(--color-foreground)] text-xl uppercase tracking-wide">{selectedCompany.name}</h2>
                    <p className="text-[var(--color-muted)] text-sm uppercase tracking-widest">{selectedCompany.industry}</p>
                    <div className="flex items-center gap-1 mt-1">
                      <Star size={13} className="text-amber-400 fill-amber-400" />
                      <span className="text-sm text-[var(--color-muted)] uppercase tracking-wider">{selectedCompany.rating} / 5.0</span>
                    </div>
                  </div>
                </div>
                <button onClick={() => setSelectedCompany(null)}><X size={20} className="text-[var(--color-muted)] hover:text-[var(--color-foreground)]" /></button>
              </div>

              <p className="text-[var(--color-foreground)] text-sm leading-relaxed mb-5 uppercase tracking-wider">{selectedCompany.description}</p>

              <div className="grid grid-cols-2 gap-3 mb-5">
                {[
                  { label: 'Employees', value: selectedCompany.employees, icon: '👥' },
                  { label: 'Open Roles', value: roleCounts[selectedCompany.name] || 0, icon: '💼' },
                  { label: 'Location', value: (selectedCompany.location || '').split(',')[0], icon: '📍' },
                ].map((stat) => (
                  <div key={stat.label} className="p-3 rounded-xl text-center" style={{ background: 'rgba(255,255,255,0.05)' }}>
                    <div className="text-2xl mb-1">{stat.icon}</div>
                    <div className="font-bold text-[var(--color-foreground)] text-sm uppercase tracking-wide">{stat.value}</div>
                    <div className="text-xs text-[var(--color-muted)] uppercase tracking-wider">{stat.label}</div>
                  </div>
                ))}
              </div>

              <div className="mb-5">
                <p className="text-sm font-bold text-[var(--color-foreground)] mb-2 uppercase tracking-wide">Culture & Ratings</p>
                {[{ label: 'Culture', value: selectedCompany.culture }, { label: 'Work-Life Balance', value: selectedCompany.workLife }].map((r) => (
                  <div key={r.label} className="flex items-center gap-3 mb-2">
                    <span className="text-sm text-[var(--color-muted)] w-32 uppercase tracking-wider">{r.label}</span>
                    <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                      <motion.div
                        className="h-full rounded-full"
                        style={{ background: 'linear-gradient(90deg, #7c3aed, #a78bfa)' }}
                        initial={{ width: 0 }}
                        animate={{ width: `${(r.value / 5) * 100}%` }}
                        transition={{ duration: 0.8 }}
                      />
                    </div>
                    <span className="text-sm font-bold text-[var(--color-primary-light)] w-8">{r.value}</span>
                  </div>
                ))}
              </div>

              <div className="mb-5">
                <p className="text-sm font-bold text-[var(--color-foreground)] mb-2 uppercase tracking-wide">Perks & Benefits</p>
                <div className="flex gap-2 flex-wrap">
                  {(selectedCompany.perks || []).map((perk: string) => (
                    <span key={perk} className="px-3 py-1.5 rounded-full text-xs font-bold text-green-400 uppercase tracking-wider" style={{ background: 'rgba(34,197,94,0.1)' }}>✓ {perk}</span>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 mt-4">
                <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                  onClick={() => handleViewJobs(selectedCompany.name)}
                  className="flex-1 py-3.5 rounded-xl text-white font-bold flex items-center justify-center gap-2 uppercase tracking-wider"
                  style={{ background: 'linear-gradient(135deg, #7c3aed, #6366f1)' }}
                >
                  <Briefcase size={15} /> View All Jobs
                </motion.button>
                <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                  onClick={() => toggleFollow(selectedCompany.id)}
                  className="px-5 py-3.5 rounded-xl font-bold transition-all flex items-center gap-2 uppercase tracking-wider"
                  style={{
                    border: `1.5px solid ${followed.includes(selectedCompany.id) ? 'var(--color-primary)' : 'var(--color-panel-border)'}`,
                    color: followed.includes(selectedCompany.id) ? 'var(--color-primary-light)' : 'var(--color-muted)',
                    background: followed.includes(selectedCompany.id) ? 'rgba(99,102,241,0.15)' : 'var(--color-panel)'
                  }}
                >
                  <ExternalLink size={14} />
                  {followed.includes(selectedCompany.id) ? 'Following' : 'Follow'}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Jobs List Modal */}
      <AnimatePresence>
        {viewingJobsFor && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(6px)' }}
            onClick={() => setViewingJobsFor(null)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 30 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl rounded-3xl p-7 flex flex-col"
              style={{ background: 'var(--color-panel)', border: '1px solid var(--color-panel-border)', backdropFilter: 'blur(20px)', maxHeight: '90vh' }}
            >
              <div className="flex justify-between items-center mb-4">
                <h2 className="font-bold text-[var(--color-foreground)] text-xl uppercase tracking-wide">Open Roles at {viewingJobsFor}</h2>
                <button onClick={() => setViewingJobsFor(null)}><X size={20} className="text-[var(--color-muted)] hover:text-[var(--color-foreground)]" /></button>
              </div>

              <div className="overflow-y-auto pr-2" style={{ maxHeight: '60vh' }}>
                {loadingJobs ? (
                  <div className="text-center py-10 text-[var(--color-muted)] animate-pulse uppercase tracking-wider">Searching for open roles...</div>
                ) : companyJobs.length === 0 ? (
                  <div className="text-center py-10 text-[var(--color-muted)] uppercase tracking-wider">No open roles currently found for {viewingJobsFor}.</div>
                ) : (
                  <div className="space-y-3">
                    {companyJobs.map(job => (
                      <div key={job.id} className="p-4 rounded-2xl flex justify-between items-center transition-all hover:bg-[rgba(255,255,255,0.05)]" style={{ border: '1px solid var(--color-panel-border)' }}>
                        <div>
                          <h3 className="font-bold text-[var(--color-foreground)] mb-0.5 uppercase tracking-wide">{job.title}</h3>
                          <p className="text-xs text-[var(--color-muted)] flex items-center gap-2 uppercase tracking-wider">
                            <MapPin size={11} /> {job.location} • <Briefcase size={11} /> {job.type}
                          </p>
                        </div>
                        {job.job_link && (
                          <a href={job.job_link} target="_blank" rel="noreferrer" className="px-4 py-2 bg-purple-600 text-white rounded-xl text-sm font-bold hover:bg-purple-700 transition-colors shadow-sm shadow-purple-900/50 uppercase tracking-wider">
                            Apply
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
