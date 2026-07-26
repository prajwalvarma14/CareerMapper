import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Star, Users, MapPin, Briefcase, X, ExternalLink } from 'lucide-react';
import { supabase } from '@/lib/supabase';
const industries = ['All', 'Technology', 'E-commerce', 'IT Services', 'E-commerce/Cloud'];

export default function CompaniesPage() {
  const [search, setSearch] = useState('');
  const [selectedIndustry, setSelectedIndustry] = useState('All');
  const [companies, setCompanies] = useState<any[]>([]);
  const [selectedCompany, setSelectedCompany] = useState<any | null>(null);
  const [followed, setFollowed] = useState<number[]>([]);
  const [viewingJobsFor, setViewingJobsFor] = useState<string | null>(null);
  const [companyJobs, setCompanyJobs] = useState<any[]>([]);
  const [loadingJobs, setLoadingJobs] = useState(false);
  const [roleCounts, setRoleCounts] = useState<Record<string, number>>({});

  // Fetch companies from Supabase on mount and set up realtime listener
  useEffect(() => {
    const fetchCompanies = async () => {
      const { data, error } = await supabase.from('companies').select('*');
      if (!error) setCompanies(data || []);
    };
    fetchCompanies();

    const channel = supabase.channel('public:companies')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'companies' }, (payload) => {
        if (payload.eventType === 'INSERT') {
          setCompanies((prev) => [...prev, payload.new]);
        } else if (payload.eventType === 'UPDATE') {
          setCompanies((prev) => prev.map((c) => (c.id === payload.new.id ? payload.new : c)));
        } else if (payload.eventType === 'DELETE') {
          setCompanies((prev) => prev.filter((c) => c.id !== payload.old.id));
        }
      })
      .subscribe();

    const fetchRoleCounts = async () => {
      const { data, error } = await supabase.from('company_roles').select('company');
      if (!error && data) {
        const counts: Record<string, number> = {};
        data.forEach((role: any) => {
          counts[role.company] = (counts[role.company] || 0) + 1;
        });
        setRoleCounts(counts);
      }
    };
    fetchRoleCounts();

    const rolesChannel = supabase.channel('public:company_roles')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'company_roles' }, () => {
        fetchRoleCounts();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
      supabase.removeChannel(rolesChannel);
    };
  }, []);

  const filtered = companies.filter((c) => {
    const matchSearch = (c.name || '').toLowerCase().includes(search.toLowerCase()) ||
      (c.tags && c.tags.some((t: string) => (t || '').toLowerCase().includes(search.toLowerCase())));
    const matchIndustry = selectedIndustry === 'All' || c.industry === selectedIndustry;
    return matchSearch && matchIndustry;
  });

  const toggleFollow = (id: number) => {
    setFollowed((prev) => prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]);
  };

  const handleViewJobs = async (companyName: string) => {
    setSelectedCompany(null);
    setViewingJobsFor(companyName);
    setLoadingJobs(true);
    const { data } = await supabase.from('company_roles').select('*').ilike('company', `%${companyName}%`);
    setCompanyJobs(data || []);
    setLoadingJobs(false);
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-black text-gray-900 mb-1">Top <span className="text-gradient">Companies</span></h1>
        <p className="text-gray-500">Explore {companies.length} companies hiring for your profile</p>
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
            style={{ background: 'rgba(255,255,255,0.9)', border: '1.5px solid rgba(124,58,237,0.12)' }}
            onFocus={(e) => e.target.style.borderColor = '#7c3aed'}
            onBlur={(e) => e.target.style.borderColor = 'rgba(124,58,237,0.12)'}
          />
        </div>
      </div>

      {/* Industry Filter */}
      <div className="flex gap-2 mb-5 flex-wrap">
        {industries.map((ind) => (
          <button
            key={ind}
            onClick={() => setSelectedIndustry(ind)}
            className="px-4 py-2 rounded-xl text-sm font-medium transition-all"
            style={{
              background: selectedIndustry === ind ? 'rgba(124,58,237,0.12)' : 'rgba(255,255,255,0.9)',
              color: selectedIndustry === ind ? '#7c3aed' : '#6b7280',
              border: `1px solid ${selectedIndustry === ind ? 'rgba(124,58,237,0.3)' : 'rgba(124,58,237,0.08)'}`,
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
              style={{ background: 'rgba(255,255,255,0.92)', border: '1px solid rgba(124,58,237,0.08)' }}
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

              <h3 className="font-bold text-gray-900 text-lg mb-0.5">{company.name}</h3>
              <p className="text-sm text-gray-500 mb-3">{company.industry}</p>

              <div className="space-y-1 mb-3 text-xs text-gray-500">
                <div className="flex items-center gap-1.5"><Star size={11} className="text-amber-400" /> {company.rating} Rating</div>
                <div className="flex items-center gap-1.5"><Users size={11} /> {company.employees} employees</div>
                <div className="flex items-center gap-1.5"><MapPin size={11} /> {company.location}</div>
                <div className="flex items-center gap-1.5"><Briefcase size={11} /> <span className="font-semibold text-purple-600">{roleCounts[company.name] || 0}</span> openings</div>
              </div>

              <div className="flex gap-1.5 flex-wrap mb-3">
                {(company.tags || []).map((tag: string) => (
                  <span key={tag} className="px-2 py-0.5 rounded-full text-xs font-medium text-purple-700" style={{ background: 'rgba(124,58,237,0.08)' }}>{tag}</span>
                ))}
              </div>

              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={(e) => { e.stopPropagation(); toggleFollow(company.id); }}
                className="w-full py-2 rounded-xl text-sm font-semibold transition-all"
                style={{
                  background: followed.includes(company.id) ? 'rgba(124,58,237,0.12)' : 'linear-gradient(135deg, #7c3aed, #6366f1)',
                  color: followed.includes(company.id) ? '#7c3aed' : 'white',
                  border: `1px solid ${followed.includes(company.id) ? 'rgba(124,58,237,0.3)' : 'transparent'}`,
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
              style={{ background: 'white', maxHeight: '90vh', overflowY: 'auto' }}
            >
              <div className="flex justify-between items-start mb-5">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl font-bold" style={{ background: selectedCompany.bg, color: selectedCompany.color }}>
                    {selectedCompany.logo}
                  </div>
                  <div>
                    <h2 className="font-bold text-gray-900 text-xl">{selectedCompany.name}</h2>
                    <p className="text-gray-500">{selectedCompany.industry}</p>
                    <div className="flex items-center gap-1 mt-1">
                      <Star size={13} className="text-amber-400 fill-amber-400" />
                      <span className="text-sm text-gray-600">{selectedCompany.rating} / 5.0</span>
                    </div>
                  </div>
                </div>
                <button onClick={() => setSelectedCompany(null)}><X size={20} className="text-gray-400 hover:text-gray-600" /></button>
              </div>

              <p className="text-gray-600 text-sm leading-relaxed mb-5">{selectedCompany.description}</p>

              <div className="grid grid-cols-2 gap-3 mb-5">
                {[
                  { label: 'Employees', value: selectedCompany.employees, icon: '👥' },
                  { label: 'Open Roles', value: roleCounts[selectedCompany.name] || 0, icon: '💼' },
                  { label: 'Location', value: (selectedCompany.location || '').split(',')[0], icon: '📍' },
                ].map((stat) => (
                  <div key={stat.label} className="p-3 rounded-xl text-center" style={{ background: 'rgba(248,247,255,0.8)' }}>
                    <div className="text-2xl mb-1">{stat.icon}</div>
                    <div className="font-bold text-gray-900 text-sm">{stat.value}</div>
                    <div className="text-xs text-gray-500">{stat.label}</div>
                  </div>
                ))}
              </div>

              <div className="mb-5">
                <p className="text-sm font-semibold text-gray-700 mb-2">Culture & Ratings</p>
                {[{ label: 'Culture', value: selectedCompany.culture }, { label: 'Work-Life Balance', value: selectedCompany.workLife }].map((r) => (
                  <div key={r.label} className="flex items-center gap-3 mb-2">
                    <span className="text-sm text-gray-600 w-32">{r.label}</span>
                    <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                      <motion.div
                        className="h-full rounded-full"
                        style={{ background: 'linear-gradient(90deg, #7c3aed, #a78bfa)' }}
                        initial={{ width: 0 }}
                        animate={{ width: `${(r.value / 5) * 100}%` }}
                        transition={{ duration: 0.8 }}
                      />
                    </div>
                    <span className="text-sm font-bold text-purple-600 w-8">{r.value}</span>
                  </div>
                ))}
              </div>

              <div className="mb-5">
                <p className="text-sm font-semibold text-gray-700 mb-2">Perks & Benefits</p>
                <div className="flex gap-2 flex-wrap">
                  {(selectedCompany.perks || []).map((perk: string) => (
                    <span key={perk} className="px-3 py-1.5 rounded-full text-xs font-medium text-green-700" style={{ background: 'rgba(34,197,94,0.1)' }}>✓ {perk}</span>
                  ))}
                </div>
              </div>

              <div className="flex gap-3">
                <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                  onClick={() => handleViewJobs(selectedCompany.name)}
                  className="flex-1 py-3.5 rounded-xl text-white font-semibold flex items-center justify-center gap-2"
                  style={{ background: 'linear-gradient(135deg, #7c3aed, #6366f1)' }}
                >
                  <Briefcase size={15} /> View All Jobs
                </motion.button>
                <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                  onClick={() => toggleFollow(selectedCompany.id)}
                  className="px-5 py-3.5 rounded-xl font-semibold border-2 transition-all flex items-center gap-2"
                  style={{
                    borderColor: followed.includes(selectedCompany.id) ? '#7c3aed' : '#e5e7eb',
                    color: followed.includes(selectedCompany.id) ? '#7c3aed' : '#374151',
                    background: followed.includes(selectedCompany.id) ? 'rgba(124,58,237,0.06)' : 'transparent'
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
              style={{ background: 'white', maxHeight: '90vh' }}
            >
              <div className="flex justify-between items-center mb-4">
                <h2 className="font-bold text-gray-900 text-xl">Open Roles at {viewingJobsFor}</h2>
                <button onClick={() => setViewingJobsFor(null)}><X size={20} className="text-gray-400 hover:text-gray-600" /></button>
              </div>

              <div className="overflow-y-auto pr-2" style={{ maxHeight: '60vh' }}>
                {loadingJobs ? (
                  <div className="text-center py-10 text-gray-500 animate-pulse">Searching for open roles...</div>
                ) : companyJobs.length === 0 ? (
                  <div className="text-center py-10 text-gray-500">No open roles currently found for {viewingJobsFor}.</div>
                ) : (
                  <div className="space-y-3">
                    {companyJobs.map(job => (
                      <div key={job.id} className="p-4 rounded-2xl flex justify-between items-center transition-all hover:bg-gray-50" style={{ border: '1px solid #f3f4f6' }}>
                        <div>
                          <h3 className="font-bold text-gray-900 mb-0.5">{job.title}</h3>
                          <p className="text-xs text-gray-500 flex items-center gap-2">
                            <MapPin size={11} /> {job.location} • <Briefcase size={11} /> {job.type}
                          </p>
                        </div>
                        {job.job_link && (
                          <a href={job.job_link} target="_blank" rel="noreferrer" className="px-4 py-2 bg-purple-600 text-white rounded-xl text-sm font-medium hover:bg-purple-700 transition-colors shadow-sm shadow-purple-200">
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
