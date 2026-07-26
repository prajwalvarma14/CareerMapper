import { useState } from 'react';
import { motion } from 'framer-motion';
import { supabase } from '../lib/supabase';

interface SignUpPageProps {
  onSignUpSuccess: () => void;
  onCancel: () => void;
}

export default function SignUpPage({ onSignUpSuccess, onCancel }: SignUpPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Validate passwords match
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      setLoading(false);
      return;
    }

    try {
      // Sign up user in Supabase Auth
      const { data: authData, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            first_name: firstName,
            last_name: lastName,
          },
        },
      });

      if (signUpError) {
        setError(signUpError.message || 'Sign up failed');
        setLoading(false);
        return;
      }

      // Create profile record in profiles table
      if (authData?.user?.id) {
        try {
          const { error: profileError } = await supabase
            .from('profiles')
            .insert({
              id: authData.user.id,
              email,
              full_name: `${firstName} ${lastName}`.trim(),
              role: 'job_seeker',
              verified: false,
            });

          if (profileError) {
            console.error('Profile insert error:', profileError);
            setError(`Profile setup failed: ${profileError.message}. Check Supabase RLS policies.`);
            setLoading(false);
            return;
          }
        } catch (profileErr: unknown) {
          console.error('Profile creation exception:', profileErr);
          setError(`Profile creation error: ${profileErr instanceof Error ? profileErr.message : 'Unknown error'}`);
          setLoading(false);
          return;
        }
      }

      // Success
      onSignUpSuccess();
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
          <h2 className="text-2xl font-bold text-[var(--color-foreground)] mt-3 uppercase tracking-wide">Create Account</h2>
          <p className="text-sm text-[var(--color-muted)] mt-2 uppercase tracking-wider">Join as a Job Seeker and start your career journey.</p>
        </div>

        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <label className="block">
              <span className="text-sm text-[var(--color-muted)] uppercase tracking-wider">First Name</span>
              <input
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required
                className="mt-1 block w-full rounded-xl bg-[rgba(255,255,255,0.05)] border border-[var(--color-panel-border)] text-[var(--color-foreground)] px-4 py-3 focus:outline-none focus:border-[var(--color-primary)] transition-colors"
              />
            </label>

            <label className="block">
              <span className="text-sm text-[var(--color-muted)] uppercase tracking-wider">Last Name</span>
              <input
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required
                className="mt-1 block w-full rounded-xl bg-[rgba(255,255,255,0.05)] border border-[var(--color-panel-border)] text-[var(--color-foreground)] px-4 py-3 focus:outline-none focus:border-[var(--color-primary)] transition-colors"
              />
            </label>
          </div>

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

          <label className="block">
            <span className="text-sm text-[var(--color-muted)] uppercase tracking-wider">Confirm Password</span>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              className="mt-1 block w-full rounded-xl bg-[rgba(255,255,255,0.05)] border border-[var(--color-panel-border)] text-[var(--color-foreground)] px-4 py-3 focus:outline-none focus:border-[var(--color-primary)] transition-colors"
            />
          </label>

          {error && <div className="text-sm text-red-300 bg-red-900/30 border border-red-900/50 p-2 rounded-xl">{error}</div>}

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 rounded-2xl bg-[var(--color-primary)] px-6 py-3 text-sm font-bold text-white transition hover:brightness-110 disabled:opacity-60 uppercase tracking-wider"
            >
              {loading ? 'Creating Account...' : 'Sign Up'}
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
