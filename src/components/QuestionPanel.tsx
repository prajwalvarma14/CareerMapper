import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import { Sparkles, ChevronRight, Loader2, MessageCircle, CheckCircle2, Edit3 } from 'lucide-react';
import type { Question, Answer } from '../types';

interface QuestionPanelProps {
  currentQuestion: Question | null;
  answers: Answer[];
  onAnswer: (answer: string) => void;
  isLoading: boolean;
  onStartSession: (name: string, status: string) => void;
  sessionStarted: boolean;
}

const QuestionPanel = ({
  currentQuestion,
  answers,
  onAnswer,
  isLoading,
  onStartSession,
  sessionStarted,
}: QuestionPanelProps) => {
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
  const [customAnswer, setCustomAnswer] = useState('');
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [name, setName] = useState('');
  const [status, setStatus] = useState('');

  useEffect(() => {
    setSelectedOptions([]);
    setCustomAnswer('');
    setShowCustomInput(false);
  }, [currentQuestion]);

  const handleSubmit = () => {
    const answer = showCustomInput ? customAnswer : selectedOptions.join(', ');
    if (answer) {
      onAnswer(answer);
    }
  };

  const handleStartSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (name && status) {
      onStartSession(name, status);
    }
  };

  const statusOptions = [
    'High School Student',
    'College Student',
    'Recent Graduate',
    'Working Professional',
    'Career Changer',
    'Other',
  ];

  if (!sessionStarted) {
    return (
      <motion.div
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        className="h-full flex flex-col"
      >
        <div className="p-6 border-b border-[var(--color-panel-border)]">
          <motion.div
            className="flex items-center gap-3"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <motion.div
              className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-md"
              whileHover={{ scale: 1.1, rotate: 5 }}
              whileTap={{ scale: 0.95 }}
            >
              <Sparkles className="w-6 h-6 text-white" />
            </motion.div>
            <div>
              <h2 className="text-xl font-bold text-[var(--color-foreground)]">Career Compass</h2>
              <p className="text-sm text-[var(--color-muted)]">AI-Powered Guidance</p>
            </div>
          </motion.div>
        </div>

        <div className="flex-1 p-6 overflow-y-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <h3 className="text-2xl font-bold text-[var(--color-foreground)] mb-2">Welcome! 👋</h3>
            <p className="text-[var(--color-muted)] mb-8">
              Let's start your career exploration journey. Tell us a bit about yourself.
            </p>

            <form onSubmit={handleStartSession} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-[var(--color-foreground)] mb-2">
                  What's your name?
                </label>
                <motion.input
                  whileFocus={{ scale: 1.02 }}
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-[var(--color-background)] border border-[var(--color-panel-border)] text-[var(--color-foreground)] placeholder-[var(--color-muted)] focus:outline-none focus:border-indigo-500/50 focus:ring-2 focus:ring-indigo-500/20 transition-all shadow-inner"
                  placeholder="Enter your name"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-[var(--color-foreground)] mb-2">
                  Where are you currently?
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {statusOptions.map((option, index) => (
                    <motion.button
                      key={option}
                      type="button"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4 + index * 0.05 }}
                      whileHover={{ scale: 1.03, y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setStatus(option)}
                      className={`px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                        status === option
                          ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg shadow-indigo-500/25 border border-transparent'
                          : 'bg-[var(--color-background)] text-[var(--color-foreground)] hover:bg-[var(--color-panel-border)] border border-[var(--color-panel-border)]'
                      }`}
                    >
                      {option}
                    </motion.button>
                  ))}
                </div>
              </div>

              <motion.button
                type="submit"
                disabled={!name || !status}
                whileHover={{ scale: 1.02, y: -2 }}
                whileTap={{ scale: 0.98 }}
                className="w-full py-4 rounded-xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white font-semibold shadow-lg shadow-indigo-500/25 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 group"
              >
                <span>Begin Your Journey</span>
                <motion.div
                  animate={{ x: [0, 5, 0] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                >
                  <ChevronRight className="w-5 h-5" />
                </motion.div>
              </motion.button>
            </form>
          </motion.div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="h-full flex flex-col"
    >
      {/* Header */}
      <div className="p-6 border-b border-[var(--color-panel-border)]">
        <motion.div
          className="flex items-center gap-3"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <motion.div
            className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-md"
            animate={{ rotate: [0, 5, -5, 0] }}
            transition={{ repeat: Infinity, duration: 4 }}
          >
            <MessageCircle className="w-5 h-5 text-white" />
          </motion.div>
          <div>
            <h2 className="text-lg font-bold text-[var(--color-foreground)]">Questions</h2>
            <p className="text-xs text-[var(--color-muted)]">{answers.length} answered</p>
          </div>
        </motion.div>
      </div>

      {/* Answers History */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        <AnimatePresence mode="popLayout">
          {answers.map((answer, index) => (
            <motion.div
              key={answer.questionId}
              initial={{ opacity: 0, x: -20, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 20, scale: 0.9 }}
              transition={{ delay: index * 0.05 }}
              className="p-4 rounded-xl bg-[var(--color-background)] border border-[var(--color-panel-border)] shadow-sm"
            >
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-[var(--color-muted)] mb-1 truncate">{answer.question}</p>
                  <p className="text-sm text-[var(--color-foreground)] font-medium">{answer.answer}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Current Question */}
        <AnimatePresence mode="wait">
          {isLoading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="p-6 rounded-2xl bg-indigo-500/5 dark:bg-indigo-500/10 border border-indigo-500/20 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                >
                  <Loader2 className="w-6 h-6 text-indigo-500" />
                </motion.div>
                <p className="text-[var(--color-foreground)]">Thinking of the next question...</p>
              </div>
            </motion.div>
          ) : currentQuestion ? (
            <motion.div
              key={currentQuestion.id}
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -30, scale: 0.95 }}
              className="p-6 rounded-2xl bg-indigo-500/5 dark:bg-indigo-500/10 border border-indigo-500/20 shadow-sm"
            >
              <motion.div
                className="inline-block px-3 py-1 rounded-full bg-indigo-500/10 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 text-xs font-bold uppercase tracking-wider mb-3 border border-indigo-500/20"
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 }}
              >
                {currentQuestion.category}
              </motion.div>
              
              <motion.h3
                className="text-lg font-semibold text-[var(--color-foreground)] mb-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.1 }}
              >
                {currentQuestion.question}
              </motion.h3>

              <div className="space-y-2 mb-4">
                {currentQuestion.options.map((option, index) => (
                  <motion.button
                    key={option}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 + index * 0.05 }}
                    whileHover={{ scale: 1.02, x: 5 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      setSelectedOptions(prev => 
                        prev.includes(option) 
                          ? prev.filter(o => o !== option)
                          : [...prev, option]
                      );
                      setShowCustomInput(false);
                    }}
                    className={`w-full p-3 rounded-xl text-left text-sm transition-all border ${
                      selectedOptions.includes(option) && !showCustomInput
                        ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-md border-transparent'
                        : 'bg-[var(--color-background)] text-[var(--color-foreground)] hover:bg-[var(--color-panel-border)] border-[var(--color-panel-border)]'
                    }`}
                  >
                    {option}
                  </motion.button>
                ))}

                {currentQuestion.allowCustom && (
                  <motion.button
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 }}
                    whileHover={{ scale: 1.02, x: 5 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      setShowCustomInput(true);
                      setSelectedOptions([]);
                    }}
                    className={`w-full p-3 rounded-xl text-left text-sm flex items-center gap-2 transition-all border ${
                      showCustomInput
                        ? 'bg-gradient-to-r from-pink-500 to-rose-600 text-white shadow-md border-transparent'
                        : 'bg-[var(--color-background)] text-[var(--color-foreground)] hover:bg-[var(--color-panel-border)] border-[var(--color-panel-border)]'
                    }`}
                  >
                    <Edit3 className="w-4 h-4" />
                    <span>Custom answer</span>
                  </motion.button>
                )}
              </div>

              <AnimatePresence>
                {showCustomInput && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mb-4"
                  >
                    <textarea
                      value={customAnswer}
                      onChange={(e) => setCustomAnswer(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-[var(--color-background)] border border-[var(--color-panel-border)] text-[var(--color-foreground)] placeholder-[var(--color-muted)] focus:outline-none focus:border-pink-500/50 focus:ring-2 focus:ring-pink-500/20 transition-all resize-none shadow-inner"
                      placeholder="Type your answer..."
                      rows={3}
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleSubmit}
                disabled={selectedOptions.length === 0 && !customAnswer}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-medium shadow-lg shadow-indigo-500/25 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <span>Continue</span>
                <ChevronRight className="w-4 h-4" />
              </motion.button>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default QuestionPanel;
