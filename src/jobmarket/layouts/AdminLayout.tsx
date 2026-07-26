import { ReactNode, useState } from 'react';
import { motion } from 'framer-motion';
import { AdminNavbar } from '@/jobmarket/components/dashboard/AdminNavbar';
import { AdminSidebar } from '@/jobmarket/components/dashboard/AdminSidebar';

interface AdminLayoutProps {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  onSignOut?: () => void;
}

export function AdminLayout({ children, title, subtitle, onSignOut }: AdminLayoutProps) {
  const [activeMenu, setActiveMenu] = useState('dashboard');

  return (
    <div className="bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50 min-h-screen">
      <AdminNavbar adminName="Nexora Admin" onSignOut={onSignOut} />
      <div className="flex pt-20">
        <AdminSidebar activeMenu={activeMenu} setActiveMenu={setActiveMenu} />
        <main className="flex-1 pl-64 pr-8 py-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
          >
            {title && (
              <div className="mb-10">
                <p className="text-sm font-semibold text-purple-600 uppercase tracking-[0.2em]">{subtitle ?? 'Admin Console'}</p>
                <h1 className="text-4xl font-bold text-slate-900 mt-2">{title}</h1>
              </div>
            )}
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
