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
      {/* Logo */}
      <div className="flex items-center gap-2.5 shrink-0">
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

      {/* Nav Items — moved to dock */}
      <div className="flex-1" />

      {/* Right Section */}
      <div className="flex items-center gap-2.5 shrink-0">
        {/* Search */}
        <motion.div
          animate={{ width: searchFocused ? 220 : 160 }}
          className="relative flex items-center"
        >
          <Search size={14} className="absolute left-3 text-purple-300/60 pointer-events-none" />
          <input
            type="text"
            placeholder="Search jobs, skills, companies..."
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            className="w-full pl-9 pr-3 py-1.5 rounded-xl text-xs text-white placeholder-purple-300/50 outline-none transition-all duration-300"
            style={{
              background: 'rgba(255,255,255,0.08)',
              border: searchFocused ? '1px solid rgba(124,58,237,0.5)' : '1px solid rgba(255,255,255,0.1)',
            }}
          />
          <span className="absolute right-2.5 text-[10px] text-purple-300/40 font-mono pointer-events-none">⌘K</span>
        </motion.div>

        {/* Notifications */}
        <div className="relative">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => { setShowNotif(!showNotif); setShowProfile(false); if (notifications > 0) setNotifications(0); }}
            className="w-9 h-9 rounded-xl flex items-center justify-center transition-all relative"
            style={{
              background: 'rgba(255,255,255,0.08)',
              border: '1px solid rgba(255,255,255,0.08)',
              color: 'rgba(203,196,255,0.8)',
            }}
          >
            <Bell size={16} />
            {notifications > 0 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute -top-1 -right-1 w-4.5 h-4.5 bg-red-500 rounded-full text-white text-[10px] flex items-center justify-center font-bold"
                style={{ minWidth: '18px', height: '18px', boxShadow: '0 2px 8px rgba(239,68,68,0.5)' }}
              >
                {notifications}
              </motion.span>
            )}
          </motion.button>

          <AnimatePresence>
            {showNotif && (
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                className="absolute right-0 top-12 w-80 rounded-2xl shadow-2xl p-4 z-50"
                style={{
                  background: 'rgba(15,10,46,0.98)',
                  border: '1px solid rgba(124,58,237,0.25)',
                  backdropFilter: 'blur(20px)',
                }}
              >
                <div className="flex justify-between items-center mb-3">
                  <span className="font-semibold text-white text-sm">Notifications</span>
                  <button onClick={() => setShowNotif(false)} className="text-purple-300/60 hover:text-white transition-colors"><X size={14} /></button>
                </div>
                {notifItems.map((n) => (
                  <motion.div
                    key={n.id}
                    whileHover={{ x: 4, backgroundColor: 'rgba(124,58,237,0.1)' }}
                    className="flex items-start gap-3 py-2.5 px-2 rounded-xl cursor-pointer transition-all"
                  >
                    <span className="text-lg">{n.icon}</span>
                    <div className="flex-1">
                      <p className="text-sm text-purple-100">{n.text}</p>
                      <p className="text-xs text-purple-300/50 mt-0.5">{n.time}</p>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Divider */}
        <div className="w-px h-8 bg-white/10 mx-1" />

        {/* Profile */}
        <div className="relative">
          <motion.button
            whileHover={{ scale: 1.02 }}
            onClick={() => { setShowProfile(!showProfile); setShowNotif(false); }}
            className="flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-xl transition-all"
            style={{
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.08)',
            }}
          >
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm font-bold"
              style={{ background: 'linear-gradient(135deg, #7c3aed, #a855f7)' }}
            >
              A
            </div>
            <div className="text-left">
              <p className="text-xs font-semibold text-white leading-none">Hi, {userName || 'User'}</p>
              <p className="text-[10px] text-purple-300/60">{userRole ? userRole.charAt(0).toUpperCase() + userRole.slice(1) : 'Guest'}</p>
            </div>
            <ChevronDown size={13} className="text-purple-300/50" />
          </motion.button>

          <AnimatePresence>
            {showProfile && (
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                className="absolute right-0 top-12 w-52 rounded-2xl shadow-2xl p-2 z-50"
                style={{
                  background: 'rgba(15,10,46,0.98)',
                  border: '1px solid rgba(124,58,237,0.25)',
                  backdropFilter: 'blur(20px)',
                }}
              >
                {['View Profile', 'Settings', 'My Applications'].map((item) => (
                  <motion.button
                    key={item}
                    whileHover={{ x: 4, backgroundColor: 'rgba(124,58,237,0.12)' }}
                    className="w-full text-left px-3 py-2 rounded-xl text-sm text-purple-100 transition-all"
                    onClick={() => setShowProfile(false)}
                  >
                    {item}
                  </motion.button>
                ))}
                <div className="w-full h-px bg-purple-500/15 my-1" />
                <motion.button
                  whileHover={{ x: 4, backgroundColor: 'rgba(239,68,68,0.1)' }}
                  className="w-full text-left px-3 py-2 rounded-xl text-sm text-red-400 transition-all"
                  onClick={() => { onSignOut(); setShowProfile(false); }}
                >
                  Sign Out
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.nav>
  );
}
