import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ReactFlowProvider } from '@xyflow/react';
import { Compass, Sparkles, Menu, X, Database, Sun, Moon, Loader2, Clock, Plus, MessageSquare, Trash2, Edit2, Check, RefreshCw, Bookmark } from 'lucide-react';
import { useTheme } from './lib/ThemeContext';
import { useAuth } from './lib/AuthContext';
import { supabase } from './lib/supabase';
import AnimatedBackground from './components/AnimatedBackground';
import QuestionPanel from './components/QuestionPanel';
import MindMapPanel from './components/MindMapPanel';
import UserProfilePanel from './components/UserProfilePanel';
import LoginPage from './components/LoginPage';
import SavedNotesPanel from './components/SavedNotesPanel';
import type { Question, Answer, CareerNode, SessionNote } from './types';

function App() {
  const { toggleTheme, isDark } = useTheme();
  const { user, loading: authLoading } = useAuth();
  const [sessionStarted, setSessionStarted] = useState(false);
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [userName, setUserName] = useState('');
  const [currentStatus, setCurrentStatus] = useState('');
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [careerNodes, setCareerNodes] = useState<CareerNode[]>([]);
  const [isLoadingQuestion, setIsLoadingQuestion] = useState(false);
  const [isLoadingPaths, setIsLoadingPaths] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [activePanel, setActivePanel] = useState<'questions' | 'mindmap'>('questions');
  const [showProfilePanel, setShowProfilePanel] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [userProfile, setUserProfile] = useState<any>(null);
  const [isLoadingProfile, setIsLoadingProfile] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [pathRecommendation, setPathRecommendation] = useState<any>(null);
  const profileFetchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // History Sidebar States
  const [historicalSessions, setHistoricalSessions] = useState<any[]>([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [editingSessionId, setEditingSessionId] = useState<number | null>(null);
  const [editingName, setEditingName] = useState('');

  // Saved Notes States
  const [savedNotes, setSavedNotes] = useState<SessionNote[]>([]);
  const [showSavedNotes, setShowSavedNotes] = useState(false);
  const [isLoadingNotes, setIsLoadingNotes] = useState(false);

  const fetchSavedNotes = useCallback(async (currentSessionId: number) => {
    if (!user) return;
    setIsLoadingNotes(true);
    try {
      const { data, error } = await supabase
        .from('session_notes')
        .select('*')
        .eq('session_id', currentSessionId)
        .order('created_at', { ascending: true });
        
      if (error) throw error;
      if (data) {
        setSavedNotes(data as SessionNote[]);
      }
    } catch (error) {
      console.error('Error fetching saved notes:', error);
    } finally {
      setIsLoadingNotes(false);
    }
  }, [user]);

  const handleSaveNote = async (question: string, answer: string, nodeTitle: string, tips?: string[], resources?: string[]) => {
    if (!user || !sessionId) return;
    try {
      const { error, data } = await supabase
        .from('session_notes')
        .insert({
          session_id: sessionId,
          user_id: user.id,
          node_title: nodeTitle,
          question,
          answer,
          tips,
          resources
        })
        .select();

      if (error) throw error;
      
      // Update local state to show the new note
      if (data && data.length > 0) {
        setSavedNotes(prev => [...prev, data[0] as SessionNote]);
      }
    } catch (error) {
      console.error('Error saving note:', error);
      throw error;
    }
  };

  const handleDeleteNote = async (noteId: string) => {
    if (!user) return;
    try {
      const { error } = await supabase
        .from('session_notes')
        .delete()
        .eq('id', noteId)
        .eq('user_id', user.id);

      if (error) throw error;
      
      // Update local state to remove the note
      setSavedNotes(prev => prev.filter(note => note.id !== noteId));
    } catch (error) {
      console.error('Error deleting note:', error);
      alert('Failed to delete note. Please try again.');
    }
  };

  const handleDeleteSession = async (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this session?')) return;
    
    // Optimistically remove from UI immediately
    setHistoricalSessions(prev => prev.filter(s => s.id !== id));
    if (sessionId === id) handleNewSession();

    try {
      const { error } = await supabase
        .from('career_sessions')
        .delete()
        .eq('id', id)
        .eq('user_id', user!.id);

      if (error) {
        console.error('Delete error:', error);
        alert('Failed to delete session: ' + error.message);
        fetchHistoricalSessions(); // revert optimistic update
        return;
      }

      fetchHistoricalSessions();
    } catch (err) {
      console.error('Error deleting session:', err);
      fetchHistoricalSessions();
    }
  };

  const handleStartRename = (e: React.MouseEvent, id: number, currentName: string) => {
    e.stopPropagation();
    setEditingSessionId(id);
    setEditingName(currentName || '');
  };

  const handleSaveRename = async (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    try {
      const { error } = await supabase.from('career_sessions').update({ user_name: editingName }).eq('id', id);
      if (error) throw error;
      setEditingSessionId(null);
      if (sessionId === id) setUserName(editingName);
      fetchHistoricalSessions();
    } catch (err) {
      console.error('Error renaming session:', err);
    }
  };

  const fetchHistoricalSessions = useCallback(async () => {
    if (!user) return;
    setIsLoadingHistory(true);
    try {
      const { data, error } = await supabase
        .from('career_sessions')
        .select('*')
        .order('created_at', { ascending: false });
        
      if (error) throw error;
      if (data) {
        setHistoricalSessions(data);
      }
    } catch (error) {
      console.error('Error fetching historical sessions:', error);
    } finally {
      setIsLoadingHistory(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      fetchHistoricalSessions();
    }
  }, [user, fetchHistoricalSessions]);

  useEffect(() => {
    if (sessionId) {
      fetchSavedNotes(sessionId);
    } else {
      setSavedNotes([]);
    }
  }, [sessionId, fetchSavedNotes]);

  const updateSessionData = async (dataToUpdate: any) => {
    if (!sessionId) return;
    try {
      const { error } = await supabase
        .from('career_sessions')
        .update({
          ...dataToUpdate,
          updated_at: new Date().toISOString()
        })
        .eq('id', sessionId);
        
      if (error) throw error;
      fetchHistoricalSessions();
    } catch (error) {
      console.error('Error updating session:', error);
    }
  };

  useEffect(() => {
    if (sessionId && (careerNodes.length > 0 || userProfile)) {
      const timeoutId = setTimeout(() => {
        updateSessionData({
          mind_map_data: {
            nodes: careerNodes,
            profile: userProfile,
            recommendation: pathRecommendation
          }
        });
      }, 1000);
      return () => clearTimeout(timeoutId);
    }
  }, [careerNodes, userProfile, pathRecommendation, sessionId]);

  const handleLoadSession = (session: any) => {
    setSessionId(session.id);
    setUserName(session.user_name);
    setCurrentStatus(session.current_status);
    setSessionStarted(true);
    
    const loadedAnswers = Object.values(session.answers || {});
    setAnswers(loadedAnswers as Answer[]);
    
    const loadedNodes = session.mind_map_data?.nodes || [];
    setCareerNodes(loadedNodes);
    
    if (session.mind_map_data?.profile) {
      setUserProfile(session.mind_map_data.profile);
    } else {
      setUserProfile(null);
    }
    
    if (session.mind_map_data?.recommendation) {
      setPathRecommendation(session.mind_map_data.recommendation);
    } else {
      setPathRecommendation(null);
    }
    
    setIsHistoryOpen(false);
    
    // Resume the Q&A by fetching the next question based on past answers
    fetchNextQuestion(loadedAnswers as Answer[]);
  };

  const handleNewSession = () => {
    setSessionId(null);
    setSessionStarted(false);
    setUserName('');
    setCurrentStatus('');
    setAnswers([]);
    setCareerNodes([]);
    setUserProfile(null);
    setPathRecommendation(null);
    setIsHistoryOpen(false);
    setCurrentQuestion(null);
  };

  // Initial questions to ask
  const initialQuestions: Question[] = [
    {
      id: 'q1',
      question: 'Which subjects do you enjoy the most?',
      options: ['Mathematics & Science', 'Arts & Humanities', 'Commerce & Business', 'Technology & Computers', 'Sports & Physical Activities'],
      allowCustom: true,
      category: 'interests',
    },
    {
      id: 'q2',
      question: 'What type of work environment appeals to you?',
      options: ['Office/Corporate', 'Outdoors/Field Work', 'Creative Studio', 'Research Lab', 'Remote/Flexible'],
      allowCustom: true,
      category: 'personality',
    },
    {
      id: 'q3',
      question: 'What motivates you the most in a career?',
      options: ['Financial Security', 'Making a Difference', 'Creative Expression', 'Problem Solving', 'Leadership & Influence'],
      allowCustom: true,
      category: 'goals',
    },
  ];

  const fetchNextQuestion = useCallback(async (currentAnswers: Answer[]) => {
    setIsLoadingQuestion(true);
    try {
      const response = await fetch('/api/ai-guidance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'question',
          prompt: 'Generate the next career guidance question',
          context: {
            userName,
            currentStatus,
            previousAnswers: currentAnswers,
          },
        }),
      });

      if (!response.ok) throw new Error('Failed to fetch question');
      const data = await response.json();

      if (data.question) {
        setCurrentQuestion({
          id: `q${Date.now()}`,
          question: data.question,
          options: data.options || [],
          allowCustom: data.allowCustom !== false,
          category: data.category || 'general',
        });
      }
    } catch (error) {
      console.error('Error fetching question:', error);
      // Use fallback question
      const fallbackIndex = currentAnswers.length % initialQuestions.length;
      setCurrentQuestion(initialQuestions[fallbackIndex]);
    } finally {
      setIsLoadingQuestion(false);
    }
  }, [userName, currentStatus]);

  const fetchUserProfile = useCallback(async (currentAnswers: Answer[]): Promise<any> => {
    if (currentAnswers.length < 3) return null;
    setIsLoadingProfile(true);
    try {
      const response = await fetch('/api/user-profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          answers: currentAnswers,
          userName,
          currentStatus,
        }),
      });

      if (!response.ok) throw new Error('Failed to fetch profile');
      const data = await response.json();
      if (data && !data.error) {
        setUserProfile(data);
        return data;
      }
      return null;
    } catch (error) {
      console.error('Error fetching user profile:', error);
      return null;
    } finally {
      setIsLoadingProfile(false);
    }
  }, [userName, currentStatus]);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const fetchRecommendation = useCallback(async (profile: any, nodes: CareerNode[], currentAnswers: Answer[]) => {
    if (!profile || nodes.length < 2) return;
    try {
      const response = await fetch('/api/recommend-path', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userProfile: profile,
          careerNodes: nodes,
          answers: currentAnswers,
          userName,
          currentStatus,
        }),
      });

      if (!response.ok) throw new Error('Failed to fetch recommendation');
      const data = await response.json();
      if (data && !data.error && data.recommendedIds) {
        setPathRecommendation(data);
      }
    } catch (error) {
      console.error('Error fetching recommendation:', error);
    }
  }, [userName, currentStatus]);

  const generateCareerPaths = useCallback(async (currentAnswers: Answer[]): Promise<CareerNode[]> => {
    setIsLoadingPaths(true);
    try {
      const response = await fetch('/api/ai-guidance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'career_paths',
          prompt: 'Generate career path recommendations',
          context: {
            userName,
            currentStatus,
            answers: currentAnswers,
          },
        }),
      });

      if (!response.ok) throw new Error('Failed to generate paths');
      const data = await response.json();

      if (data.paths && data.paths.length > 0) {
        // Create root node for current position
        const rootNode: CareerNode = {
          id: 'root',
          title: currentStatus || 'Current Position',
          description: `Starting point for ${userName}`,
          parentId: null,
        };

        // Add generated paths as children of root
        const pathNodes: CareerNode[] = data.paths.map((path: any, index: number) => ({
          id: path.id || `path-${index}`,
          title: path.title,
          description: path.description,
          nextSteps: path.nextSteps,
          skills: path.skills,
          potential: path.potential,
          timeframe: path.timeframe,
          parentId: 'root',
        }));

        const allNodes = [rootNode, ...pathNodes];
        setCareerNodes(allNodes);
        return allNodes;
      }
      return [];
    } catch (error) {
      console.error('Error generating paths:', error);
      return [];
    } finally {
      setIsLoadingPaths(false);
    }
  }, [userName, currentStatus]);

  const handleStartSession = async (name: string, status: string) => {
    setUserName(name);
    setCurrentStatus(status);
    setSessionStarted(true);

    // Create session in database
    try {
      const { data, error } = await supabase
        .from('career_sessions')
        .insert({
          user_id: user?.id,
          user_name: name,
          current_status: status,
          answers: {},
          mind_map_data: { nodes: [], profile: null, recommendation: null },
        })
        .select()
        .single();

      if (error) throw error;
      if (data) {
        setSessionId(data.id);
        fetchHistoricalSessions();
      }
    } catch (error) {
      console.error('Error creating session:', error);
    }

    // Start with first question
    setCurrentQuestion(initialQuestions[0]);
  };

  const handleAnswer = async (answer: string) => {
    if (!currentQuestion) return;

    const newAnswer: Answer = {
      questionId: currentQuestion.id,
      question: currentQuestion.question,
      answer,
      timestamp: Date.now(),
    };

    const updatedAnswers = [...answers, newAnswer];
    setAnswers(updatedAnswers);

    // Update session in database
    if (sessionId) {
      updateSessionData({
        answers: Object.fromEntries(updatedAnswers.map((a) => [a.questionId, a]))
      });
    }

    // After 3 answers: generate career paths + user profile, then recommend optimal path
    if (updatedAnswers.length >= 3 && careerNodes.length === 0) {
      // Generate career paths and profile in parallel
      const [generatedNodes, profileData] = await Promise.all([
        generateCareerPaths(updatedAnswers),
        fetchUserProfile(updatedAnswers),
      ]);

      // Now call recommendation with the actual generated nodes
      if (profileData && generatedNodes.length > 1) {
        await fetchRecommendation(profileData, generatedNodes, updatedAnswers);
      }
    } else if (updatedAnswers.length > 3) {
      // Debounced profile update — refreshes after each subsequent answer
      if (profileFetchTimer.current) {
        clearTimeout(profileFetchTimer.current);
      }
      profileFetchTimer.current = setTimeout(async () => {
        const profileData = await fetchUserProfile(updatedAnswers);
        if (profileData && careerNodes.length > 1) {
          await fetchRecommendation(profileData, careerNodes, updatedAnswers);
        }
      }, 500);
    }

    // Fetch next question
    await fetchNextQuestion(updatedAnswers);
  };

  const handleExpandNode = async (nodeId: string) => {
    const node = careerNodes.find((n) => n.id === nodeId);
    if (!node) return;

    setIsLoadingPaths(true);
    try {
      const response = await fetch('/api/ai-guidance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'expand_node',
          prompt: `Expand career path: ${node.title}`,
          context: {
            node,
            userName,
            currentStatus,
            answers,
          },
        }),
      });

      if (!response.ok) throw new Error('Failed to expand node');
      const data = await response.json();

      if (data.subPaths && data.subPaths.length > 0) {
        const newNodes: CareerNode[] = data.subPaths.map((path: any, index: number) => ({
          id: `${nodeId}-sub-${index}`,
          title: path.title,
          description: path.description,
          requirements: path.requirements,
          timeframe: path.duration,
          opportunities: path.opportunities,
          parentId: nodeId,
        }));

        setCareerNodes((prev) => [...prev, ...newNodes]);
      }
    } catch (error) {
      console.error('Error expanding node:', error);
    } finally {
      setIsLoadingPaths(false);
    }
  };

  const handleEditNode = async (nodeId: string, newTitle: string) => {
    // Update the node title
    setCareerNodes((prev) =>
      prev.map((n) => (n.id === nodeId ? { ...n, title: newTitle } : n))
    );

    // Remove all children of this node
    setCareerNodes((prev) => {
      const childIds = new Set<string>();
      const findChildren = (parentId: string) => {
        prev.forEach((n) => {
          if (n.parentId === parentId) {
            childIds.add(n.id);
            findChildren(n.id);
          }
        });
      };
      findChildren(nodeId);
      return prev.filter((n) => !childIds.has(n.id));
    });

    // Generate new paths based on edited node
    const node = careerNodes.find((n) => n.id === nodeId);
    if (!node) return;

    setIsLoadingPaths(true);
    try {
      const response = await fetch('/api/ai-guidance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'edit_path',
          prompt: `Generate new paths for edited choice: ${newTitle}`,
          context: {
            editedNode: { ...node, title: newTitle },
            userName,
            currentStatus,
            answers,
          },
        }),
      });

      if (!response.ok) throw new Error('Failed to generate new paths');
      const data = await response.json();

      if (data.paths && data.paths.length > 0) {
        const newNodes: CareerNode[] = data.paths.map((path: any, index: number) => ({
          id: `${nodeId}-new-${index}`,
          title: path.title,
          description: path.description,
          nextSteps: path.nextSteps,
          skills: path.skills,
          potential: path.potential,
          timeframe: path.timeframe,
          parentId: nodeId,
        }));

        setCareerNodes((prev) => [...prev, ...newNodes]);
      }
    } catch (error) {
      console.error('Error generating new paths:', error);
    } finally {
      setIsLoadingPaths(false);
    }
  };

  const handleAskAboutNode = async (nodeId: string, question: string) => {
    const node = careerNodes.find((n) => n.id === nodeId);
    if (!node) return null;

    try {
      const response = await fetch('/api/ai-guidance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'node_questions',
          prompt: question,
          context: {
            node,
            userName,
            currentStatus,
            answers,
          },
        }),
      });

      if (!response.ok) throw new Error('Failed to get answer');
      return await response.json();
    } catch (error) {
      console.error('Error asking about node:', error);
      return { answer: 'Sorry, I could not process your question. Please try again.' };
    }
  };

  // Auth loading state
  if (authLoading) {
    return (
      <div className="min-h-screen bg-[var(--color-background)] flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center gap-4"
        >
          <motion.div
            className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-xl shadow-indigo-500/25"
            animate={{ rotate: [0, 5, -5, 0] }}
            transition={{ repeat: Infinity, duration: 2 }}
          >
            <Compass className="w-8 h-8 text-white" />
          </motion.div>
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
          >
            <Loader2 className="w-6 h-6 text-indigo-500" />
          </motion.div>
          <p className="text-[var(--color-muted)] text-sm">Loading...</p>
        </motion.div>
      </div>
    );
  }

  // Not authenticated — show login page
  if (!user) {
    return <LoginPage />;
  }

  return (
    <ReactFlowProvider>
      <div className="min-h-screen bg-[var(--color-background)] text-[var(--color-foreground)] overflow-hidden transition-colors duration-300">
        <AnimatedBackground />

        {/* Header */}
        <motion.header
          initial={{ y: -100 }}
          animate={{ y: 0 }}
          transition={{ type: 'spring', damping: 20 }}
          className="fixed top-0 left-0 right-0 z-50 px-4 py-3"
        >
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <motion.div
              className="flex items-center gap-3"
              whileHover={{ scale: 1.02 }}
            >
              <motion.div
                className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-lg shadow-indigo-500/25"
                animate={{ rotate: [0, 5, -5, 0] }}
                transition={{ repeat: Infinity, duration: 4 }}
              >
                <Compass className="w-6 h-6 text-white" />
              </motion.div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-[var(--color-primary)] to-[var(--color-secondary)] bg-clip-text text-transparent">
                  Career Compass
                </h1>
                <p className="text-xs text-[var(--color-muted)]">AI-Powered Career Guidance</p>
              </div>
              
              {sessionStarted && (
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="hidden sm:flex ml-4 items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--color-panel)] border border-[var(--color-panel-border)] shadow-sm"
                >
                  <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                  <span className="text-sm font-medium">Welcome, {userName}</span>
                </motion.div>
              )}
            </motion.div>

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setShowMobileMenu(!showMobileMenu)}
              className="lg:hidden w-10 h-10 rounded-xl bg-[var(--color-panel)] border border-[var(--color-panel-border)] flex items-center justify-center text-[var(--color-foreground)]"
            >
              {showMobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            {/* Desktop Nav */}
            <div className="hidden lg:flex items-center gap-3">
              <motion.a
                href="index.html"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--color-panel)] border border-[var(--color-panel-border)] shadow-sm hover:border-[var(--color-primary-light)] transition-colors text-[var(--color-foreground)]"
              >
                <span className="text-sm font-medium">← Back to Home</span>
              </motion.a>
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={toggleTheme}
                className="w-10 h-10 rounded-xl bg-[var(--color-panel)] border border-[var(--color-panel-border)] shadow-sm flex items-center justify-center text-[var(--color-foreground)] hover:border-[var(--color-primary-light)] transition-colors"
                aria-label="Toggle theme"
              >
                {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setIsHistoryOpen(true)}
                className="w-10 h-10 rounded-xl bg-[var(--color-panel)] border border-[var(--color-panel-border)] shadow-sm flex items-center justify-center text-[var(--color-foreground)] hover:border-[var(--color-primary-light)] transition-colors"
                aria-label="History"
              >
                <Clock className="w-5 h-5" />
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => fetchHistoricalSessions()}
                disabled={isLoadingHistory}
                className="w-10 h-10 rounded-xl bg-[var(--color-panel)] border border-[var(--color-panel-border)] shadow-sm flex items-center justify-center text-[var(--color-foreground)] hover:border-[var(--color-primary-light)] transition-colors disabled:opacity-50"
                aria-label="Refresh data"
                title="Refresh data"
              >
                <RefreshCw className={`w-5 h-5 ${isLoadingHistory ? 'animate-spin' : ''}`} />
              </motion.button>

              {sessionStarted && (
                <>
                  <motion.button
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.1 }}
                    whileHover={{ scale: 1.05, y: -1 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setShowProfilePanel(true)}
                    className="relative flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-violet-500/10 to-fuchsia-500/10 border border-[var(--color-panel-border)] shadow-sm hover:border-violet-400/50 transition-all group"
                  >
                    <Database className="w-4 h-4 text-violet-500 group-hover:text-violet-600 transition-colors" />
                    <span className="text-sm font-medium text-violet-600 dark:text-violet-300 group-hover:text-violet-700 dark:group-hover:text-violet-200 transition-colors">Data</span>
                    {userProfile && (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-emerald-500 flex items-center justify-center"
                      >
                        <span className="text-[9px] text-white font-bold">✓</span>
                      </motion.span>
                    )}
                  </motion.button>
                  <motion.button
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.15 }}
                    whileHover={{ scale: 1.05, y: -1 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setShowSavedNotes(true)}
                    className="relative flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500/10 to-teal-500/10 border border-[var(--color-panel-border)] shadow-sm hover:border-emerald-400/50 transition-all group"
                  >
                    <Bookmark className="w-4 h-4 text-emerald-500 group-hover:text-emerald-600 transition-colors" />
                    <span className="text-sm font-medium text-emerald-600 dark:text-emerald-300 group-hover:text-emerald-700 dark:group-hover:text-emerald-200 transition-colors">Notes</span>
                    {savedNotes.length > 0 && (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-emerald-500 flex items-center justify-center"
                      >
                        <span className="text-[9px] text-white font-bold">{savedNotes.length}</span>
                      </motion.span>
                    )}
                  </motion.button>
                </>
              )}
            </div>
          </div>
        </motion.header>

        {/* Mobile Panel Switcher */}
        <AnimatePresence>
          {showMobileMenu && sessionStarted && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="fixed top-20 left-4 right-4 z-40 p-4 rounded-2xl bg-[var(--color-background)]/95 backdrop-blur-xl border border-[var(--color-panel-border)] shadow-xl lg:hidden"
            >
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setActivePanel('questions');
                    setShowMobileMenu(false);
                  }}
                  className={`flex-1 py-3 rounded-xl font-medium transition-all ${
                    activePanel === 'questions'
                      ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-md'
                      : 'bg-[var(--color-panel)] text-[var(--color-foreground)] border border-[var(--color-panel-border)]'
                  }`}
                >
                  Questions
                </button>
                <button
                  onClick={() => {
                    setActivePanel('mindmap');
                    setShowMobileMenu(false);
                  }}
                  className={`flex-1 py-3 rounded-xl font-medium transition-all ${
                    activePanel === 'mindmap'
                      ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-md'
                      : 'bg-[var(--color-panel)] text-[var(--color-foreground)] border border-[var(--color-panel-border)]'
                  }`}
                >
                  Mind Map
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Content */}
        <main className="pt-24 h-screen">
          <div className="h-[calc(100vh-6rem)] flex flex-col lg:flex-row gap-4 p-4 max-w-[1800px] mx-auto">
            {/* Questions Panel - Right on desktop, conditional on mobile */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className={`lg:w-[400px] xl:w-[450px] flex-shrink-0 rounded-3xl bg-[var(--color-panel)]/80 backdrop-blur-xl border border-[var(--color-panel-border)] shadow-xl overflow-hidden lg:order-2 ${
                activePanel === 'questions' ? 'flex' : 'hidden lg:flex'
              } flex-col h-full`}
            >
              <QuestionPanel
                currentQuestion={currentQuestion}
                answers={answers}
                onAnswer={handleAnswer}
                isLoading={isLoadingQuestion}
                onStartSession={handleStartSession}
                sessionStarted={sessionStarted}
              />
            </motion.div>

            {/* Mind Map Panel - Left on desktop, conditional on mobile */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className={`flex-1 rounded-3xl bg-[var(--color-panel)]/50 backdrop-blur-xl border border-[var(--color-panel-border)] shadow-xl overflow-hidden lg:order-1 ${
                activePanel === 'mindmap' ? 'flex' : 'hidden lg:flex'
              } flex-col h-full`}
            >
              <MindMapPanel
                careerNodes={careerNodes}
                currentPosition={currentStatus}
                onExpandNode={handleExpandNode}
                onEditNode={handleEditNode}
                onAskAboutNode={handleAskAboutNode}
                isLoading={isLoadingPaths}
                sessionStarted={sessionStarted}
                recommendation={pathRecommendation}
                onSaveNote={handleSaveNote}
              />
            </motion.div>
          </div>
        </main>

        {/* Mobile Bottom Nav */}
        {sessionStarted && (
          <motion.div
            initial={{ y: 100 }}
            animate={{ y: 0 }}
            className="fixed bottom-4 left-4 right-4 z-40 lg:hidden"
          >
            <div className="flex gap-2 p-2 rounded-2xl bg-[var(--color-panel)]/95 backdrop-blur-xl border border-[var(--color-panel-border)] shadow-xl">
              <button
                onClick={() => setActivePanel('questions')}
                className={`flex-1 py-3 rounded-xl font-medium transition-all flex items-center justify-center gap-2 ${
                  activePanel === 'questions'
                    ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg'
                    : 'bg-[var(--color-background)] text-[var(--color-foreground)] border border-[var(--color-panel-border)]'
                }`}
              >
                <Sparkles className="w-4 h-4" />
                <span>Questions</span>
              </button>
              <button
                onClick={() => setActivePanel('mindmap')}
                className={`flex-1 py-3 rounded-xl font-medium transition-all flex items-center justify-center gap-2 ${
                  activePanel === 'mindmap'
                    ? 'bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-lg'
                    : 'bg-[var(--color-background)] text-[var(--color-foreground)] border border-[var(--color-panel-border)]'
                }`}
              >
                <Compass className="w-4 h-4" />
                <span>Mind Map</span>
              </button>
            </div>
          </motion.div>
        )}

        {/* Mobile Data & Notes Buttons - floating */}
        {sessionStarted && (
          <div className="fixed top-20 right-4 z-40 lg:hidden flex flex-col gap-2">
            <motion.button
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5 }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setShowProfilePanel(true)}
              className="w-11 h-11 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center shadow-lg shadow-violet-500/30"
            >
              <Database className="w-5 h-5 text-white" />
            </motion.button>
            <motion.button
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.6 }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setShowSavedNotes(true)}
              className="w-11 h-11 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center shadow-lg shadow-emerald-500/30 relative"
            >
              <Bookmark className="w-5 h-5 text-white" />
              {savedNotes.length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 flex items-center justify-center text-[10px] text-white font-bold">
                  {savedNotes.length}
                </span>
              )}
            </motion.button>
          </div>
        )}

        {/* User Profile Panel */}
        <UserProfilePanel
          isOpen={showProfilePanel}
          onClose={() => setShowProfilePanel(false)}
          profile={userProfile}
          isLoading={isLoadingProfile}
          onRefresh={() => fetchUserProfile(answers)}
          answersCount={answers.length}
        />

        {/* Saved Notes Panel */}
        <SavedNotesPanel
          isOpen={showSavedNotes}
          onClose={() => setShowSavedNotes(false)}
          notes={savedNotes}
          isLoading={isLoadingNotes}
          onDeleteNote={handleDeleteNote}
        />

        {/* History Sidebar */}
        <AnimatePresence>
          {isHistoryOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsHistoryOpen(false)}
                className="fixed inset-0 bg-black/50 z-[60] backdrop-blur-sm"
              />
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="fixed top-0 left-0 bottom-0 w-[85%] sm:w-80 max-w-[320px] bg-[var(--color-panel)] border-r border-[var(--color-panel-border)] z-[70] flex flex-col shadow-2xl"
              >
                <div className="p-4 border-b border-[var(--color-panel-border)] flex items-center justify-between">
                  <h2 className="text-lg font-bold flex items-center gap-2">
                    <Clock className="w-5 h-5 text-[var(--color-primary)]" />
                    Session History
                  </h2>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => fetchHistoricalSessions()}
                      disabled={isLoadingHistory}
                      className="p-2 rounded-lg hover:bg-[var(--color-background)] text-[var(--color-muted)] hover:text-[var(--color-foreground)] transition-colors disabled:opacity-50"
                      title="Refresh sessions"
                    >
                      <RefreshCw className={`w-4 h-4 ${isLoadingHistory ? 'animate-spin' : ''}`} />
                    </button>
                    <button onClick={() => setIsHistoryOpen(false)} className="p-2 rounded-lg hover:bg-[var(--color-background)]">
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                </div>
                
                <div className="p-4 border-b border-[var(--color-panel-border)]">
                  <button
                    onClick={handleNewSession}
                    className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-medium flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-indigo-500/25 transition-all"
                  >
                    <Plus className="w-5 h-5" />
                    New Session
                  </button>
                </div>
                
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {isLoadingHistory ? (
                    <div className="flex justify-center p-4"><Loader2 className="w-6 h-6 animate-spin text-[var(--color-muted)]" /></div>
                  ) : historicalSessions.length === 0 ? (
                    <p className="text-center text-[var(--color-muted)] text-sm">No past sessions found.</p>
                  ) : (
                    historicalSessions.map(session => (
                      <div key={session.id} className={`group relative w-full flex items-center p-4 rounded-xl border transition-all ${
                          sessionId === session.id 
                            ? 'bg-[var(--color-primary)]/10 border-[var(--color-primary)]/50 text-[var(--color-primary)]' 
                            : 'bg-[var(--color-background)] border-[var(--color-panel-border)] hover:border-[var(--color-primary-light)]'
                        }`}>
                        <button
                          onClick={() => handleLoadSession(session)}
                          className="flex-1 flex items-center gap-3 text-left overflow-hidden"
                        >
                          <MessageSquare className="w-5 h-5 opacity-70 flex-shrink-0" />
                          <div className="overflow-hidden flex-1">
                            {editingSessionId === session.id ? (
                              <input
                                type="text"
                                value={editingName}
                                onChange={(e) => setEditingName(e.target.value)}
                                onClick={(e) => e.stopPropagation()}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') handleSaveRename(e as any, session.id);
                                }}
                                className="w-full pr-24 bg-transparent border-b border-[var(--color-primary)] outline-none font-medium text-[var(--color-foreground)]"
                                autoFocus
                              />
                            ) : (
                              <div className="font-medium truncate pr-14">{session.user_name || 'Anonymous'}</div>
                            )}
                            <div className="text-xs opacity-70 mt-1 truncate">
                              {session.current_status} • {new Date(session.created_at).toLocaleDateString()}
                            </div>
                          </div>
                        </button>
                        
                        {/* Action Buttons */}
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          {editingSessionId === session.id ? (
                            <button
                              onClick={(e) => handleSaveRename(e, session.id)}
                              className="p-1.5 rounded-md hover:bg-emerald-500/20 text-emerald-500 transition-colors"
                              title="Save"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                          ) : (
                            <button
                              onClick={(e) => handleStartRename(e, session.id, session.user_name)}
                              className="p-1.5 rounded-md hover:bg-[var(--color-panel)] text-[var(--color-muted)] hover:text-[var(--color-foreground)] transition-colors"
                              title="Rename"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            onClick={(e) => handleDeleteSession(e, session.id)}
                            className="p-1.5 rounded-md hover:bg-red-500/20 text-red-400 transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </ReactFlowProvider>
  );
}

export default App;
