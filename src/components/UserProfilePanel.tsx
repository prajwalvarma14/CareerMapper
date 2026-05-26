import { motion, AnimatePresence } from 'framer-motion';
import { X, User, Brain, Heart, Target, Zap, Briefcase, TrendingUp, Loader2, RefreshCw, Sparkles } from 'lucide-react';
interface UserProfile {
  personality?: {
    type: string;
    traits: string[];
    workStyle: string;
    decisionMaking: string;
  };
  interests?: {
    primary: string[];
    secondary: string[];
    activities: string[];
  };
  strengths?: {
    core: string[];
    soft_skills: string[];
    hard_skills: string[];
  };
  values?: {
    career_values: string[];
    life_priorities: string[];
    motivators: string[];
  };
  environment?: {
    preferred_setting: string;
    team_preference: string;
    pace: string;
  };
  growth?: {
    areas_to_develop: string[];
    learning_style: string;
    potential_challenges: string[];
  };
  summary?: string;
}

interface UserProfilePanelProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserProfile | null;
  isLoading: boolean;
  onRefresh: () => void;
  answersCount: number;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const sectionVariants: any = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: 0.1 + i * 0.08, duration: 0.4, ease: 'easeOut' },
  }),
};

const TagPill = ({ text, color }: { text: string; color: string }) => (
  <motion.span
    initial={{ opacity: 0, scale: 0.8 }}
    animate={{ opacity: 1, scale: 1 }}
    whileHover={{ scale: 1.05, y: -1 }}
    className={`inline-block px-3 py-1.5 rounded-lg text-xs font-medium border ${color}`}
  >
    {text}
  </motion.span>
);

const SectionCard = ({
  icon: Icon,
  title,
  gradient,
  children,
  index,
}: {
  icon: React.ElementType;
  title: string;
  gradient: string;
  children: React.ReactNode;
  index: number;
}) => (
  <motion.div
    custom={index}
    variants={sectionVariants}
    initial="hidden"
    animate="visible"
    className="rounded-2xl bg-[var(--color-panel)] border border-[var(--color-panel-border)] overflow-hidden hover:border-[var(--color-primary-light)] transition-colors duration-300 shadow-sm"
  >
    <div className={`px-5 py-3.5 flex items-center gap-3 border-b border-[var(--color-panel-border)] bg-gradient-to-r ${gradient}`}>
      <div className="w-8 h-8 rounded-lg bg-[var(--color-background)]/20 flex items-center justify-center">
        <Icon className="w-4 h-4 text-white" />
      </div>
      <h3 className="text-sm font-semibold text-white tracking-wide">{title}</h3>
    </div>
    <div className="p-5">{children}</div>
  </motion.div>
);

