import { useState, useEffect } from 'react';
import { supabase } from './lib/supabase';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './components/Navbar';
import BackgroundParticles from './components/BackgroundParticles';
import JobsPage from './pages/JobsPage';
import SkillsPage from './pages/SkillsPage';
import CompaniesPage from './pages/CompaniesPage';
import Dock from './components/Dock';
import AiSuggestionsPanel from './components/AiSuggestionsPanel';
import { Briefcase, Zap, Building2, Target, ArrowRight, Sparkles } from 'lucide-react';

export default function App() {
  const [activePage, setActivePage] = useState('home');
  const [darkMode, setDarkMode] = useState(false);
  const [showAiPanel, setShowAiPanel] = useState(false);

  const handleNavChange = (id: string) => {
    if (id === 'roadmap') {
      window.location.href = '/index.html';
      return;
    }
    setActivePage(id);
  };

  const [defaultUserName, setDefaultUserName] = useState('User');
  const [defaultRole, setDefaultRole] = useState('job seeker');

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        const name = user.user_metadata?.full_name || user.user_metadata?.name || user.email?.split('@')[0] || 'User';
        setDefaultUserName(name);
        if (user.user_metadata?.role) setDefaultRole(user.user_metadata.role);
      }
    });
  }, []);

  const actionCards = [
    {
      id: 'jobs',
      title: 'Find Jobs',
      desc: 'Browse and match with top opportunities',
      icon: <Briefcase className="w-8 h-8 text-white" />,
      gradient: 'from-blue-500 to-indigo-600',
      delay: 0.1
    },
    {
      id: 'skills',
      title: 'My Skills',
      desc: 'Analyze and build your skill profile',
      icon: <Zap className="w-8 h-8 text-white" />,
      gradient: 'from-amber-400 to-orange-500',
      delay: 0.2
    },
    {
      id: 'companies',
      title: 'Explore Companies',
      desc: 'Discover top hiring organizations',
      icon: <Building2 className="w-8 h-8 text-white" />,
      gradient: 'from-purple-500 to-pink-600',
      delay: 0.3
    },
    {
      id: 'roadmap',
      title: 'Career Roadmap',
      desc: 'Plan your personalized journey',
      icon: <Target className="w-8 h-8 text-white" />,
      gradient: 'from-emerald-400 to-teal-500',
      delay: 0.4
    }
  ];

  return (
    <div className="min-h-screen bg-[var(--color-background)] text-[var(--color-foreground)] transition-colors duration-300">
      <BackgroundParticles />
      <Navbar
        activeNav={activePage}
        setActiveNav={handleNavChange}
        userName={defaultUserName}
        userRole={defaultRole}
        onSignOut={() => console.log('Sign out clicked')}
      />

      <main className="pt-24 min-h-screen flex items-start justify-center pb-24">
        <div className="p-5 max-w-screen-xl mx-auto w-full">
          <AnimatePresence mode="wait">
            {activePage === 'home' ? (
              <motion.div
                key="home"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.35 }}
                className="flex flex-col items-center justify-center py-10"
              >
                <motion.h1 
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-4xl md:text-6xl font-black text-[var(--color-foreground)] mb-6 text-center tracking-tight"
                >
                  Welcome to <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-blue-500">Nexora</span>
                </motion.h1>
                <motion.p 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.1 }}
                  className="text-xl text-gray-500 mb-16 text-center max-w-2xl font-medium"
                >
                  What would you like to do today? Select an option below to get started.
                </motion.p>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 w-full max-w-6xl">
                  {actionCards.map((card) => (
                    <motion.div
                      key={card.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: card.delay }}
                      whileHover={{ y: -8, scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleNavChange(card.id)}
                      className="cursor-pointer relative overflow-hidden rounded-3xl bg-[var(--color-panel)] shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-[var(--color-panel-border)] hover:shadow-[0_20px_40px_rgb(0,0,0,0.12)] transition-all duration-300 group"
                    >
                      <div className={`absolute inset-0 bg-gradient-to-br ${card.gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-300`} />
                      <div className="p-8 flex flex-col h-full relative z-10">
                        <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${card.gradient} flex items-center justify-center shadow-lg mb-8 transform group-hover:rotate-6 group-hover:scale-110 transition-all duration-300`}>
                          {card.icon}
                        </div>
                        <h3 className="text-2xl font-bold text-[var(--color-foreground)] mb-3 uppercase tracking-wide">{card.title}</h3>
                        <p className="text-[var(--color-muted)] flex-grow leading-relaxed uppercase text-xs tracking-wider">{card.desc}</p>
                        
                        <div className="mt-8 flex items-center text-sm font-bold text-[var(--color-muted)] group-hover:text-purple-600 transition-colors uppercase tracking-widest">
                          GET STARTED 
                          <ArrowRight className="ml-2 w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            ) : activePage === 'jobs' ? (
              <motion.div
                key="jobs"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.35 }}
              >
                <JobsPage />
              </motion.div>
            ) : activePage === 'skills' ? (
              <motion.div
                key="skills"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.35 }}
              >
                <SkillsPage />
              </motion.div>
            ) : activePage === 'companies' ? (
              <motion.div
                key="companies"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.35 }}
              >
                <CompaniesPage />
              </motion.div>
            ) : (
              <motion.div
                key="roadmap"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.35 }}
                className="flex items-center justify-center min-h-[calc(100vh-120px)]"
              >
                <div className="text-center">
                  <div className="text-6xl mb-4">🗺️</div>
                  <h2 className="text-2xl font-bold text-gray-700 mb-2">Full Roadmap</h2>
                  <p className="text-gray-500">Your personalized career roadmap is being generated...</p>
                  <motion.div
                    className="w-48 h-2 bg-gray-200 rounded-full mt-4 mx-auto overflow-hidden"
                  >
                    <motion.div
                      className="h-full rounded-full bg-gradient-to-r from-purple-500 to-indigo-500"
                      animate={{ width: ['0%', '100%'] }}
                      transition={{ duration: 2.5, ease: 'easeInOut', repeat: Infinity }}
                    />
                  </motion.div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      <Dock activePage={activePage} setActivePage={handleNavChange} />

      {/* AI Suggestions Floating Button */}
      <motion.button
        whileHover={{ scale: 1.1, boxShadow: '0 0 30px rgba(124,58,237,0.5)' }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setShowAiPanel(true)}
        className="fixed bottom-8 left-8 z-[998] w-14 h-14 rounded-full flex items-center justify-center text-white shadow-2xl"
        style={{ background: 'linear-gradient(135deg, #7c3aed, #6366f1)' }}
        title="AI Job Suggestions"
      >
        <Sparkles size={22} />
        <div
          className="absolute inset-0 rounded-full -z-10"
          style={{ background: 'linear-gradient(135deg, #7c3aed, #6366f1)', filter: 'blur(18px) saturate(300%)', opacity: 0.6 }}
        />
      </motion.button>

      {/* AI Suggestions Panel */}
      <AiSuggestionsPanel isOpen={showAiPanel} onClose={() => setShowAiPanel(false)} />
    </div>
  );
}
