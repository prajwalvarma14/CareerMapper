import { motion, AnimatePresence } from 'framer-motion';
import { X, Bookmark, Loader2, HelpCircle, MessageSquare, Trash2, Lightbulb, Link } from 'lucide-react';
import type { SessionNote } from '../types';

interface SavedNotesPanelProps {
  isOpen: boolean;
  onClose: () => void;
  notes: SessionNote[];
  isLoading: boolean;
  onDeleteNote?: (id: string) => Promise<void>;
}

const SavedNotesPanel = ({ isOpen, onClose, notes, isLoading, onDeleteNote }: SavedNotesPanelProps) => {
  // Group notes by node_title
  const groupedNotes = notes.reduce((acc, note) => {
    if (!acc[note.node_title]) {
      acc[note.node_title] = [];
    }
    acc[note.node_title].push(note);
    return acc;
  }, {} as Record<string, SessionNote[]>);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 z-[60] backdrop-blur-sm"
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 bottom-0 w-[85%] sm:w-96 bg-[var(--color-panel)] border-l border-[var(--color-panel-border)] z-[70] flex flex-col shadow-2xl"
          >
            <div className="p-4 border-b border-[var(--color-panel-border)] flex items-center justify-between">
              <h2 className="text-lg font-bold flex items-center gap-2">
                <Bookmark className="w-5 h-5 text-emerald-500" />
                Saved Notes
              </h2>
              <button onClick={onClose} className="p-2 rounded-lg hover:bg-[var(--color-background)]">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-6">
              {isLoading ? (
                <div className="flex justify-center p-8">
                  <Loader2 className="w-8 h-8 animate-spin text-[var(--color-muted)]" />
                </div>
              ) : notes.length === 0 ? (
                <div className="text-center p-8">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-emerald-500/10 flex items-center justify-center">
                    <Bookmark className="w-8 h-8 text-emerald-500 opacity-50" />
                  </div>
                  <h3 className="text-[var(--color-foreground)] font-medium mb-2">No Saved Notes</h3>
                  <p className="text-[var(--color-muted)] text-sm">
                    Ask questions about career paths and click "Note It" to save the answers here.
                  </p>
                </div>
              ) : (
                Object.entries(groupedNotes).map(([title, titleNotes]) => (
                  <div key={title} className="space-y-3">
                    <h3 className="text-sm font-semibold text-[var(--color-primary)] px-2 border-l-2 border-[var(--color-primary)]">
                      {title}
                    </h3>
                    <div className="space-y-3">
                      {titleNotes.map((note) => (
                        <div key={note.id} className="group p-4 rounded-xl bg-[var(--color-background)] border border-[var(--color-panel-border)] shadow-sm space-y-3 relative overflow-hidden">
                          <div className="flex gap-2 pr-8">
                            <HelpCircle className="w-4 h-4 text-pink-500 shrink-0 mt-0.5" />
                            <p className="text-sm font-medium text-[var(--color-foreground)]">{note.question}</p>
                          </div>
                          <div className="flex gap-2">
                            <MessageSquare className="w-4 h-4 text-[var(--color-primary)] shrink-0 mt-0.5" />
                            <p className="text-sm text-[var(--color-foreground)] opacity-90 whitespace-pre-wrap">{note.answer}</p>
                          </div>
                          
                          {note.tips && note.tips.length > 0 && (
                            <div className="pt-2 mt-2 border-t border-[var(--color-panel-border)]/50">
                              <div className="flex items-center gap-2 mb-2">
                                <Lightbulb className="w-4 h-4 text-amber-500" />
                                <span className="text-xs font-semibold text-amber-500 uppercase tracking-wider">Tips</span>
                              </div>
                              <ul className="space-y-1 pl-6 text-sm text-[var(--color-foreground)] opacity-90 list-disc">
                                {note.tips.map((tip, idx) => (
                                  <li key={idx}>{tip}</li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {note.resources && note.resources.length > 0 && (
                            <div className="pt-2 mt-2 border-t border-[var(--color-panel-border)]/50">
                              <div className="flex items-center gap-2 mb-2">
                                <Link className="w-4 h-4 text-blue-500" />
                                <span className="text-xs font-semibold text-blue-500 uppercase tracking-wider">Resources</span>
                              </div>
                              <ul className="space-y-1 pl-6 text-sm text-[var(--color-foreground)] opacity-90 list-disc">
                                {note.resources.map((res, idx) => (
                                  <li key={idx}>{res}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                          {onDeleteNote && (
                            <button
                              onClick={() => {
                                if (confirm('Are you sure you want to delete this note?')) {
                                  onDeleteNote(note.id!);
                                }
                              }}
                              className="absolute top-2 right-2 p-2 rounded-lg bg-red-500/10 text-red-500 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-500/20"
                              title="Delete Note"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default SavedNotesPanel;
