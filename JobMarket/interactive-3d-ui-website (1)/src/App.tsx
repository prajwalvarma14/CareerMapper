import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from './components/Navbar';
import BackgroundParticles from './components/BackgroundParticles';
import HeroSection from './components/HeroSection';
import TopJobMatches from './components/TopJobMatches';
import CareerJourney from './components/CareerJourney';
import StatsBar from './components/StatsBar';
import TopHiringCompanies from './components/TopHiringCompanies';
import JobsPage from './pages/JobsPage';
import SkillsPage from './pages/SkillsPage';
import CompaniesPage from './pages/CompaniesPage';
import Dock from './components/Dock';

export default function App() {
  const [activePage, setActivePage] = useState('home');
  const [darkMode, setDarkMode] = useState(false);

  const handleNavChange = (id: string) => {
    setActivePage(id);
  };

  const defaultUserName = 'Job Seeker';
  const defaultRole = 'job seeker';

  return (
    <div className={darkMode ? 'min-h-screen bg-slate-950 transition-colors duration-500' : 'min-h-screen bg-slate-50 transition-colors duration-500'}>
      <BackgroundParticles />
      <Navbar
        activeNav={activePage}
        setActiveNav={handleNavChange}
        userName={defaultUserName}
        userRole={defaultRole}
        onSignOut={() => console.log('Sign out clicked')}
      />

      <main className="pt-16 min-h-screen">
        <div className="p-5 max-w-screen-xl mx-auto">
          <AnimatePresence mode="wait">
            {activePage === 'home' ? (
              <motion.div
                key="home"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.35 }}
              >
                <div className="grid grid-cols-3 gap-4 mb-4">
                  <div className="col-span-2">
                    <HeroSection />
                  </div>
                  <div>
                    <TopJobMatches onViewAll={() => handleNavChange('jobs')} />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 mb-4">
                  <div>
                    <CareerJourney />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <StatsBar />
                  </div>
                  <div>
                    <TopHiringCompanies onViewAll={() => handleNavChange('companies')} />
                  </div>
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
    </div>
  );
}
