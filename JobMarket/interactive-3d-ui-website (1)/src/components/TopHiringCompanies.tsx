import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

const companies = [
  { name: 'Google', color: '#4285f4', logo: '🇬', bg: '#e8f0fe', jobs: 234 },
  { name: 'Microsoft', color: '#00a4ef', logo: '⊞', bg: '#e3f2fd', jobs: 178 },
  { name: 'Amazon', color: '#ff9900', logo: '📦', bg: '#fff8e1', jobs: 312 },
  { name: 'Flipkart', color: '#f59e0b', logo: '🛒', bg: '#fffde7', jobs: 89 },
  { name: 'TCS', color: '#1a237e', logo: 'T', bg: '#e8eaf6', jobs: 567 },
  { name: 'Infosys', color: '#1a73e8', logo: 'I', bg: '#e8f0fe', jobs: 423 },
];

interface TopHiringCompaniesProps {
  onViewAll: () => void;
}

export default function TopHiringCompanies({ onViewAll }: TopHiringCompaniesProps) {
  return (
    <div
      className="rounded-3xl p-5 card-3d"
      style={{
        background: 'rgba(255,255,255,0.92)',
        border: '1px solid rgba(124,58,237,0.08)',
      }}
    >
      <div className="flex justify-between items-center mb-4">
        <h2 className="font-bold text-gray-900 text-base">Top Hiring Companies</h2>
        <motion.button
          whileHover={{ x: 3 }}
          onClick={onViewAll}
          className="flex items-center gap-1 text-sm text-purple-600 font-medium hover:text-purple-800 transition-colors"
        >
          View all <ArrowRight size={14} />
        </motion.button>
      </div>

      <div className="flex gap-4 flex-wrap">
        {companies.map((company, i) => (
          <motion.div
            key={company.name}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.08 }}
            whileHover={{ scale: 1.12, y: -4 }}
            whileTap={{ scale: 0.95 }}
            className="flex flex-col items-center gap-1.5 cursor-pointer group"
          >
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center text-xl font-bold transition-all group-hover:shadow-lg"
              style={{
                background: company.bg,
                color: company.color,
                boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
              }}
            >
              {company.logo}
            </div>
            <span className="text-xs font-medium text-gray-600 group-hover:text-purple-600 transition-colors">{company.name}</span>
            <span className="text-xs text-gray-400">{company.jobs} jobs</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
