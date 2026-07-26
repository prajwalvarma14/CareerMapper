import { useState } from 'react';
import { motion } from 'framer-motion';
import { supabase } from '../lib/supabase';

interface SignInPageProps {
  onSignInSuccess: () => void;
  onCancel: () => void;
}

export default function SignInPage({ onSignInSuccess, onCancel }: SignInPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
      if (authError) {
        setError(authError.message || 'Sign in failed');
      } else {
        onSignInSuccess();
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-purple-950 px-4">
      <motion.form
        onSubmit={handleSubmit}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md rounded-3xl bg-[var(--color-panel)] shadow-2xl p-8 border border-[var(--color-panel-border)] backdrop-blur-xl"
      >
        <div className="mb-6 text-center">
          <p className="text-sm uppercase tracking-[0.3em] text-[var(--color-primary-light)]">Nexora</p>
          <h2 className="text-2xl font-bold text-[var(--color-foreground)] mt-3 uppercase tracking-wide">Sign in to Job Seeker</h2>
          <p className="text-sm text-[var(--color-muted)] mt-2 uppercase tracking-wider">Enter your email and password to continue.</p>
        </div>

        <div className="space-y-4">
          <label className="block">
            <span className="text-sm text-[var(--color-muted)] uppercase tracking-wider">Email</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="mt-1 block w-full rounded-xl bg-[rgba(255,255,255,0.05)] border border-[var(--color-panel-border)] text-[var(--color-foreground)] px-4 py-3 focus:outline-none focus:border-[var(--color-primary)] transition-colors"
            />
          </label>

          <label className="block">
            <span className="text-sm text-[var(--color-muted)] uppercase tracking-wider">Password</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="mt-1 block w-full rounded-xl bg-[rgba(255,255,255,0.05)] border border-[var(--color-panel-border)] text-[var(--color-foreground)] px-4 py-3 focus:outline-none focus:border-[var(--color-primary)] transition-colors"
            />
          </label>

          {error && <div className="text-sm text-red-600">{error}</div>}

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 rounded-2xl bg-[var(--color-primary)] px-6 py-3 text-sm font-bold text-white transition hover:brightness-110 disabled:opacity-60 uppercase tracking-wider"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>

            <button
              type="button"
              onClick={onCancel}
              className="rounded-2xl border border-[var(--color-panel-border)] px-6 py-3 text-sm font-bold text-[var(--color-muted)] bg-[rgba(255,255,255,0.05)] hover:bg-[rgba(255,255,255,0.1)] transition uppercase tracking-wider"
            >
              Cancel
            </button>
          </div>
        </div>
      </motion.form>
    </div>
  );
}
