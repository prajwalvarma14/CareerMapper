import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bookmark, ArrowRight, MapPin, Clock, DollarSign, X } from 'lucide-react';

const jobs = [
  {
    id: 1,
    title: 'Machine Learning Engineer',
    company: 'Google',
    location: 'Bengaluru, India',
    type: 'Full-time',
    salary: '18 - 25 LPA',
    color: '#4285f4',
    logo: '🇬',
    bgColor: '#e8f0fe',
    skills: ['Python', 'TensorFlow', 'ML Ops'],
    desc: 'Build and deploy ML models at scale for Google Search and Ads.',
  },
  {
    id: 2,
    title: 'Data Scientist',
    company: 'Microsoft',
    location: 'Hyderabad, India',
    type: 'Full-time',
    salary: '14 - 20 LPA',
    color: '#00a4ef',
    logo: '⊞',
    bgColor: '#e3f2fd',
    skills: ['Python', 'Azure ML', 'Statistics'],
    desc: 'Analyze large datasets to drive product decisions at Microsoft Azure.',
  },
  {
    id: 3,
    title: 'SDE - II',
    company: 'Amazon',
    location: 'Bengaluru, India',
    type: 'Full-time',
    salary: '16 - 22 LPA',
    color: '#ff9900',
    logo: '📦',
    bgColor: '#fff8e1',
    skills: ['Java', 'AWS', 'Distributed Systems'],
    desc: 'Design scalable backend services for Amazon Prime and AWS.',
  },
  {
    id: 4,
    title: 'Data Analyst',
    company: 'Swiggy',
    location: 'Bengaluru, India',
    type: 'Full-time',
    salary: '8 - 12 LPA',
    color: '#fc8019',
    logo: '🍜',
    bgColor: '#fff3e0',
    skills: ['SQL', 'Tableau', 'Python'],
    desc: 'Analyze food delivery patterns and optimize supply chain logistics.',
  },
];

interface TopJobMatchesProps {
  onViewAll: () => void;
}

export default function TopJobMatches({ onViewAll }: TopJobMatchesProps) {
  const [saved, setSaved] = useState<number[]>([]);
  const [selectedJob, setSelectedJob] = useState<typeof jobs[0] | null>(null);

  const toggleSave = (id: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setSaved((prev) => prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]);
  };

  return (
    <div
      className="rounded-3xl p-6 card-3d"
      style={{
        background: 'rgba(255,255,255,0.92)',
        border: '1px solid rgba(124,58,237,0.08)',
        height: '100%',
      }}
    >
      <div className="flex justify-between items-center mb-4">
        <h2 className="font-bold text-gray-900 text-lg">Top Job Matches</h2>
        <motion.button
          whileHover={{ x: 4 }}
          onClick={onViewAll}
          className="flex items-center gap-1 text-sm text-purple-600 font-medium hover:text-purple-800 transition-colors"
        >
          View all <ArrowRight size={14} />
        </motion.button>
      </div>

      <div className="space-y-3">
        {jobs.map((job, i) => (
          <motion.div
            key={job.id}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
            onClick={() => setSelectedJob(job)}
            className="job-card cursor-pointer"
          >
            <div className="job-card2 flex items-center gap-3 p-3">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
              style={{ background: job.bgColor }}
            >
              {job.logo}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-gray-800 text-sm truncate">{job.title}</p>
              <p className="text-xs text-gray-500">{job.company} · {job.location}</p>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">{job.type}</span>
                <span className="text-xs text-gray-400">{job.salary}</span>
              </div>
            </div>
            <div className="flex flex-col items-end gap-1 flex-shrink-0">
              <button
                onClick={(e) => toggleSave(job.id, e)}
                className="mt-0.5 transition-colors"
              >
                <Bookmark
                  size={14}
                  className={saved.includes(job.id) ? 'text-purple-600 fill-purple-600' : 'text-gray-300 hover:text-purple-400'}
                />
              </button>
            </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Job Detail Modal */}
      <AnimatePresence>
        {selectedJob && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)' }}
            onClick={() => setSelectedJob(null)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-3xl p-6"
              style={{ background: 'white', boxShadow: '0 40px 80px rgba(0,0,0,0.2)' }}
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl" style={{ background: selectedJob.bgColor }}>
                    {selectedJob.logo}
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 text-lg">{selectedJob.title}</h3>
                    <p className="text-gray-500 text-sm">{selectedJob.company}</p>
                  </div>
                </div>
                <button onClick={() => setSelectedJob(null)}>
                  <X size={20} className="text-gray-400 hover:text-gray-600" />
                </button>
              </div>

              <div className="flex gap-3 mb-4">
                <span className="flex items-center gap-1 text-xs text-gray-500 bg-gray-100 px-3 py-1.5 rounded-full">
                  <MapPin size={11} /> {selectedJob.location}
                </span>
                <span className="flex items-center gap-1 text-xs text-gray-500 bg-gray-100 px-3 py-1.5 rounded-full">
                  <Clock size={11} /> {selectedJob.type}
                </span>
                <span className="flex items-center gap-1 text-xs text-gray-500 bg-gray-100 px-3 py-1.5 rounded-full">
                  <DollarSign size={11} /> {selectedJob.salary}
                </span>
              </div>

              <p className="text-gray-600 text-sm mb-4">{selectedJob.desc}</p>

              <div className="mb-4">
                <p className="text-xs font-semibold text-gray-500 mb-2">REQUIRED SKILLS</p>
                <div className="flex gap-2 flex-wrap">
                  {selectedJob.skills.map((skill) => (
                    <span key={skill} className="px-3 py-1 rounded-full text-xs font-medium text-purple-700" style={{ background: 'rgba(124,58,237,0.1)' }}>
                      {skill}
                    </span>
                  ))}
                </div>
              </div>



              <div className="flex gap-3">
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className="flex-1 py-3 rounded-xl text-white font-semibold text-sm"
                  style={{ background: 'linear-gradient(135deg, #7c3aed, #6366f1)' }}
                >
                  Apply Now
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => toggleSave(selectedJob.id, { stopPropagation: () => {} } as React.MouseEvent)}
                  className="px-4 py-3 rounded-xl font-semibold text-sm border-2 transition-colors"
                  style={{
                    borderColor: saved.includes(selectedJob.id) ? '#7c3aed' : '#e5e7eb',
                    color: saved.includes(selectedJob.id) ? '#7c3aed' : '#374151',
                    background: saved.includes(selectedJob.id) ? 'rgba(124,58,237,0.06)' : 'transparent'
                  }}
                >
                  {saved.includes(selectedJob.id) ? '✓ Saved' : 'Save'}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
