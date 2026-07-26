import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, ChevronRight, Star, TrendingUp } from 'lucide-react';

const skillCategories = [
  {
    category: 'Programming Languages',
    color: '#7c3aed',
    icon: '💻',
    skills: [
      { name: 'Python', level: 95, trend: '+5%', endorsed: 24 },
      { name: 'JavaScript', level: 78, trend: '+2%', endorsed: 18 },
      { name: 'Java', level: 65, trend: '+1%', endorsed: 12 },
    ]
  },
  {
    category: 'Machine Learning',
    color: '#6366f1',
    icon: '🤖',
    skills: [
      { name: 'TensorFlow', level: 88, trend: '+8%', endorsed: 31 },
      { name: 'PyTorch', level: 82, trend: '+12%', endorsed: 28 },
      { name: 'Scikit-learn', level: 90, trend: '+4%', endorsed: 35 },
    ]
  },
  {
    category: 'Data & Analytics',
    color: '#0ea5e9',
    icon: '📊',
    skills: [
      { name: 'SQL', level: 88, trend: '+3%', endorsed: 22 },
      { name: 'Tableau', level: 72, trend: '+6%', endorsed: 15 },
      { name: 'Data Analysis', level: 85, trend: '+7%', endorsed: 29 },
    ]
  },
  {
    category: 'Cloud & DevOps',
    color: '#f59e0b',
    icon: '☁️',
    skills: [
      { name: 'AWS', level: 60, trend: '+15%', endorsed: 8 },
      { name: 'Docker', level: 45, trend: '+20%', endorsed: 5 },
      { name: 'Kubernetes', level: 35, trend: '+25%', endorsed: 3 },
    ]
  },
];

const suggestedSkills = ['System Design', 'GraphQL', 'Rust', 'Go', 'Redis', 'Kafka'];

export default function SkillsPage() {
  const [addedSkills, setAddedSkills] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const addSkill = (skill: string) => {
    setAddedSkills((prev) => prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]);
  };

  const displayed = selectedCategory
    ? skillCategories.filter((c) => c.category === selectedCategory)
    : skillCategories;

  return (
    <div>
      <div className="mb-6 flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-black text-gray-900 mb-1">Skills <span className="text-gradient">Dashboard</span></h1>
          <p className="text-gray-500">Track and grow your professional skill set</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-2xl" style={{ background: 'linear-gradient(135deg, rgba(124,58,237,0.1), rgba(99,102,241,0.08))', border: '1px solid rgba(124,58,237,0.2)' }}>
          <Star size={15} className="text-amber-400 fill-amber-400" />
          <span className="text-sm font-bold text-purple-700">Top 5% in ML Skills</span>
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex gap-2 mb-5 flex-wrap">
        <button
          onClick={() => setSelectedCategory(null)}
          className="px-4 py-2 rounded-xl text-sm font-medium transition-all"
          style={{
            background: !selectedCategory ? 'rgba(124,58,237,0.12)' : 'rgba(255,255,255,0.9)',
            color: !selectedCategory ? '#7c3aed' : '#6b7280',
            border: `1px solid ${!selectedCategory ? 'rgba(124,58,237,0.3)' : 'rgba(124,58,237,0.1)'}`,
          }}
        >
          All Categories
        </button>
        {skillCategories.map((cat) => (
          <button
            key={cat.category}
            onClick={() => setSelectedCategory(selectedCategory === cat.category ? null : cat.category)}
            className="px-4 py-2 rounded-xl text-sm font-medium transition-all flex items-center gap-1.5"
            style={{
              background: selectedCategory === cat.category ? `${cat.color}18` : 'rgba(255,255,255,0.9)',
              color: selectedCategory === cat.category ? cat.color : '#6b7280',
              border: `1px solid ${selectedCategory === cat.category ? cat.color + '40' : 'rgba(124,58,237,0.1)'}`,
            }}
          >
            <span>{cat.icon}</span> {cat.category}
          </button>
        ))}
      </div>

      {/* Skill Categories Grid */}
      <div className="grid grid-cols-2 gap-4 mb-5">
        {displayed.map((cat, catIdx) => (
          <motion.div
            key={cat.category}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: catIdx * 0.1 }}
            className="p-5 rounded-3xl"
            style={{
              background: 'rgba(255,255,255,0.92)',
              border: '1px solid rgba(124,58,237,0.08)',
            }}
          >
            <div className="flex items-center gap-2 mb-4">
              <span className="text-2xl">{cat.icon}</span>
              <h3 className="font-bold text-gray-900">{cat.category}</h3>
            </div>

            <div className="space-y-4">
              {cat.skills.map((skill, i) => (
                <motion.div
                  key={skill.name}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: catIdx * 0.1 + i * 0.08 }}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-gray-800">{skill.name}</span>
                      <span className="flex items-center gap-0.5 text-xs font-medium text-green-600">
                        <TrendingUp size={10} /> {skill.trend}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-400">{skill.endorsed} endorsed</span>
                      <span className="text-sm font-bold" style={{ color: cat.color }}>{skill.level}%</span>
                    </div>
                  </div>
                  <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full rounded-full"
                      style={{ background: `linear-gradient(90deg, ${cat.color}, ${cat.color}80)` }}
                      initial={{ width: 0 }}
                      animate={{ width: `${skill.level}%` }}
                      transition={{ duration: 1.2, delay: catIdx * 0.1 + i * 0.1, ease: 'easeOut' }}
                    />
                  </div>
                  <div className="flex justify-between mt-1">
                    <span className="text-xs text-gray-400">
                      {skill.level < 60 ? 'Beginner' : skill.level < 80 ? 'Intermediate' : 'Advanced'}
                    </span>
                    {skill.level < 85 && (
                      <span className="text-xs text-purple-500 cursor-pointer hover:underline flex items-center gap-0.5">
                        Improve <ChevronRight size={10} />
                      </span>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Suggested Skills */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="p-5 rounded-3xl"
        style={{ background: 'rgba(255,255,255,0.92)', border: '1px solid rgba(124,58,237,0.08)' }}
      >
        <div className="flex items-center gap-2 mb-4">
          <span className="text-xl">✨</span>
          <h3 className="font-bold text-gray-900">AI Suggested Skills</h3>
          <span className="text-xs text-purple-600 bg-purple-50 px-2 py-0.5 rounded-full font-medium ml-auto">Based on market demand</span>
        </div>
        <div className="flex gap-3 flex-wrap">
          {suggestedSkills.map((skill) => (
            <motion.button
              key={skill}
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => addSkill(skill)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-all"
              style={{
                background: addedSkills.includes(skill) ? 'rgba(124,58,237,0.15)' : 'rgba(248,247,255,0.9)',
                border: `1.5px solid ${addedSkills.includes(skill) ? '#7c3aed' : 'rgba(124,58,237,0.15)'}`,
                color: addedSkills.includes(skill) ? '#7c3aed' : '#6b7280',
              }}
            >
              {addedSkills.includes(skill) ? '✓' : <Plus size={13} />}
              {skill}
            </motion.button>
          ))}
        </div>
        {addedSkills.length > 0 && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-xs text-green-600 mt-3 font-medium"
          >
            ✅ {addedSkills.length} skill(s) added to your profile
          </motion.p>
        )}
      </motion.div>
    </div>
  );
}
