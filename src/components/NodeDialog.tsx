import { useState } from 'react';
import { motion } from 'framer-motion';
import { X, Expand, Edit3, MessageCircleQuestion, Loader2, Send, Lightbulb, BookOpen, HelpCircle, Bookmark, Check } from 'lucide-react';
import type { NodeDialogData } from '../types';

interface NodeDialogProps {
  data: NodeDialogData;
  onClose: () => void;
  onSubmit: (action: string, value: string) => Promise<any>;
  onSaveNote?: (question: string, answer: string, nodeTitle: string, tips?: string[], resources?: string[]) => Promise<void>;
}

const NodeDialog = ({ data, onClose, onSubmit, onSaveNote }: NodeDialogProps) => {
  const [inputValue, setInputValue] = useState(data.type === 'edit' ? data.node.title : '');
  const [isLoading, setIsLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState<any>(null);
  const [chatHistory, setChatHistory] = useState<Array<{ type: 'user' | 'ai'; content: string; tips?: string[]; resources?: string[] }>>([]);
  const [savedNotesSet, setSavedNotesSet] = useState<Set<number>>(new Set());
  const [isSavingNote, setIsSavingNote] = useState<number | null>(null);

  const handleSaveNote = async (index: number, answer: string, tips?: string[], resources?: string[]) => {
    if (!onSaveNote || savedNotesSet.has(index)) return;
    
    // Find the preceding user question
    const question = chatHistory[index - 1]?.content || 'Question about ' + data.node.title;
    
    setIsSavingNote(index);
    try {
      await onSaveNote(question, answer, data.node.title, tips, resources);
      setSavedNotesSet(prev => new Set(prev).add(index));
    } catch (err) {
      console.error('Failed to save note:', err);
    } finally {
      setIsSavingNote(null);
    }
  };

  const handleSubmit = async () => {
    if (data.type === 'expand') {
      setIsLoading(true);
      await onSubmit('expand', '');
      setIsLoading(false);
      onClose();
    } else if (data.type === 'edit') {
      if (inputValue.trim() && inputValue !== data.node.title) {
        setIsLoading(true);
        await onSubmit('edit', inputValue);
        setIsLoading(false);
        onClose();
      }
    } else if (data.type === 'ask') {
      if (inputValue.trim()) {
        setIsLoading(true);
        setChatHistory((prev) => [...prev, { type: 'user', content: inputValue }]);
        const response = await onSubmit('ask', inputValue);
        if (response) {
          setAiResponse(response);
          setChatHistory((prev) => [...prev, { 
            type: 'ai', 
            content: response.answer || JSON.stringify(response),
            tips: response.tips,
            resources: response.resources
          }]);
        }
        setInputValue('');
        setIsLoading(false);
      }
    }
  };

  const getIcon = () => {
    switch (data.type) {
      case 'expand':
        return <Expand className="w-5 h-5" />;
      case 'edit':
        return <Edit3 className="w-5 h-5" />;
      case 'ask':
        return <MessageCircleQuestion className="w-5 h-5" />;
    }
  };

  const getTitle = () => {
    switch (data.type) {
      case 'expand':
        return 'Expand Career Path';
      case 'edit':
        return 'Edit Career Path';
      case 'ask':
        return 'Ask About This Path';
    }
  };

  const getGradient = () => {
    switch (data.type) {
      case 'expand':
        return 'from-indigo-500 to-purple-600';
      case 'edit':
        return 'from-amber-500 to-orange-600';
      case 'ask':
        return 'from-pink-500 to-rose-600';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg max-h-[80vh] overflow-hidden rounded-3xl bg-[var(--color-panel)] border border-[var(--color-panel-border)] shadow-2xl"
      >
        {/* Header */}
        <div className={`p-6 bg-gradient-to-r ${getGradient()}`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-white">
                {getIcon()}
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">{getTitle()}</h3>
                <p className="text-sm text-white/90">{data.node.title}</p>
              </div>
            </div>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={onClose}
              className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center text-white hover:bg-white/30 transition-colors shadow-sm"
            >
              <X className="w-4 h-4" />
            </motion.button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[50vh]">
          {data.type === 'expand' && (
            <div className="text-center">
              <motion.div
                className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-indigo-500/20 flex items-center justify-center"
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ repeat: Infinity, duration: 2 }}
              >
                <Expand className="w-10 h-10 text-indigo-500" />
              </motion.div>
              <p className="text-[var(--color-foreground)] opacity-80 mb-4">
                This will generate more detailed sub-paths and opportunities for:
              </p>
              <div className="p-4 rounded-xl bg-[var(--color-background)] border border-[var(--color-panel-border)] shadow-inner">
                <h4 className="text-[var(--color-foreground)] font-semibold">{data.node.title}</h4>
                <p className="text-[var(--color-muted)] text-sm mt-1">{data.node.description}</p>
              </div>
            </div>
          )}

          {data.type === 'edit' && (
            <div>
              <p className="text-[var(--color-foreground)] opacity-80 mb-4">
                Edit this career path to explore different options. The AI will regenerate paths based on your changes.
              </p>
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-[var(--color-background)] border border-[var(--color-panel-border)] text-[var(--color-foreground)] placeholder-[var(--color-muted)] focus:outline-none focus:border-amber-500/50 focus:ring-2 focus:ring-amber-500/20 transition-all shadow-inner"
                placeholder="Enter new path name..."
              />
              <p className="text-[var(--color-muted)] text-sm mt-2">
                Example: Change "PCM" to "PCMB" to see biology-related career options
              </p>
            </div>
          )}

          {data.type === 'ask' && (
            <div>
              {/* Chat History */}
              {chatHistory.length > 0 && (
                <div className="space-y-3 mb-4">
                  {chatHistory.map((msg, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`p-3 rounded-xl shadow-sm ${msg.type === 'user' ? 'bg-pink-500/10 dark:bg-pink-500/20 ml-8 border border-pink-500/20' : 'bg-[var(--color-background)] border border-[var(--color-panel-border)] mr-8'}`}
                    >
                      <p className="text-[var(--color-foreground)] opacity-90 text-sm">{msg.content}</p>
                      {msg.type === 'ai' && onSaveNote && (
                        <div className="mt-2 flex justify-end">
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleSaveNote(index, msg.content, msg.tips, msg.resources)}
                            disabled={savedNotesSet.has(index) || isSavingNote === index}
                            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                              savedNotesSet.has(index)
                                ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                                : 'bg-[var(--color-panel)] border border-[var(--color-primary)] text-[var(--color-primary)] hover:bg-[var(--color-primary)]/10'
                            }`}
                          >
                            {isSavingNote === index ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : savedNotesSet.has(index) ? (
                              <Check className="w-3.5 h-3.5" />
                            ) : (
                              <Bookmark className="w-3.5 h-3.5" />
                            )}
                            {savedNotesSet.has(index) ? 'Saved' : 'Note It'}
                          </motion.button>
                        </div>
                      )}
                    </motion.div>
                  ))}
                </div>
              )}

              {/* AI Response Details */}
              {aiResponse && (
                <div className="space-y-3 mb-4">
                  {aiResponse.tips && aiResponse.tips.length > 0 && (
                    <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
                      <div className="flex items-center gap-2 mb-2">
                        <Lightbulb className="w-4 h-4 text-emerald-500" />
                        <span className="text-emerald-600 dark:text-emerald-400 text-sm font-medium">Tips</span>
                      </div>
                      <ul className="space-y-1">
                        {aiResponse.tips.map((tip: string, i: number) => (
                          <li key={i} className="text-[var(--color-foreground)] opacity-80 text-sm">• {tip}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {aiResponse.resources && aiResponse.resources.length > 0 && (
                    <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20">
                      <div className="flex items-center gap-2 mb-2">
                        <BookOpen className="w-4 h-4 text-blue-500" />
                        <span className="text-blue-600 dark:text-blue-400 text-sm font-medium">Resources</span>
                      </div>
                      <ul className="space-y-1">
                        {aiResponse.resources.map((resource: string, i: number) => (
                          <li key={i} className="text-[var(--color-foreground)] opacity-80 text-sm">• {resource}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {aiResponse.relatedQuestions && aiResponse.relatedQuestions.length > 0 && (
                    <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20">
                      <div className="flex items-center gap-2 mb-2">
                        <HelpCircle className="w-4 h-4 text-purple-500" />
                        <span className="text-purple-600 dark:text-purple-400 text-sm font-medium">You might also ask</span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {aiResponse.relatedQuestions.map((q: string, i: number) => (
                          <button
                            key={i}
                            onClick={() => setInputValue(q)}
                            className="px-3 py-1 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-300 border border-purple-500/20 text-xs hover:bg-purple-500/20 transition-colors"
                          >
                            {q}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Input */}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                  className="flex-1 px-4 py-3 rounded-xl bg-[var(--color-background)] border border-[var(--color-panel-border)] text-[var(--color-foreground)] placeholder-[var(--color-muted)] focus:outline-none focus:border-pink-500/50 focus:ring-2 focus:ring-pink-500/20 transition-all shadow-inner"
                  placeholder="Ask anything about this career path..."
                />
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={handleSubmit}
                  disabled={isLoading || !inputValue.trim()}
                  className="px-4 rounded-xl bg-gradient-to-r from-pink-500 to-rose-600 text-white disabled:opacity-50"
                >
                  {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                </motion.button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        {data.type !== 'ask' && (
          <div className="p-6 border-t border-[var(--color-panel-border)] bg-[var(--color-background)]">
            <div className="flex gap-3">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={onClose}
                className="flex-1 py-3 rounded-xl bg-[var(--color-panel)] border border-[var(--color-panel-border)] text-[var(--color-foreground)] opacity-80 font-medium hover:bg-[var(--color-panel-border)] transition-colors shadow-sm"
              >
                Cancel
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleSubmit}
                disabled={isLoading || (data.type === 'edit' && !inputValue.trim())}
                className={`flex-1 py-3 rounded-xl bg-gradient-to-r ${getGradient()} text-white font-medium shadow-lg disabled:opacity-50 flex items-center justify-center gap-2`}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    {getIcon()}
                    <span>{data.type === 'expand' ? 'Generate Paths' : 'Update Path'}</span>
                  </>
                )}
              </motion.button>
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};

export default NodeDialog;
