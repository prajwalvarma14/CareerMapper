import { motion } from 'framer-motion';

const particles = Array.from({ length: 20 }, (_, i) => ({
  id: i,
  x: Math.random() * 100,
  y: Math.random() * 100,
  size: Math.random() * 6 + 3,
  duration: Math.random() * 8 + 6,
  delay: Math.random() * 5,
  color: ['rgba(139,92,246,0.2)', 'rgba(99,102,241,0.15)', 'rgba(167,139,250,0.18)', 'rgba(192,132,252,0.12)'][i % 4],
}));

export default function BackgroundParticles() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute rounded-full"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.size,
            height: p.size,
            background: p.color,
          }}
          animate={{
            y: [0, -30, 0],
            x: [0, Math.sin(p.id) * 20, 0],
            opacity: [0.3, 0.8, 0.3],
            scale: [1, 1.4, 1],
          }}
          transition={{
            duration: p.duration,
            repeat: Infinity,
            delay: p.delay,
            ease: 'easeInOut',
          }}
        />
      ))}
      {/* Large ambient blobs */}
      <motion.div
        className="absolute"
        style={{
          width: 600, height: 600,
          background: 'radial-gradient(circle, rgba(124,58,237,0.06) 0%, transparent 70%)',
          top: '10%', right: '-10%',
          borderRadius: '50%',
        }}
        animate={{ scale: [1, 1.1, 1], rotate: [0, 45, 0] }}
        transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute"
        style={{
          width: 500, height: 500,
          background: 'radial-gradient(circle, rgba(99,102,241,0.05) 0%, transparent 70%)',
          bottom: '5%', left: '5%',
          borderRadius: '50%',
        }}
        animate={{ scale: [1, 1.15, 1], rotate: [0, -30, 0] }}
        transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut', delay: 3 }}
      />
    </div>
  );
}
