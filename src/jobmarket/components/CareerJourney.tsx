import { motion } from 'framer-motion';
import { ArrowRight, Lock, CheckCircle, Flag } from 'lucide-react';

const steps = [
  { id: '01', title: 'Build Skills', status: 'completed', color: '#22c55e', note: 'Completed ✓', top: '75%', left: '8%' },
  { id: '02', title: 'Get Certified', status: 'in-progress', color: '#f59e0b', note: 'In Progress', top: '45%', left: '28%' },
  { id: '03', title: 'Apply Smart', status: 'next', color: '#7c3aed', note: 'Next Step', top: '65%', left: '60%' },
  { id: '04', title: 'Ace Interviews', status: 'locked', color: '#9ca3af', note: 'Locked 🔒', top: '25%', left: '78%' },
  { id: '05', title: 'Land Dream Job', status: 'locked', color: '#9ca3af', note: 'Locked', top: '12%', left: '55%' },
];

const pathD = "M 60,85 C 120,80 160,60 220,50 C 280,40 320,70 380,55 C 440,40 480,30 520,20";

export default function CareerJourney() {
  return (
    <div
      className="rounded-3xl overflow-hidden card-3d relative"
      style={{
        background: 'rgba(255,255,255,0.92)',
        border: '1px solid rgba(124,58,237,0.08)',
        height: 260,
      }}
    >
      {/* Background mountain scene */}
      <div className="absolute inset-0">
        {/* Sky gradient */}
        <div className="absolute inset-0" style={{
          background: 'linear-gradient(180deg, #1a1040 0%, #2d1b69 30%, #4c1d95 60%, #5b21b6 80%, #7c3aed 100%)'
        }} />

        {/* Mountain silhouettes */}
        <svg className="absolute bottom-0 w-full" viewBox="0 0 600 140" preserveAspectRatio="none">
          {/* Far mountains */}
          <path d="M0,140 L50,60 L120,100 L200,40 L280,80 L360,30 L440,70 L520,20 L600,60 L600,140 Z"
            fill="rgba(109,40,217,0.4)" />
          {/* Mid mountains */}
          <path d="M0,140 L80,90 L160,70 L240,100 L320,55 L400,85 L480,65 L560,90 L600,80 L600,140 Z"
            fill="rgba(91,33,182,0.55)" />
          {/* Near mountains */}
          <path d="M0,140 L100,100 L180,120 L260,85 L360,110 L440,90 L520,105 L600,95 L600,140 Z"
            fill="rgba(76,29,149,0.7)" />

          {/* Glowing road path */}
          <defs>
            <linearGradient id="roadGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.3" />
              <stop offset="50%" stopColor="#f59e0b" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#fbbf24" stopOpacity="0.4" />
            </linearGradient>
            <filter id="roadGlow">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <path
            d={pathD}
            fill="none"
            stroke="url(#roadGrad)"
            strokeWidth="4"
            strokeLinecap="round"
            filter="url(#roadGlow)"
          />
          <path
            d={pathD}
            fill="none"
            stroke="rgba(251,191,36,0.25)"
            strokeWidth="12"
            strokeLinecap="round"
          />

          {/* Stars */}
          {[{x:30,y:15},{x:100,y:8},{x:200,y:5},{x:310,y:12},{x:420,y:6},{x:530,y:10},{x:570,y:20}].map((s, i) => (
            <circle key={i} cx={s.x} cy={s.y} r="1.5" fill="white" opacity={0.6 + (i % 3) * 0.2} />
          ))}
        </svg>
      </div>

      {/* Header */}
      <div className="absolute top-4 left-5 right-5 flex justify-between items-center z-10">
        <h2 className="font-bold text-white text-base drop-shadow">Your Career Journey</h2>
        <motion.button
          whileHover={{ x: 3 }}
          onClick={() => window.location.href = 'app.html'}
          className="flex items-center gap-1 text-xs text-white/80 font-medium hover:text-white transition-colors"
        >
          View Full Roadmap <ArrowRight size={12} />
        </motion.button>
      </div>

      {/* Step cards */}
      {steps.map((step, i) => (
        <motion.div
          key={step.id}
          className="absolute z-10"
          style={{ top: step.top, left: step.left }}
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 + i * 0.15, type: 'spring', stiffness: 200 }}
          whileHover={{ scale: 1.1, zIndex: 20 }}
        >
          {step.status === 'next' ? (
            <div
              className="px-3 py-2 rounded-xl shadow-xl"
              style={{
                background: 'white',
                boxShadow: `0 8px 24px rgba(124,58,237,0.3), 0 0 0 2px ${step.color}40`,
                minWidth: 110,
              }}
            >
              <div className="text-xs font-bold text-gray-400">{step.id}</div>
              <div className="text-sm font-bold text-gray-900">{step.title}</div>
              <div className="text-xs font-semibold mt-0.5" style={{ color: step.color }}>{step.note}</div>
            </div>
          ) : (
            <div
              className="px-2.5 py-1.5 rounded-xl"
              style={{
                background: 'rgba(255,255,255,0.15)',
                backdropFilter: 'blur(8px)',
                border: '1px solid rgba(255,255,255,0.2)',
                minWidth: 90,
              }}
            >
              <div className="flex items-center gap-1 mb-0.5">
                <span className="text-xs font-bold text-white/60">{step.id}</span>
                {step.status === 'completed' && <CheckCircle size={10} className="text-green-400" />}
                {step.status === 'locked' && <Lock size={9} className="text-white/40" />}
                {step.status === 'in-progress' && <Flag size={9} className="text-amber-400" />}
              </div>
              <div className="text-xs font-bold text-white">{step.title}</div>
              <div className="text-xs mt-0.5" style={{ color: step.color, fontWeight: 600 }}>{step.note}</div>
            </div>
          )}
        </motion.div>
      ))}
    </div>
  );
}
