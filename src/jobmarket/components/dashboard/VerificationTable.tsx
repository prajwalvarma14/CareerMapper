import { motion } from 'framer-motion';
import { ShieldCheck, XCircle, FileText } from 'lucide-react';
import type { VerificationRow } from '@/jobmarket/types/dashboard';

interface VerificationTableProps {
  requests: VerificationRow[];
  loading: boolean;
  onApprove: (requestId: string, userId: string) => void;
  onReject: (requestId: string) => void;
  onViewDocs: (requestId: string) => void;
}

export function VerificationTable({ requests, loading, onApprove, onReject, onViewDocs }: VerificationTableProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="rounded-2xl border border-slate-200 bg-white/80 backdrop-blur-xl p-6 shadow-lg"
    >
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="text-sm uppercase tracking-[0.2em] text-purple-600">Verification Requests</p>
          <h2 className="text-xl font-semibold text-slate-900">Pending approvals</h2>
        </div>
        <div className="text-sm text-slate-500">{loading ? 'Refreshing…' : `${requests.length} requests`}</div>
      </div>

      <div className="space-y-4">
        {requests.map((request) => (
          <div
            key={request.id}
            className="rounded-3xl border border-slate-200 bg-slate-50 p-4"
          >
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900">{request.userName}</p>
                <p className="text-xs text-slate-500">{request.email}</p>
                <p className="text-xs text-slate-400 mt-2">Requested {new Date(request.createdAt).toLocaleString()}</p>
              </div>
              <div className="flex flex-wrap gap-2 items-center">
                <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
                  request.status === 'pending'
                    ? 'bg-yellow-100 text-yellow-700'
                    : request.status === 'approved'
                    ? 'bg-green-100 text-green-700'
                    : 'bg-rose-100 text-rose-700'
                }`}
                >
                  {request.status.toUpperCase()}
                </span>
                <button
                  type="button"
                  onClick={() => onViewDocs(request.id)}
                  className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition"
                >
                  <FileText className="w-4 h-4" />
                  View Docs
                </button>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="rounded-2xl bg-white p-4 border border-slate-200">
                <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Submission</p>
                <p className="mt-2 text-sm text-slate-700">{request.submittedDocuments.length} documents</p>
              </div>
              <div className="rounded-2xl bg-white p-4 border border-slate-200">
                <p className="text-xs uppercase tracking-[0.2em] text-slate-500">User ID</p>
                <p className="mt-2 text-sm text-slate-700">{request.userId}</p>
              </div>
              <div className="rounded-2xl bg-white p-4 border border-slate-200">
                <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Latest document</p>
                <p className="mt-2 text-sm text-slate-700">{request.submittedDocuments[0]?.name ?? 'N/A'}</p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onApprove(request.id, request.userId)}
                className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
              >
                <ShieldCheck className="w-4 h-4" />
                Approve
              </button>
              <button
                type="button"
                onClick={() => onReject(request.id)}
                className="inline-flex items-center gap-2 rounded-2xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-700"
              >
                <XCircle className="w-4 h-4" />
                Reject
              </button>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
