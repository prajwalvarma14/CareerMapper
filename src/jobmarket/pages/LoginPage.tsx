import { motion } from 'framer-motion';

type Role = 'admin' | 'employee' | 'jobSeeker' | 'signIn' | 'signUp';

interface LoginPageProps {
  onSelectRole: (role: Role) => void;
}

export default function LoginPage({ onSelectRole }: LoginPageProps) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-purple-950 px-4">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        className="w-full max-w-2xl rounded-3xl bg-[var(--color-panel)] shadow-2xl p-8 border border-[var(--color-panel-border)] backdrop-blur-xl"
      >
        <div className="mb-8 text-center">
          <p className="text-sm uppercase tracking-[0.3em] text-[var(--color-primary-light)]">Nexora</p>
          <h1 className="text-3xl font-bold text-[var(--color-foreground)] mt-4 uppercase tracking-wide">Welcome to Nexora</h1>
          <p className="text-sm text-[var(--color-muted)] mt-3 max-w-xl mx-auto uppercase tracking-wider">AI-powered career match engine. Sign in or create an account to get started.</p>
        </div>

        <div className="space-y-4">
          <button
            onClick={() => onSelectRole('signIn')}
            className="w-full rounded-2xl bg-[var(--color-primary)] px-6 py-3 text-sm font-bold text-white transition hover:brightness-110 uppercase tracking-wider"
          >
            Sign In
          </button>

          <button
            onClick={() => onSelectRole('signUp')}
            className="w-full rounded-2xl border border-[var(--color-panel-border)] px-6 py-3 text-sm font-bold text-[var(--color-muted)] bg-[rgba(255,255,255,0.05)] hover:bg-[rgba(255,255,255,0.1)] transition uppercase tracking-wider"
          >
            Create Account
          </button>

          <p className="text-xs text-[var(--color-muted)] text-center uppercase tracking-wider">Choose an option above to continue.</p>
        </div>
      </motion.div>
    </div>
  );
}
