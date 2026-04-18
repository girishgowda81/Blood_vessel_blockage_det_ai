import { Link, useLocation } from 'react-router-dom';
import { Activity, LayoutDashboard, Users, UploadCloud } from 'lucide-react';
import { motion } from 'framer-motion';

const Sidebar = () => {
  const location = useLocation();

  const links = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'New Scan', path: '/scan', icon: UploadCloud },
    { name: 'Patients', path: '/patients', icon: Users },
  ];

  return (
    <div className="w-64 h-screen glass-panel fixed left-0 top-0 border-r border-white/5 flex flex-col items-center py-8">
      {/* Brand */}
      <div className="flex items-center gap-3 mb-10 w-full px-6">
        <div className="bg-primary/20 p-2 rounded-xl text-primary">
          <Activity size={28} />
        </div>
        <div>
          <h1 className="text-xl font-bold text-white uppercase tracking-tight">VascuScan AI</h1>
          <p className="text-xs text-textMuted tracking-wider">CLINICAL</p>
        </div>
      </div>

      {/* Nav Links */}
      <nav className="w-full flex-1 px-4 space-y-2">
        {links.map((link) => {
          const isActive = location.pathname === link.path;
          return (
            <Link
              key={link.name}
              to={link.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 relative overflow-hidden group ${
                isActive ? 'text-white font-medium bg-primary/10' : 'text-textMuted hover:text-white hover:bg-white/5'
              }`}
            >
              <link.icon size={20} className={isActive ? 'text-primary' : 'group-hover:text-white'} />
              <span>{link.name}</span>
              {isActive && (
                <motion.div 
                  layoutId="activeTab"
                  className="absolute left-0 top-0 w-1 h-full bg-primary rounded-r-full shadow-[0_0_10px_rgba(59,130,246,0.8)]"
                />
              )}
            </Link>
          );
        })}
      </nav>

      {/* User info mock */}
      <div className="w-full px-4 mt-auto">
        <div className="glass-panel rounded-xl p-4 flex items-center gap-3 border border-white/10">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary to-purple-600 flex items-center justify-center font-bold shadow-[0_0_15px_rgba(59,130,246,0.3)]">
            DR
          </div>
          <div>
            <p className="font-medium text-sm">Dr. Smith</p>
            <p className="text-xs text-textMuted">Cardiologist</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default function Layout({ children }) {
  return (
    <div className="flex min-h-screen bg-background text-textMain relative overflow-hidden">
      {/* Abstract Background Orbs */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-primary/5 blur-[120px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-accent/5 blur-[120px]" />
      </div>

      <Sidebar />
      <main className="ml-64 flex-1 p-8 lg:p-12 h-screen overflow-y-auto z-10 custom-scrollbar">
        {children}
      </main>
    </div>
  );
}
