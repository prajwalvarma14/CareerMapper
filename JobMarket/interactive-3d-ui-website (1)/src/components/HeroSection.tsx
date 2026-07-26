import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, BarChart2, Sparkles } from 'lucide-react';

const orbTags = [
  { label: 'Skills', sub: 'Strong', x: '18%', y: '22%', color: '#7c3aed', icon: '◆' },
  { label: 'Experience', sub: 'Good', x: '72%', y: '18%', color: '#6366f1', icon: '⭐' },
  { label: 'Education', sub: 'Excellent', x: '16%', y: '72%', color: '#8b5cf6', icon: '🎓' },
  { label: 'Interests', sub: 'Aligned', x: '72%', y: '72%', color: '#f59e0b', icon: '✦' },
];

const avatars = ['A', 'B', 'C'];

export default function HeroSection() {
  const [analyzing, setAnalyzing] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [count, setCount] = useState(0);
  const [matchScore, setMatchScore] = useState(92);

  useEffect(() => {
    const timer = setTimeout(() => {
      let start = 0;
      const end = 92;
      const duration = 2000;
      const step = (end / duration) * 50;
      const interval = setInterval(() => {
        start += step;
        if (start >= end) { setCount(end); clearInterval(interval); }
        else setCount(Math.floor(start));
      }, 50);
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  const handleAnalyze = () => {
    setAnalyzing(true);
    setShowSuccess(false);
    setTimeout(() => {
      setAnalyzing(false);
      setShowSuccess(true);
      setMatchScore(Math.floor(Math.random() * 8) + 89);
      setTimeout(() => setShowSuccess(false), 3000);
    }, 2200);
  };

  return (
    <div className="relative rounded-3xl overflow-hidden p-8 mb-4 card-3d"
      style={{
        background: 'linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(245,243,255,0.95) 100%)',
        border: '1px solid rgba(124,58,237,0.1)',
        minHeight: 360,
      }}
    >
      {/* Background grid */}
      <div className="absolute inset-0 opacity-30" style={{
        backgroundImage: 'radial-gradient(circle at 80% 50%, rgba(139,92,246,0.12) 0%, transparent 60%), radial-gradient(circle at 20% 80%, rgba(99,102,241,0.08) 0%, transparent 50%)'
      }} />

      <div className="relative z-10 flex gap-8 items-center h-full">
        {/* Left Content */}
        <div className="flex-1 min-w-0">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold mb-5 badge-glow"
            style={{
              background: 'linear-gradient(135deg, rgba(124,58,237,0.1), rgba(99,102,241,0.08))',
              border: '1px solid rgba(124,58,237,0.25)',
              color: '#7c3aed',
            }}
          >
            <Sparkles size={12} className="text-purple-500" />
            AI MATCH ENGINE
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-4xl font-black text-gray-900 leading-tight mb-3"
          >
            Your skills.
            <br />
            <span className="text-gradient">Right opportunities.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-gray-500 text-sm leading-relaxed mb-6 max-w-xs"
          >
            We analyze your skills, understand the market and connect you with the best opportunities.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="flex items-center gap-3 mb-8"
          >
            <motion.button
              whileHover={{ scale: 1.05, boxShadow: '0 8px 32px rgba(124,58,237,0.4)' }}
              whileTap={{ scale: 0.97 }}
              onClick={handleAnalyze}
              disabled={analyzing}
              className="flex items-center gap-2 px-5 py-3 rounded-xl text-white text-sm font-semibold transition-all relative overflow-hidden"
              style={{ background: analyzing ? '#9ca3af' : 'linear-gradient(135deg, #1a1a2e, #16213e)' }}
            >
              {analyzing ? (
                <>
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                    className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
                  />
                  Analyzing...
                </>
              ) : (
                <>
                  <BarChart2 size={15} />
                  Analyze My Profile
                </>
              )}
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.97 }}
              className="flex items-center gap-2 text-sm text-gray-600 font-medium hover:text-purple-600 transition-colors"
            >
              <div className="w-7 h-7 rounded-full border-2 border-gray-300 flex items-center justify-center">
                <Play size={10} className="ml-0.5 text-gray-500" />
              </div>
              How it works?
            </motion.button>
          </motion.div>

          <AnimatePresence>
            {showSuccess && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                className="mb-4 px-4 py-2.5 rounded-xl text-sm font-medium text-green-700"
                style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.25)' }}
              >
                ✅ Analysis complete! Match score updated to {matchScore}%
              </motion.div>
            )}
          </AnimatePresence>

          {/* Avatars */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="flex items-center gap-3"
          >
            <div className="flex -space-x-2">
              {avatars.map((av, i) => (
                <div
                  key={av}
                  className="w-8 h-8 rounded-full border-2 border-white flex items-center justify-center text-xs font-bold text-white"
                  style={{
                    background: ['#7c3aed', '#6366f1', '#8b5cf6'][i],
                    zIndex: 3 - i
                  }}
                >
                  {av}
                </div>
              ))}
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-800">25,000+ students</p>
              <p className="text-xs text-gray-500">already found their dream jobs</p>
            </div>
          </motion.div>
        </div>

        {/* Center Orb */}
        <div className="relative flex-shrink-0" style={{ width: 300, height: 300 }}>
          {/* Particles */}
          {[...Array(12)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute rounded-full"
              style={{
                width: Math.random() * 8 + 4,
                height: Math.random() * 8 + 4,
                background: `rgba(${[139, 99, 167][i % 3]}, ${[92, 102, 139][i % 3]}, 246, 0.6)`,
                left: `${10 + (i * 7.5) % 80}%`,
                top: `${10 + (i * 13) % 80}%`,
              }}
              animate={{
                y: [0, -12, 0],
                x: [0, i % 2 === 0 ? 6 : -6, 0],
                opacity: [0.6, 1, 0.6],
                scale: [1, 1.3, 1],
              }}
              transition={{
                duration: 3 + i * 0.4,
                repeat: Infinity,
                delay: i * 0.3,
                ease: 'easeInOut',
              }}
            />
          ))}

          {/* Orbital rings */}
          <div className="absolute inset-0 flex items-center justify-center" style={{ perspective: '400px' }}>
            {[120, 160, 200].map((size, i) => (
              <motion.div
                key={i}
                className="absolute rounded-full"
                style={{
                  width: size,
                  height: size,
                  border: `1.5px solid rgba(139,92,246,${0.25 - i * 0.06})`,
                }}
                animate={{ rotate: i % 2 === 0 ? 360 : -360 }}
                transition={{ duration: 8 + i * 4, repeat: Infinity, ease: 'linear' }}
              />
            ))}
          </div>

          {/* Main Orb */}
          <motion.div
            className="absolute inset-0 flex items-center justify-center"
            style={{ perspective: '800px' }}
          >
            <motion.div
              animate={{
                rotateY: [0, 15, 0, -15, 0],
                rotateX: [0, 5, 0, -5, 0],
              }}
              transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
              className="relative"
            >
              <div
                className="w-44 h-44 rounded-full flex flex-col items-center justify-center"
                style={{
                  background: 'conic-gradient(from 0deg, #f0abfc, #c084fc, #818cf8, #60a5fa, #34d399, #fbbf24, #f87171, #f0abfc)',
                  boxShadow: '0 0 60px rgba(139,92,246,0.5), 0 0 120px rgba(99,102,241,0.25), inset 0 0 40px rgba(255,255,255,0.3)',
                  filter: 'saturate(1.3)',
                }}
              >
                <motion.div
                  className="w-36 h-36 rounded-full flex flex-col items-center justify-center"
                  style={{
                    background: 'rgba(255,255,255,0.15)',
                    backdropFilter: 'blur(10px)',
                  }}
                >
                  <motion.span
                    key={matchScore}
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="text-4xl font-black text-white"
                    style={{ textShadow: '0 2px 8px rgba(0,0,0,0.3)' }}
                  >
                    {count}%
                  </motion.span>
                  <span className="text-white text-xs font-semibold mt-1 opacity-90">Match Score</span>
                  <span className="text-white text-xs opacity-80 mt-0.5">✦ Exceptional</span>
                </motion.div>
              </div>
            </motion.div>
          </motion.div>

          {/* Tag pills */}
          {orbTags.map((tag, i) => (
            <motion.div
              key={tag.label}
              className="absolute flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold"
              style={{
                left: tag.x,
                top: tag.y,
                background: 'rgba(255,255,255,0.95)',
                border: `1px solid ${tag.color}30`,
                boxShadow: `0 4px 16px rgba(0,0,0,0.08), 0 0 0 1px ${tag.color}15`,
                transform: 'translate(-50%, -50%)',
                zIndex: 10,
              }}
              animate={{ y: [0, -5, 0] }}
              transition={{ duration: 3 + i * 0.5, repeat: Infinity, delay: i * 0.8, ease: 'easeInOut' }}
            >
              <span style={{ color: tag.color }}>{tag.icon}</span>
              <div>
                <div style={{ color: '#374151', fontSize: '11px' }}>{tag.label}</div>
                <div style={{ color: tag.color, fontSize: '10px' }}>{tag.sub}</div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
