import { motion } from 'framer-motion';
import { LayoutDashboard, Users, LogOut, Settings, AlertCircle, FileText, BarChart3, Bell, Zap, Building2, Briefcase, ScrollText } from 'lucide-react';
import { useState } from 'react';

const adminMenuItems = [
  { icon: LayoutDashboard, label: 'Dashboard', id: 'dashboard' },
  { icon: Users, label: 'Job Seekers', id: 'seekers' },
  { icon: Building2, label: 'Employers', id: 'employers' },
  { icon: Briefcase, label: 'Jobs', id: 'jobs' },
  { icon: FileText, label: 'Applications', id: 'applications' },
  { icon: Zap, label: 'AI Matching', id: 'ai-matching' },
  { icon: BarChart3, label: 'Reports', id: 'reports' },
  { icon: BarChart3, label: 'Analytics', id: 'analytics' },
  { icon: Bell, label: 'Notifications', id: 'notifications' },
  { icon: Settings, label: 'Settings', id: 'settings' },
  { icon: ScrollText, label: 'Admin Logs', id: 'logs' },
];

interface AdminSidebarProps {
  activeMenu?: string;
  setActiveMenu?: (menu: string) => void;
}

export function AdminSidebar({ activeMenu = 'dashboard', setActiveMenu = () => {} }: AdminSidebarProps) {
  const [isCollapsed] = useState(false);

  return (
    <motion.aside
      initial={{ x: -280 }}
      animate={{ x: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className={`fixed left-0 top-0 bottom-0 z-40 border-r pt-20 transition-all duration-300 ${isCollapsed ? 'w-24' : 'w-64'}`}
      style={{
        background: 'linear-gradient(180deg, rgba(255,255,255,0.98), rgba(255,255,255,0.95))',
        borderColor: 'rgba(124,58,237,0.1)',
        backdropFilter: 'blur(10px)',
      }}
    >
      <div className="flex flex-col h-full">
        {/* Menu Items */}
        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
          {adminMenuItems.map((item, index) => {
            const Icon = item.icon;
            const isActive = activeMenu === item.id;

            return (
              <motion.button
                key={item.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ x: 4 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setActiveMenu(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-purple-100 to-blue-100 text-purple-700 shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                {!isCollapsed && <span className="text-sm font-medium">{item.label}</span>}
              </motion.button>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="border-t p-4 space-y-2" style={{ borderColor: 'rgba(124,58,237,0.1)' }}>
          <motion.button
            whileHover={{ x: 2 }}
            whileTap={{ scale: 0.95 }}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            {!isCollapsed && <span className="text-sm font-medium">Logs</span>}
          </motion.button>
          <motion.button
            whileHover={{ x: 2 }}
            whileTap={{ scale: 0.95 }}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
          >
            <LogOut className="w-5 h-5 flex-shrink-0" />
            {!isCollapsed && <span className="text-sm font-medium">Logout</span>}
          </motion.button>
        </div>
      </div>
    </motion.aside>
  );
}
