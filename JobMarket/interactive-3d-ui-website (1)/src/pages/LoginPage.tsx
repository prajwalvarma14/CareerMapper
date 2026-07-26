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
        className="w-full max-w-2xl rounded-3xl bg-white/95 shadow-2xl p-8 ring-1 ring-white/10 backdrop-blur-xl"
      >
        <div className="mb-8 text-center">
          <p className="text-sm uppercase tracking-[0.3em] text-purple-600">Nexora</p>
          <h1 className="text-3xl font-bold text-slate-900 mt-4">Welcome to Nexora</h1>
          <p className="text-sm text-slate-600 mt-3 max-w-xl mx-auto">AI-powered career match engine. Sign in or create an account to get started.</p>
        </div>

        <div className="space-y-4">
          <button
            onClick={() => onSelectRole('signIn')}
            className="w-full rounded-2xl bg-purple-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-purple-700"
          >
            Sign In
          </button>

          <button
            onClick={() => onSelectRole('signUp')}
            className="w-full rounded-2xl border border-slate-300 px-6 py-3 text-sm font-medium text-slate-700 bg-white/80 hover:bg-white"
          >
            Create Account
          </button>

          <p className="text-xs text-slate-500 text-center">Choose an option above to continue.</p>
        </div>
      </motion.div>
    </div>
  );
}
