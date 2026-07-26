import { motion } from 'framer-motion';
import { LineChart, Line, ResponsiveContainer } from 'recharts';
import * as LucideIcons from 'lucide-react';
import { ReactNode } from 'react';

interface StatCardProps {
  title: string;
  value: number | string;
  growth: number;
  icon: keyof typeof LucideIcons;
  gradient: string;
  sparkData: number[];
  delay?: number;
}

export function StatCard({ title, value, growth, icon: iconName, gradient, sparkData, delay = 0 }: StatCardProps) {
  const IconComponent = (LucideIcons as Record<string, any>)[iconName];
  
  const isPositive = growth >= 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      whileHover={{ y: -8, transition: { duration: 0.3 } }}
      className="group relative"
    >
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-r opacity-0 group-hover:opacity-20 blur-xl transition-opacity duration-300" style={{ backgroundImage: `linear-gradient(to right, var(--tw-gradient-from), var(--tw-gradient-to))` }} />
      
      <div
        className="relative rounded-2xl p-6 backdrop-blur-md border overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, rgba(255,255,255,0.95), rgba(255,255,255,0.85))',
          borderColor: 'rgba(124,58,237,0.1)',
          boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
        }}
      >
        {/* Gradient accent border */}
        <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${gradient}`} />

        <div className="flex items-start justify-between mb-4">
          <div className={`bg-gradient-to-br ${gradient} p-3 rounded-xl`}>
            {IconComponent && <IconComponent className="w-6 h-6 text-white" />}
          </div>
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: delay + 0.3 }}
            className={`text-sm font-semibold flex items-center gap-1 ${isPositive ? 'text-green-600' : 'text-red-600'}`}
          >
            {isPositive ? '↑' : '↓'}
            {Math.abs(growth)}%
          </motion.div>
        </div>

        <p className="text-sm text-slate-600 mb-2">{title}</p>
        
        <motion.p
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: delay + 0.2 }}
          className="text-3xl font-bold text-slate-900 mb-4"
        >
          {typeof value === 'number' ? (value > 100 ? value.toLocaleString() : value.toFixed(1)) : value}
          {typeof value === 'number' && value < 100 && value > 1 ? '%' : ''}
        </motion.p>

        {/* Mini sparkline */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: delay + 0.4 }}
          className="h-8"
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={sparkData.map((v, i) => ({ value: v, index: i }))}>
              <Line
                type="monotone"
                dataKey="value"
                stroke={gradient === 'from-blue-400 to-cyan-400' ? '#3b82f6' : gradient === 'from-purple-400 to-pink-400' ? '#a855f7' : gradient === 'from-orange-400 to-red-400' ? '#ea580c' : gradient === 'from-green-400 to-emerald-400' ? '#10b981' : gradient === 'from-yellow-400 to-orange-400' ? '#eab308' : '#f43f5e'}
                strokeWidth={2}
                dot={false}
                isAnimationActive={true}
              />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>
      </div>
    </motion.div>
  );
}

interface ChartCardProps {
  title: string;
  subtitle?: string;
  children: ReactNode;
  delay?: number;
}

export function ChartCard({ title, subtitle, children, delay = 0 }: ChartCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      className="rounded-2xl p-6 backdrop-blur-md border"
      style={{
        background: 'linear-gradient(135deg, rgba(255,255,255,0.95), rgba(255,255,255,0.85))',
        borderColor: 'rgba(124,58,237,0.1)',
        boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
      }}
    >
      <div className="mb-6">
        <h3 className="text-lg font-bold text-slate-900">{title}</h3>
        {subtitle && <p className="text-sm text-slate-500 mt-1">{subtitle}</p>}
      </div>
      {children}
    </motion.div>
  );
}

interface InsightCardProps {
  title: string;
  value: string;
  subtitle: string;
  icon: keyof typeof LucideIcons;
  gradient: string;
  delay?: number;
}

export function InsightCard({ title, value, subtitle, icon: iconName, gradient, delay = 0 }: InsightCardProps) {
  const IconComponent = (LucideIcons as Record<string, any>)[iconName];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, delay }}
      whileHover={{ scale: 1.05, transition: { duration: 0.3 } }}
      className="rounded-2xl p-5 backdrop-blur-md border"
      style={{
        background: 'linear-gradient(135deg, rgba(255,255,255,0.95), rgba(255,255,255,0.85))',
        borderColor: 'rgba(124,58,237,0.1)',
        boxShadow: '0 8px 24px rgba(0,0,0,0.06)',
      }}
    >
      <div className="flex items-start justify-between mb-3">
        <div className={`bg-gradient-to-br ${gradient} p-2 rounded-lg`}>
          {IconComponent && <IconComponent className="w-5 h-5 text-white" />}
        </div>
      </div>
      
      <p className="text-sm text-slate-600 mb-1">{title}</p>
      <p className="text-2xl font-bold text-slate-900 mb-2">{value}</p>
      <p className="text-xs text-slate-500">{subtitle}</p>
    </motion.div>
  );
}
