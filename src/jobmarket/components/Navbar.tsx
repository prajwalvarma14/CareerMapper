import { useState } from 'react';
import { Bell, ChevronDown, Search, X, Home, Briefcase, Building2, Map, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const navItems = [
  { icon: Home, label: 'Home', id: 'home' },
  { icon: Briefcase, label: 'Jobs', id: 'jobs' },
  { icon: Building2, label: 'Companies', id: 'companies' },
  { icon: Map, label: 'Roadmap', id: 'roadmap' },
];

interface NavbarProps {
  activeNav: string;
  setActiveNav: (nav: string) => void;
  userName: string;
  userRole: string | null;
  onSignOut: () => void;
}

export default function Navbar({ activeNav, setActiveNav, userName, userRole, onSignOut }: NavbarProps) {
  const [notifications, setNotifications] = useState(3);
  const [showNotif, setShowNotif] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);

  const notifItems = [
    { id: 1, text: 'Google viewed your profile', time: '2m ago', icon: '🔍', color: '#4285f4' },
    { id: 2, text: 'New job match: ML Engineer 95%', time: '15m ago', icon: '✨', color: '#7c3aed' },
    { id: 3, text: 'Your skill Python hit 95%', time: '1h ago', icon: '🐍', color: '#22c55e' },
  ];

  return (
    <motion.nav
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="fixed top-0 left-0 right-0 z-50 h-16 flex items-center px-5 justify-between"
      style={{
        background: 'linear-gradient(135deg, #0f0a2e 0%, #1a1145 40%, #1e1350 70%, #150d3a 100%)',
        borderBottom: '1px solid rgba(124,58,237,0.2)',
        boxShadow: '0 4px 30px rgba(0,0,0,0.3)',
      }}
    >
      {/* Logo and Back Button */}
      <div className="flex items-center gap-4 shrink-0">
        <a 
          href="/index.html" 
          className="flex items-center gap-1 text-sm text-purple-300 hover:text-white transition-colors py-1 px-3 rounded-lg hover:bg-white/10"
        >
          ← Back
        </a>
        <div className="flex items-center gap-2.5">
          <motion.div
            whileHover={{ scale: 1.08, rotate: 5 }}
            className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-black text-lg"
            style={{ background: 'linear-gradient(135deg, #7c3aed, #a855f7)' }}
          >
            N
          </motion.div>
          <div className="flex flex-col">
            <span className="font-bold text-base tracking-tight text-white leading-none">NEXORA</span>
            <span className="text-[10px] text-purple-300/70 font-medium tracking-wider">AI Career Match Engine</span>
          </div>
        </div>
      </div>

      {/* Nav Items — moved to dock */}
      <div className="flex-1" />

      {/* Right Section Removed */}
    </motion.nav>
  );
}
