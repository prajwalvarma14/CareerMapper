import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { motion } from 'framer-motion';
import { Expand, Edit3, MessageCircleQuestion, Clock, TrendingUp, Sparkles, Star } from 'lucide-react';

interface CareerNodeProps {
  data: {
    id: string;
    title: string;
    description: string;
    potential?: string;
    timeframe?: string;
    skills?: string[];
    isExpanded?: boolean;
    isRecommended?: boolean;
    isPrimaryRecommendation?: boolean;
    onExpand: () => void;
    onEdit: () => void;
    onAsk: () => void;
  };
}

const CareerNodeComponent = memo(({ data }: CareerNodeProps) => {
  const getPotentialColor = (potential?: string) => {
    switch (potential?.toLowerCase()) {
      case 'high':
        return 'from-emerald-500 to-green-600';
      case 'medium':
        return 'from-amber-500 to-orange-600';
      case 'low':
        return 'from-rose-500 to-red-600';
      default:
        return 'from-indigo-500 to-purple-600';
    }
  };

  const isHighlighted = data.isRecommended || data.isPrimaryRecommendation;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.02, y: -2 }}
      className="relative"
    >
      <Handle
        type="target"
        position={Position.Top}
        className={`!w-3 !h-3 !border-2 ${
          isHighlighted
            ? '!bg-emerald-400 !border-emerald-300'
            : '!bg-indigo-500 !border-indigo-300'
        }`}
      />

      {/* Glow ring for recommended nodes */}
      {isHighlighted && (
        <motion.div
          className={`absolute -inset-1 rounded-2xl ${
            data.isPrimaryRecommendation
              ? 'bg-gradient-to-r from-emerald-500/40 via-teal-500/40 to-cyan-500/40'
              : 'bg-gradient-to-r from-emerald-500/20 via-teal-500/20 to-cyan-500/20'
          } blur-sm`}
          animate={{
            opacity: [0.6, 1, 0.6],
            scale: [1, 1.02, 1],
          }}
          transition={{ repeat: Infinity, duration: 2.5, ease: 'easeInOut' }}
        />
      )}

      <div
        className={`relative w-64 p-4 rounded-2xl backdrop-blur-xl shadow-xl transition-colors duration-300 ${
          data.isPrimaryRecommendation
            ? 'bg-gradient-to-br from-emerald-900/80 via-emerald-800/80 to-teal-900/80 border-2 border-emerald-400/50 shadow-emerald-500/20'
            : isHighlighted
            ? 'bg-gradient-to-br from-[var(--color-panel)] via-[var(--color-background)] to-[var(--color-panel)] border border-emerald-500/40 shadow-emerald-500/10'
            : 'bg-[var(--color-panel)] border border-[var(--color-panel-border)] shadow-black/5 dark:shadow-black/20'
        }`}
      >
        {/* Recommended Badge */}
        {data.isPrimaryRecommendation && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="absolute -top-3 left-1/2 -translate-x-1/2 flex items-center gap-1 px-3 py-1 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-[10px] font-bold uppercase tracking-wider shadow-lg shadow-emerald-500/30 whitespace-nowrap"
          >
            <Star className="w-3 h-3 fill-current" />
            Best Match
          </motion.div>
        )}

        {isHighlighted && !data.isPrimaryRecommendation && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="absolute -top-3 left-1/2 -translate-x-1/2 flex items-center gap-1 px-3 py-1 rounded-full bg-gradient-to-r from-emerald-500/80 to-teal-500/80 text-white text-[10px] font-bold uppercase tracking-wider shadow-lg shadow-emerald-500/20 whitespace-nowrap"
          >
            <Star className="w-3 h-3" />
            Recommended
          </motion.div>
        )}

        {/* Header */}
        <div className={`flex items-start justify-between ${isHighlighted ? 'mt-2' : ''} mb-3`}>
          <div className="flex-1">
            <h3 className={`font-semibold text-sm leading-tight mb-1 ${
              data.isPrimaryRecommendation ? 'text-emerald-50' : isHighlighted ? 'text-emerald-600 dark:text-emerald-100' : 'text-[var(--color-foreground)]'
            }`}>
              {data.title}
            </h3>
            {data.potential && (
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-gradient-to-r ${getPotentialColor(data.potential)} text-white`}>
                <TrendingUp className="w-3 h-3" />
                {data.potential} Potential
              </span>
            )}
          </div>
          <motion.div
            className={`w-8 h-8 rounded-lg flex items-center justify-center ${
              isHighlighted
                ? 'bg-gradient-to-br from-emerald-500/30 to-teal-500/30'
                : 'bg-gradient-to-br from-indigo-500/20 to-purple-500/20'
            }`}
            animate={{ rotate: [0, 5, -5, 0] }}
            transition={{ repeat: Infinity, duration: 3 }}
          >
            {isHighlighted ? (
              <Star className="w-4 h-4 text-emerald-400" />
            ) : (
              <Sparkles className="w-4 h-4 text-indigo-400" />
            )}
          </motion.div>
        </div>

        {/* Description */}
        <p className={`text-xs mb-3 line-clamp-2 ${
          data.isPrimaryRecommendation ? 'text-emerald-100/80' : isHighlighted ? 'text-[var(--color-foreground)] opacity-80' : 'text-[var(--color-muted)]'
        }`}>
          {data.description}
        </p>

        {/* Timeframe */}
        {data.timeframe && (
          <div className={`flex items-center gap-1 text-xs mb-3 ${
            data.isPrimaryRecommendation ? 'text-emerald-200/80' : isHighlighted ? 'text-[var(--color-foreground)] opacity-60' : 'text-[var(--color-muted)]'
          }`}>
            <Clock className="w-3 h-3" />
            <span>{data.timeframe}</span>
          </div>
        )}

        {/* Skills */}
        {data.skills && data.skills.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {data.skills.slice(0, 3).map((skill) => (
              <span
                key={skill}
                className={`px-2 py-0.5 rounded-full text-xs ${
                  isHighlighted
                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-300/80 border border-emerald-500/20'
                    : 'bg-[var(--color-background)] text-[var(--color-foreground)] opacity-80 border border-[var(--color-panel-border)]'
                }`}
              >
                {skill}
              </span>
            ))}
            {data.skills.length > 3 && (
              <span className={`px-2 py-0.5 rounded-full text-xs ${
                isHighlighted
                  ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-300/50'
                  : 'bg-[var(--color-background)] text-[var(--color-muted)]'
              }`}>
                +{data.skills.length - 3}
              </span>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-2">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={data.onExpand}
            className={`flex-1 py-2 px-3 rounded-lg text-xs font-medium flex items-center justify-center gap-1 transition-colors ${
              isHighlighted
                ? 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300'
                : 'bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300'
            }`}
          >
            <Expand className="w-3 h-3" />
            Expand
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={data.onEdit}
            aria-label="Edit career path"
            className="py-2 px-3 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-xs font-medium flex items-center justify-center transition-colors"
          >
            <Edit3 className="w-3 h-3" />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={data.onAsk}
            aria-label="Ask about this career path"
            className="py-2 px-3 rounded-lg bg-pink-500/20 hover:bg-pink-500/30 text-pink-300 text-xs font-medium flex items-center justify-center transition-colors"
          >
            <MessageCircleQuestion className="w-3 h-3" />
          </motion.button>
        </div>
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        className={`!w-3 !h-3 !border-2 ${
          isHighlighted
            ? '!bg-emerald-400 !border-emerald-300'
            : '!bg-purple-500 !border-purple-300'
        }`}
      />
    </motion.div>
  );
});

CareerNodeComponent.displayName = 'CareerNodeComponent';

export default CareerNodeComponent;
