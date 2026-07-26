import { motion } from 'framer-motion';
import { Home, Briefcase, Target, Zap, Building2, Map, Bookmark, Moon, Sun, Activity } from 'lucide-react';

const sidebarItems = [
  { icon: Home, label: 'Home', id: 'home' },
  { icon: Briefcase, label: 'Jobs', id: 'jobs' },
  { icon: Building2, label: 'Companies', id: 'companies' },
  { icon: Map, label: 'Roadmap', id: 'roadmap' },
  { icon: Activity, label: 'Live', id: 'liveHiring' },
];

interface SidebarProps {
  activeItem: string;
  setActiveItem: (item: string) => void;
  darkMode: boolean;
  setDarkMode: (v: boolean) => void;
}

export default function Sidebar({ activeItem, setActiveItem, darkMode, setDarkMode }: SidebarProps) {
  return (
    <motion.aside
      initial={{ x: -80, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.5, delay: 0.1, ease: 'easeOut' }}
      className="sidebar-3d fixed left-0 top-16 bottom-0 w-20 flex flex-col items-center py-6 gap-2 z-40"
      style={{
        background: 'rgba(255,255,255,0.92)',
        backdropFilter: 'blur(20px)',
        borderRight: '1px solid rgba(124,58,237,0.08)',
      }}
    >
      {sidebarItems.map((item, i) => {
        const Icon = item.icon;
        const isActive = activeItem === item.id;
        return (
          <motion.button
            key={item.id}
            initial={{ x: -30, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.1 + i * 0.05 }}
            onClick={() => setActiveItem(item.id)}
            className="sidebar-btn relative w-14 h-14 flex flex-col items-center justify-center gap-1 rounded-2xl transition-all duration-200 group"
            style={{
              background: isActive
                ? 'linear-gradient(135deg, rgba(124,58,237,0.15), rgba(99,102,241,0.1))'
                : 'transparent',
              boxShadow: isActive
                ? '0 4px 16px rgba(124,58,237,0.2), inset 0 1px 0 rgba(255,255,255,0.6)'
                : 'none',
            }}
          >
            {isActive && (
              <motion.div
                layoutId="sidebar-active"
                className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 rounded-r-full"
                style={{ background: 'linear-gradient(180deg, #7c3aed, #6366f1)' }}
              />
            )}
            <Icon
              size={20}
              className="transition-colors duration-200"
              style={{ color: isActive ? '#7c3aed' : '#9ca3af' }}
            />
            <span
              className="text-xs font-medium transition-colors duration-200"
              style={{ color: isActive ? '#7c3aed' : '#9ca3af', fontSize: '10px' }}
            >
              {item.label}
            </span>

            {/* Tooltip */}
            <div className="absolute left-16 bg-gray-800 text-white text-xs py-1 px-2 rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
              {item.label}
            </div>
          </motion.button>
        );
      })}

      <div className="flex-1" />

      {/* Dark mode toggle */}
      <motion.button
        onClick={() => setDarkMode(!darkMode)}
        className="sidebar-btn w-14 h-14 flex flex-col items-center justify-center gap-1 rounded-2xl transition-all"
      >
        {darkMode ? (
          <Sun size={20} className="text-amber-400" />
        ) : (
          <Moon size={20} className="text-gray-400" />
        )}
        <span className="text-gray-400" style={{ fontSize: '10px' }}>
          {darkMode ? 'Light' : 'Dark'}
        </span>
      </motion.button>
    </motion.aside>
  );
}