const UserProfilePanel = ({
  isOpen,
  onClose,
  profile,
  isLoading,
  onRefresh,
  answersCount,
}: UserProfilePanelProps) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm"
          />

          {/* Panel */}
          <motion.div
            initial={{ x: '100%', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0 }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed top-0 right-0 bottom-0 z-[70] w-full max-w-[520px] bg-[var(--color-background)]/95 backdrop-blur-2xl border-l border-[var(--color-panel-border)] overflow-hidden flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-[var(--color-panel-border)] flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-3">
                <motion.div
                  className="w-11 h-11 rounded-2xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-pink-500 flex items-center justify-center shadow-md"
                  animate={{ rotate: [0, 3, -3, 0] }}
                  transition={{ repeat: Infinity, duration: 5 }}
                >
                  <User className="w-5 h-5 text-white" />
                </motion.div>
                <div>
                  <h2 className="text-lg font-bold text-[var(--color-foreground)]">Your Profile</h2>
                  <p className="text-xs text-[var(--color-muted)]">AI-Analyzed Personal Data</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {profile && !isLoading && (
                  <motion.button
                    whileHover={{ scale: 1.1, rotate: 180 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={onRefresh}
                    className="w-9 h-9 rounded-xl bg-[var(--color-panel)] border border-[var(--color-panel-border)] flex items-center justify-center text-[var(--color-muted)] hover:text-[var(--color-foreground)] hover:border-[var(--color-primary-light)] transition-all"
                    title="Refresh profile"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </motion.button>
                )}
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={onClose}
                  className="w-9 h-9 rounded-xl bg-[var(--color-panel)] border border-[var(--color-panel-border)] flex items-center justify-center text-[var(--color-muted)] hover:text-[var(--color-foreground)] hover:border-[var(--color-primary-light)] transition-all"
                >
                  <X className="w-4 h-4" />
                </motion.button>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {isLoading ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex flex-col items-center justify-center h-full gap-4"
                >
                  <motion.div
                    className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center"
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 2, ease: 'linear' }}
                  >
                    <Loader2 className="w-8 h-8 text-white" />
                  </motion.div>
                  <div className="text-center">
                    <p className="text-[var(--color-foreground)] font-medium mb-1">Analyzing your profile...</p>
                    <p className="text-[var(--color-muted)] text-sm">AI is building your personal data</p>
                  </div>
                  <div className="flex gap-1 mt-2">
                    {[0, 1, 2, 3, 4].map((i) => (
                      <motion.div
                        key={i}
                        className="w-2 h-2 rounded-full bg-violet-500"
                        animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.2, 0.8] }}
                        transition={{ repeat: Infinity, duration: 1.2, delay: i * 0.15 }}
                      />
                    ))}
                  </div>
                </motion.div>
              ) : !profile ? (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex flex-col items-center justify-center h-full gap-4 text-center"
                >
                  <motion.div
                    className="w-20 h-20 rounded-3xl bg-[var(--color-panel)] border border-[var(--color-panel-border)] flex items-center justify-center shadow-sm"
                    animate={{ y: [0, -5, 0] }}
                    transition={{ repeat: Infinity, duration: 3 }}
                  >
                    <Sparkles className="w-9 h-9 text-[var(--color-muted)] opacity-50" />
                  </motion.div>
                  <div>
                    <p className="text-[var(--color-foreground)] font-medium mb-2">No profile data yet</p>
                    <p className="text-[var(--color-muted)] text-sm max-w-[280px]">
                      {answersCount < 1
                        ? 'Start answering questions to build your personal profile.'
                        : 'Your profile will be generated automatically as you answer more questions.'}
                    </p>
                  </div>
                  {answersCount >= 1 && (
                    <motion.button
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={onRefresh}
                      className="mt-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white text-sm font-medium shadow-lg shadow-violet-500/20"
                    >
                      Generate Profile
                    </motion.button>
                  )}
                </motion.div>
              ) : (
                <>
                  {/* Summary Card */}
                  {profile.summary && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-5 rounded-2xl bg-gradient-to-br from-violet-500/10 via-fuchsia-500/5 to-pink-500/10 border border-violet-500/20 shadow-sm"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-lg bg-violet-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <Sparkles className="w-4 h-4 text-violet-600 dark:text-violet-300" />
                        </div>
                        <div>
                          {profile.personality?.type && (
                            <h3 className="text-base font-bold text-[var(--color-foreground)] mb-1.5">
                              {profile.personality.type}
                            </h3>
                          )}
                          <p className="text-sm text-[var(--color-foreground)] opacity-80 leading-relaxed">{profile.summary}</p>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* Personality */}
                  {profile.personality && (
                    <SectionCard icon={Brain} title="Personality" gradient="from-purple-500/10 to-transparent" index={0}>
                      <div className="space-y-4">
                        <div>
                          <p className="text-xs text-white/40 uppercase tracking-wider mb-2">Traits</p>
                          <div className="flex flex-wrap gap-2">
                            {profile.personality.traits?.map((trait) => (
                              <TagPill key={trait} text={trait} color="bg-purple-500/10 text-purple-300 border-purple-500/20" />
                            ))}
                          </div>
                        </div>
                        {profile.personality.workStyle && (
                          <div>
                            <p className="text-xs text-white/40 uppercase tracking-wider mb-1">Work Style</p>
                            <p className="text-sm text-white/70">{profile.personality.workStyle}</p>
                          </div>
                        )}
                        {profile.personality.decisionMaking && (
                          <div>
                            <p className="text-xs text-white/40 uppercase tracking-wider mb-1">Decision Making</p>
                            <p className="text-sm text-white/70">{profile.personality.decisionMaking}</p>
                          </div>
                        )}
                      </div>
                    </SectionCard>
                  )}

                  {/* Interests */}
                  {profile.interests && (
                    <SectionCard icon={Heart} title="Interests" gradient="from-pink-500/10 to-transparent" index={1}>
                      <div className="space-y-4">
                        {profile.interests.primary?.length > 0 && (
                          <div>
                            <p className="text-xs text-white/40 uppercase tracking-wider mb-2">Primary</p>
                            <div className="flex flex-wrap gap-2">
                              {profile.interests.primary.map((item) => (
                                <TagPill key={item} text={item} color="bg-pink-500/10 text-pink-300 border-pink-500/20" />
                              ))}
                            </div>
                          </div>
                        )}
                        {profile.interests.secondary?.length > 0 && (
                          <div>
                            <p className="text-xs text-white/40 uppercase tracking-wider mb-2">Secondary</p>
                            <div className="flex flex-wrap gap-2">
                              {profile.interests.secondary.map((item) => (
                                <TagPill key={item} text={item} color="bg-rose-500/10 text-rose-300 border-rose-500/20" />
                              ))}
                            </div>
                          </div>
                        )}
                        {profile.interests.activities?.length > 0 && (
                          <div>
                            <p className="text-xs text-white/40 uppercase tracking-wider mb-2">Enjoyed Activities</p>
                            <div className="flex flex-wrap gap-2">
                              {profile.interests.activities.map((item) => (
                                <TagPill key={item} text={item} color="bg-fuchsia-500/10 text-fuchsia-300 border-fuchsia-500/20" />
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </SectionCard>
                  )}

                  {/* Strengths */}
                  {profile.strengths && (
                    <SectionCard icon={Zap} title="Strengths & Skills" gradient="from-amber-500/10 to-transparent" index={2}>
                      <div className="space-y-4">
                        {profile.strengths.core?.length > 0 && (
                          <div>
                            <p className="text-xs text-white/40 uppercase tracking-wider mb-2">Core Strengths</p>
                            <div className="flex flex-wrap gap-2">
                              {profile.strengths.core.map((item) => (
                                <TagPill key={item} text={item} color="bg-amber-500/10 text-amber-300 border-amber-500/20" />
                              ))}
                            </div>
                          </div>
                        )}
                        {profile.strengths.soft_skills?.length > 0 && (
                          <div>
                            <p className="text-xs text-white/40 uppercase tracking-wider mb-2">Soft Skills</p>
                            <div className="flex flex-wrap gap-2">
                              {profile.strengths.soft_skills.map((item) => (
                                <TagPill key={item} text={item} color="bg-yellow-500/10 text-yellow-300 border-yellow-500/20" />
                              ))}
                            </div>
                          </div>
                        )}
                        {profile.strengths.hard_skills?.length > 0 && (
                          <div>
                            <p className="text-xs text-white/40 uppercase tracking-wider mb-2">Technical Skills</p>
                            <div className="flex flex-wrap gap-2">
                              {profile.strengths.hard_skills.map((item) => (
                                <TagPill key={item} text={item} color="bg-orange-500/10 text-orange-300 border-orange-500/20" />
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </SectionCard>
                  )}

                  {/* Values & Motivators */}
                  {profile.values && (
                    <SectionCard icon={Target} title="Values & Motivators" gradient="from-emerald-500/10 to-transparent" index={3}>
                      <div className="space-y-4">
                        {profile.values.career_values?.length > 0 && (
                          <div>
                            <p className="text-xs text-white/40 uppercase tracking-wider mb-2">Career Values</p>
                            <div className="flex flex-wrap gap-2">
                              {profile.values.career_values.map((item) => (
                                <TagPill key={item} text={item} color="bg-emerald-500/10 text-emerald-300 border-emerald-500/20" />
                              ))}
                            </div>
                          </div>
                        )}
                        {profile.values.life_priorities?.length > 0 && (
                          <div>
                            <p className="text-xs text-white/40 uppercase tracking-wider mb-2">Life Priorities</p>
                            <div className="flex flex-wrap gap-2">
                              {profile.values.life_priorities.map((item) => (
                                <TagPill key={item} text={item} color="bg-teal-500/10 text-teal-300 border-teal-500/20" />
                              ))}
                            </div>
                          </div>
                        )}
                        {profile.values.motivators?.length > 0 && (
                          <div>
                            <p className="text-xs text-white/40 uppercase tracking-wider mb-2">Motivators</p>
                            <div className="flex flex-wrap gap-2">
                              {profile.values.motivators.map((item) => (
                                <TagPill key={item} text={item} color="bg-green-500/10 text-green-300 border-green-500/20" />
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </SectionCard>
                  )}

                  {/* Work Environment */}
                  {profile.environment && (
                    <SectionCard icon={Briefcase} title="Ideal Environment" gradient="from-cyan-500/10 to-transparent" index={4}>
                      <div className="space-y-3">
                        {profile.environment.preferred_setting && (
                          <div className="flex items-start gap-3">
                            <span className="text-xs text-white/40 w-24 flex-shrink-0 pt-0.5">Setting</span>
                            <span className="text-sm text-white/80">{profile.environment.preferred_setting}</span>
                          </div>
                        )}
                        {profile.environment.team_preference && (
                          <div className="flex items-start gap-3">
                            <span className="text-xs text-white/40 w-24 flex-shrink-0 pt-0.5">Team Size</span>
                            <span className="text-sm text-white/80">{profile.environment.team_preference}</span>
                          </div>
                        )}
                        {profile.environment.pace && (
                          <div className="flex items-start gap-3">
                            <span className="text-xs text-white/40 w-24 flex-shrink-0 pt-0.5">Pace</span>
                            <span className="text-sm text-white/80">{profile.environment.pace}</span>
                          </div>
                        )}
                      </div>
                    </SectionCard>
                  )}

                  {/* Growth Areas */}
                  {profile.growth && (
                    <SectionCard icon={TrendingUp} title="Growth & Development" gradient="from-sky-500/10 to-transparent" index={5}>
                      <div className="space-y-4">
                        {profile.growth.learning_style && (
                          <div>
                            <p className="text-xs text-[var(--color-muted)] uppercase tracking-wider mb-1">Learning Style</p>
                            <p className="text-sm text-[var(--color-foreground)] opacity-80">{profile.growth.learning_style}</p>
                          </div>
                        )}
                        {profile.growth.areas_to_develop?.length > 0 && (
                          <div>
                            <p className="text-xs text-[var(--color-muted)] uppercase tracking-wider mb-2">Areas to Develop</p>
                            <div className="flex flex-wrap gap-2">
                              {profile.growth.areas_to_develop.map((item) => (
                                <TagPill key={item} text={item} color="bg-sky-500/10 text-sky-600 dark:text-sky-300 border-sky-500/20" />
                              ))}
                            </div>
                          </div>
                        )}
                        {profile.growth.potential_challenges?.length > 0 && (
                          <div>
                            <p className="text-xs text-[var(--color-muted)] uppercase tracking-wider mb-2">Potential Challenges</p>
                            <div className="flex flex-wrap gap-2">
                              {profile.growth.potential_challenges.map((item) => (
                                <TagPill key={item} text={item} color="bg-blue-500/10 text-blue-600 dark:text-blue-300 border-blue-500/20" />
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </SectionCard>
                  )}

                  {/* Answer count indicator */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.8 }}
                    className="text-center py-4 text-xs text-[var(--color-muted)]"
                  >
                    Profile built from {answersCount} answer{answersCount !== 1 ? 's' : ''} • Updates as you answer more
                  </motion.div>
                </>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default UserProfilePanel;
