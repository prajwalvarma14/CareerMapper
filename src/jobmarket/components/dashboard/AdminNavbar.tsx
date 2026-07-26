import { motion, AnimatePresence } from 'framer-motion';
import { Search, Bell, Calendar, ChevronDown, Settings, LogOut } from 'lucide-react';
import { useState } from 'react';

interface AdminNavbarProps {
  adminName?: string;
  onSignOut?: () => void;
}

export function AdminNavbar({ adminName = 'Admin User', onSignOut }: AdminNavbarProps) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [dateRange, setDateRange] = useState('last30');

  const notifications = [
    { id: 1, text: 'New user registration', time: '2m ago', type: 'info' },
    { id: 2, text: 'Job posting verification pending', time: '15m ago', type: 'warning' },
    { id: 3, text: 'System backup completed', time: '1h ago', type: 'success' },
  ];

  return (
    <motion.nav
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
      className="fixed top-0 left-0 right-0 z-50 h-20 border-b border-purple-100/80 pt-4 bg-white/95 backdrop-blur-xl"
    >
      <div className="h-16 px-8 flex items-center justify-between">
        {/* Left: Search Bar */}
        <div className="flex-1 max-w-md">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search users, jobs, companies..."
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-purple-400 transition-colors"
            />
          </div>
        </div>

        {/* Right: Controls */}
        <div className="flex items-center gap-6 ml-8">
          {/* Date Range Selector */}
          <div className="relative">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setDateRange(dateRange === 'last30' ? 'last7' : 'last30')}
              className="flex items-center gap-2 px-4 py-2 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <Calendar className="w-5 h-5 text-slate-600" />
              <span className="text-sm font-medium text-slate-700">
                {dateRange === 'last30' ? 'Last 30 days' : 'Last 7 days'}
              </span>
            </motion.button>
          </div>

          {/* Notifications */}
          <div className="relative">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <Bell className="w-5 h-5 text-slate-600" />
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"
              />
            </motion.button>

            <AnimatePresence>
              {showNotifications && (
                <motion.div
                  initial={{ opacity: 0, y: -10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.95 }}
                  className="absolute right-0 top-12 w-80 rounded-lg border border-purple-100 bg-white/95 shadow-lg z-50 overflow-hidden backdrop-blur-xl"
                >
                  <div className="p-4 border-b border-purple-100">
                    <h3 className="font-semibold text-slate-900">Notifications</h3>
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {notifications.map((notif) => (
                      <motion.div
                        key={notif.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="px-4 py-3 border-b border-purple-50 hover:bg-slate-50 transition-colors last:border-b-0"
                      >
                        <p className="text-sm text-slate-900">{notif.text}</p>
                        <p className="text-xs text-slate-500 mt-1">{notif.time}</p>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Admin Profile */}
          <div className="relative">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowProfile(!showProfile)}
              className="flex items-center gap-3 px-4 py-2 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-400 to-blue-400 flex items-center justify-center">
                <span className="text-white font-bold text-sm">A</span>
              </div>
              <span className="text-sm font-medium text-slate-700">{adminName}</span>
              <ChevronDown className="w-4 h-4 text-slate-600" />
            </motion.button>

            <AnimatePresence>
              {showProfile && (
                <motion.div
                  initial={{ opacity: 0, y: -10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.95 }}
                  className="absolute right-0 top-12 w-56 rounded-lg border border-purple-100 bg-white/95 shadow-lg z-50 backdrop-blur-xl"
                >
                  <div className="p-4 border-b border-purple-100">
                    <p className="font-semibold text-slate-900">{adminName}</p>
                    <p className="text-xs text-slate-500">admin@nexora.io</p>
                  </div>
                  <div className="p-2">
                    <motion.button
                      whileHover={{ x: 2 }}
                      className="w-full flex items-center gap-3 px-4 py-2 rounded-lg hover:bg-slate-100 transition-colors text-sm text-slate-700"
                    >
                      <Settings className="w-4 h-4" />
                      Settings
                    </motion.button>
                    <motion.button
                      whileHover={{ x: 2 }}
                      onClick={() => onSignOut?.()}
                      className="w-full flex items-center gap-3 px-4 py-2 rounded-lg hover:bg-red-50 transition-colors text-sm text-red-600"
                    >
                      <LogOut className="w-4 h-4" />
                      Logout
                    </motion.button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </motion.nav>
  );
}
