import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Home, Briefcase, Building2, Map, Plus } from "lucide-react";

interface NavItem {
  icon: React.ElementType;
  label: string;
  id: string;
  gradient: string;
}

const navItems: NavItem[] = [
  { icon: Home, label: 'Home', id: 'home', gradient: 'linear-gradient(135deg, #7c3aed, #a855f7)' },
  { icon: Briefcase, label: 'Jobs', id: 'jobs', gradient: 'linear-gradient(135deg, #059669, #10b981)' },
  { icon: Building2, label: 'Companies', id: 'companies', gradient: 'linear-gradient(135deg, #00a4ef, #0284c7)' },
  { icon: Map, label: 'Roadmap', id: 'roadmap', gradient: 'linear-gradient(135deg, #f59e0b, #d97706)' },
];

export default function Dock({ activePage, setActivePage }: { activePage: string, setActivePage: (p: string) => void }) {
  const [isOpen, setIsOpen] = useState(false);

  // Bottom-right corner means we want items to expand towards the top-left.
  // 180 degrees is straight left, 270 degrees is straight up.
  const startAngle = 180;
  const endAngle = 270;
  const radius = 95; // Expansion distance

  return (
    <div className="fixed bottom-8 right-8 z-[999]">
      <div className="relative flex items-center justify-center w-[63px] h-[63px]">
        
        {/* Navigation Items */}
        <AnimatePresence>
          {isOpen && navItems.map((item, index) => {
            const angleDeg = startAngle + ((endAngle - startAngle) / (navItems.length - 1)) * index;
            const angleRad = (angleDeg * Math.PI) / 180;
            const x = radius * Math.cos(angleRad);
            const y = radius * Math.sin(angleRad);

            const isActive = activePage === item.id;

            return (
              <motion.button
                key={item.id}
                initial={{ x: 0, y: 0, scale: 0, opacity: 0 }}
                animate={{ x, y, scale: 1, opacity: 1 }}
                exit={{ x: 0, y: 0, scale: 0, opacity: 0 }}
                transition={{ type: "spring", stiffness: 260, damping: 20, delay: index * 0.05 }}
                onClick={() => {
                  if (item.id === 'roadmap') {
                    window.location.href = 'app.html';
                  } else {
                    setActivePage(item.id);
                  }
                  setIsOpen(false);
                }}
                className="absolute w-[53px] h-[53px] rounded-full flex items-center justify-center text-white shadow-xl cursor-pointer group outline-none"
                style={{ background: item.gradient }}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
              >
                {/* Glowing Blur Background (adapted from user CSS) */}
                <div 
                  className="absolute inset-0 rounded-full -z-10 transition-all duration-300 group-hover:-inset-2 opacity-70"
                  style={{ background: item.gradient, filter: 'blur(15px) saturate(200%)' }}
                />
                
                <item.icon size={23} className={isActive ? "opacity-100" : "opacity-90"} />

                {/* Tooltip */}
                <span className="absolute opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap bg-slate-900/90 text-white text-[10px] font-semibold px-2 py-1 rounded top-full mt-2 pointer-events-none">
                  {item.label}
                </span>
              </motion.button>
            );
          })}
        </AnimatePresence>

        {/* Toggle Button */}
        <motion.button
          onClick={() => setIsOpen(!isOpen)}
          animate={{ rotate: isOpen ? 315 : 0 }}
          transition={{ duration: 0.4, type: "spring", stiffness: 200 }}
          className="absolute w-[63px] h-[63px] rounded-full flex items-center justify-center text-white z-50 shadow-[inset_-2px_-2px_4px_rgba(0,0,0,0.4),inset_2px_2px_4px_rgba(0,0,0,0.5)] outline-none"
          style={{ background: '#1e1350' }}
        >
          {/* Main glowing blur behind toggle */}
          <div 
            className="absolute inset-0 rounded-full -z-10"
            style={{ background: '#1e1350', filter: 'blur(20px) saturate(400%)', opacity: 0.8 }}
          />
          <Plus size={34} strokeWidth={2.5} />
        </motion.button>

      </div>
    </div>
  );
}
