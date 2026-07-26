import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, X, MapPin, Clock, DollarSign, Star, ExternalLink, ChevronDown, Loader2, AlertCircle, Brain } from 'lucide-react';
import { supabase as careerSupabase } from '@/lib/supabase';

interface Session {
  id: number;
  user_name: string;
  current_status: string;
  answers: Record<string, any>;
  mind_map_data: any;
  created_at: string;
}

interface JobSuggestion {
  job_id: string;
  title: string;
  company: string;
  match_score: number;
  reason: string;
  location?: string;
  type?: string;
  salary?: string;
  tags?: string[];
  remote?: boolean;
  job_link?: string;
  source_name?: string;
  rating?: number;
}

interface SuggestionsResponse {
  suggestions: JobSuggestion[];
  summary: string;
  tips: string[];
  message?: string;
}

export default function AiSuggestionsPanel({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [selectedSessionId, setSelectedSessionId] = useState<number | null>(null);
  const [isLoadingSessions, setIsLoadingSessions] = useState(false);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState<SuggestionsResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showSessionPicker, setShowSessionPicker] = useState(false);

  // Fetch sessions from Career Mapper's Supabase on mount
  useEffect(() => {
    if (isOpen) {
      fetchSessions();
    }
  }, [isOpen]);

  const fetchSessions = async () => {
    setIsLoadingSessions(true);
    try {
      const { data: { user } } = await careerSupabase.auth.getUser();
      let query = careerSupabase
        .from('career_sessions')
        .select('*')
        .order('created_at', { ascending: false });

      if (user) {
        query = query.eq('user_id', user.id);
      }

      const { data, error } = await query;
      if (error) throw error;
      setSessions(data || []);
    } catch (err: any) {
      console.error('Error fetching sessions:', err);
      setError('Could not load Career Mapper sessions.');
    } finally {
      setIsLoadingSessions(false);
    }
  };

  const handleGetSuggestions = async () => {
    if (!selectedSessionId) {
      setError('Please select a Career Mapper session first to get AI job suggestions.');
      return;
    }

    setIsLoadingSuggestions(true);
    setError(null);
    setSuggestions(null);

    try {
      // Fetch the full session data client-side (where auth/RLS works)
      const selectedSession = sessions.find(s => s.id === selectedSessionId);
      if (!selectedSession) {
        throw new Error('Selected session not found.');
      }

      const response = await fetch('/api/job-suggestions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ session_data: selectedSession }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to get suggestions');
      }

      setSuggestions(data);
    } catch (err: any) {
      console.error('Suggestion error:', err);
      setError(err.message || 'Something went wrong while getting AI suggestions.');
    } finally {
      setIsLoadingSuggestions(false);
    }
  };

  const selectedSession = sessions.find(s => s.id === selectedSessionId);

  const getScoreColor = (score: number) => {
    if (score >= 85) return '#10b981';
    if (score >= 70) return '#6366f1';
    if (score >= 55) return '#f59e0b';
    return '#64748b';
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, y: 40, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.9, y: 40, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-3xl overflow-hidden flex flex-col"
            style={{
              background: 'var(--color-background)',
              border: '1px solid var(--color-panel-border)',
              maxHeight: '85vh',
            }}
          >
            {/* Header */}
            <div className="p-6 pb-4 flex items-center justify-between shrink-0"
              style={{ borderBottom: '1px solid var(--color-panel-border)' }}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: 'linear-gradient(135deg, #7c3aed, #6366f1)' }}
                >
                  <Brain className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-[var(--color-foreground)] uppercase tracking-wide">AI Job Suggestions</h2>
                  <p className="text-xs text-[var(--color-muted)] uppercase tracking-wider">Powered by your Career Mapper data</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-full hover:bg-[var(--color-panel)] transition-colors"
              >
                <X size={18} className="text-[var(--color-muted)]" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 overflow-y-auto flex-1" style={{ scrollbarWidth: 'thin' }}>
              {/* Session Picker */}
              <div className="mb-5">
                <p className="text-xs font-bold text-[var(--color-muted)] mb-2 uppercase tracking-widest">Select Career Mapper Session</p>
                <div className="relative">
                  <button
                    onClick={() => setShowSessionPicker(!showSessionPicker)}
                    className="w-full flex items-center justify-between px-4 py-3 rounded-2xl text-sm font-medium transition-all"
                    style={{
                      background: 'var(--color-panel)',
                      border: '1px solid var(--color-panel-border)',
                      color: selectedSession ? 'var(--color-foreground)' : 'var(--color-muted)',
                    }}
                  >
                    <span className="uppercase tracking-wider text-xs">
                      {isLoadingSessions
                        ? 'Loading sessions...'
                        : selectedSession
                          ? `${selectedSession.user_name || 'Session'} — ${selectedSession.current_status || 'No status'}`
                          : 'Select a session...'}
                    </span>
                    <ChevronDown size={14} className={`transition-transform ${showSessionPicker ? 'rotate-180' : ''}`} />
                  </button>

                  <AnimatePresence>
                    {showSessionPicker && (
                      <motion.div
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        className="absolute top-full mt-2 w-full rounded-2xl shadow-2xl z-50 overflow-hidden"
                        style={{
                          background: 'var(--color-background)',
                          border: '1px solid var(--color-panel-border)',
                          maxHeight: '200px',
                          overflowY: 'auto',
                        }}
                      >
                        {sessions.length === 0 ? (
                          <div className="p-4 text-center">
                            <p className="text-xs text-[var(--color-muted)] uppercase tracking-wider">
                              {isLoadingSessions ? 'Loading...' : 'No sessions found. Start a session in Career Mapper first.'}
                            </p>
                          </div>
                        ) : (
                          sessions.map((s) => (
                            <button
                              key={s.id}
                              onClick={() => {
                                setSelectedSessionId(s.id);
                                setShowSessionPicker(false);
                                setError(null);
                                setSuggestions(null);
                              }}
                              className="w-full text-left px-4 py-3 transition-all hover:bg-[rgba(99,102,241,0.1)] flex items-center justify-between"
                              style={{
                                borderBottom: '1px solid var(--color-panel-border)',
                                background: selectedSessionId === s.id ? 'rgba(99,102,241,0.15)' : 'transparent',
                              }}
                            >
                              <div>
                                <p className="text-xs font-bold text-[var(--color-foreground)] uppercase tracking-wider">
                                  {s.user_name || 'Unnamed Session'}
                                </p>
                                <p className="text-[10px] text-[var(--color-muted)] uppercase tracking-wider mt-0.5">
                                  {s.current_status || 'No status'} · {new Date(s.created_at).toLocaleDateString()}
                                </p>
                              </div>
                              {selectedSessionId === s.id && (
                                <div className="w-2 h-2 rounded-full bg-[var(--color-primary-light)]" />
                              )}
                            </button>
                          ))
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Get Suggestions Button */}
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleGetSuggestions}
                disabled={isLoadingSuggestions}
                className="w-full py-3.5 rounded-2xl font-bold uppercase tracking-wider text-white text-sm flex items-center justify-center gap-2 mb-6 disabled:opacity-60"
                style={{ background: 'linear-gradient(135deg, #7c3aed, #6366f1)' }}
              >
                {isLoadingSuggestions ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Analyzing your profile...
                  </>
                ) : (
                  <>
                    <Sparkles size={16} />
                    Get AI Suggestions
                  </>
                )}
              </motion.button>

              {/* Error */}
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mb-5 p-4 rounded-2xl flex items-start gap-3"
                  style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)' }}
                >
                  <AlertCircle size={16} className="text-red-400 mt-0.5 shrink-0" />
                  <p className="text-xs text-red-300 uppercase tracking-wider font-medium">{error}</p>
                </motion.div>
              )}

              {/* Loading Animation */}
              {isLoadingSuggestions && (
                <div className="flex flex-col items-center py-12 gap-4">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                  >
                    <Brain size={40} className="text-purple-500" />
                  </motion.div>
                  <p className="text-xs text-[var(--color-muted)] uppercase tracking-widest font-bold">
                    AI is analyzing your career data...
                  </p>
                  <div className="w-48 h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--color-panel)' }}>
                    <motion.div
                      className="h-full rounded-full"
                      style={{ background: 'linear-gradient(90deg, #7c3aed, #6366f1, #a855f7)' }}
                      animate={{ x: ['-100%', '100%'] }}
                      transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                    />
                  </div>
                </div>
              )}

              {/* Results */}
              {suggestions && !isLoadingSuggestions && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  {/* Summary */}
                  {suggestions.summary && (
                    <div className="mb-5 p-4 rounded-2xl"
                      style={{ background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.15)' }}
                    >
                      <p className="text-xs text-[var(--color-primary-light)] uppercase tracking-widest font-bold mb-1">Profile Summary</p>
                      <p className="text-sm text-[var(--color-foreground)] leading-relaxed">{suggestions.summary}</p>
                    </div>
                  )}

                  {/* Tips */}
                  {suggestions.tips && suggestions.tips.length > 0 && (
                    <div className="mb-5 p-4 rounded-2xl"
                      style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.15)' }}
                    >
                      <p className="text-xs text-emerald-400 uppercase tracking-widest font-bold mb-2">AI Tips</p>
                      <ul className="space-y-1.5">
                        {suggestions.tips.map((tip, i) => (
                          <li key={i} className="flex items-start gap-2 text-xs text-[var(--color-foreground)]">
                            <span className="text-emerald-400 mt-0.5 shrink-0">✦</span>
                            <span>{tip}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Job Suggestions */}
                  {suggestions.suggestions && suggestions.suggestions.length > 0 ? (
                    <div>
                      <p className="text-xs text-[var(--color-muted)] uppercase tracking-widest font-bold mb-3">
                        {suggestions.suggestions.length} Matching Jobs Found
                      </p>
                      <div className="space-y-3">
                        {suggestions.suggestions.map((job, i) => (
                          <motion.div
                            key={job.job_id || i}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.08 }}
                            className="p-4 rounded-2xl transition-all hover:scale-[1.01]"
                            style={{
                              background: 'var(--color-panel)',
                              border: '1px solid var(--color-panel-border)',
                            }}
                          >
                            <div className="flex items-start justify-between mb-2">
                              <div className="flex-1">
                                <h4 className="text-sm font-bold text-[var(--color-foreground)] uppercase tracking-wide">{job.title}</h4>
                                <p className="text-[10px] text-[var(--color-muted)] uppercase tracking-widest mt-0.5">{job.company}</p>
                              </div>
                              <div className="flex items-center gap-1 px-2 py-1 rounded-lg" style={{ background: `${getScoreColor(job.match_score)}20` }}>
                                <span className="text-xs font-black" style={{ color: getScoreColor(job.match_score) }}>
                                  {job.match_score}%
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center gap-3 text-[10px] text-[var(--color-muted)] mb-2 flex-wrap uppercase tracking-wider">
                              {job.location && <span className="flex items-center gap-0.5"><MapPin size={9} />{job.location}</span>}
                              {job.type && <span className="flex items-center gap-0.5"><Clock size={9} />{job.type}</span>}
                              {job.salary && <span className="flex items-center gap-0.5"><DollarSign size={9} />{job.salary}</span>}
                              {job.rating && <span className="flex items-center gap-0.5"><Star size={9} className="text-amber-400 fill-amber-400" />{job.rating}</span>}
                            </div>

                            <p className="text-xs text-[var(--color-foreground)] leading-relaxed mb-3 opacity-80">{job.reason}</p>

                            {job.tags && job.tags.length > 0 && (
                              <div className="flex gap-1.5 flex-wrap mb-3">
                                {job.tags.slice(0, 4).map((tag: string) => (
                                  <span key={tag} className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider text-[var(--color-primary-light)]"
                                    style={{ background: 'rgba(99,102,241,0.12)' }}
                                  >
                                    {tag}
                                  </span>
                                ))}
                              </div>
                            )}

                            {job.job_link && (
                              <a
                                href={job.job_link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-[var(--color-primary-light)] hover:underline"
                              >
                                Apply Now <ExternalLink size={10} />
                              </a>
                            )}
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-xs text-[var(--color-muted)] uppercase tracking-wider">No matching jobs found for your profile right now.</p>
                    </div>
                  )}
                </motion.div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
