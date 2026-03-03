

import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, Users, BarChart3, Database, 
  Settings, LogOut, Bell, Menu, X, 
  Activity, Zap, FileWarning, Lock, WifiOff
} from 'lucide-react';
import { Link, useLocation, useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const AdminLayout = ({ children }) => {
  const { logout, user, loading } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [isScalingMode, setIsScalingMode] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (loading) {
    return (
      <div className="h-screen w-full bg-[#020617] flex flex-col items-center justify-center">
        <div className="w-16 h-16 border-4 border-rose-500/20 border-t-rose-500 rounded-full animate-spin mb-6" />
        <span className="text-[10px] font-black text-rose-500 uppercase tracking-[0.4em] animate-pulse">
          Authenticating Root Authority...
        </span>
      </div>
    );
  }

  if (!isOnline && !user) {
    return (
      <div className="h-screen w-full bg-slate-900 flex flex-col items-center justify-center p-6 text-center">
        <WifiOff size={48} className="text-rose-500 mb-4 animate-bounce" />
        <h2 className="text-white font-black uppercase tracking-tighter text-2xl">Mainframe Link Severed</h2>
        <p className="text-slate-400 text-xs mt-2 max-w-xs font-bold uppercase tracking-widest">
          Network unavailable. Security protocol prevents fallback to public dashboard.
        </p>
        <button onClick={() => window.location.reload()} className="mt-8 px-8 py-3 bg-rose-600 text-white font-black text-[10px] rounded-xl uppercase tracking-widest">
          Attempt Reconnection
        </button>
      </div>
    );
  }


  if (!user || user.role !== 'admin') {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const navigation = [
    { name: 'Admin Console', href: '/admin/dashboard', icon: BarChart3 },
    { name: 'User Management', href: '/admin/users', icon: Users },
    { name: 'Challenge CRUD', href: '/admin/challenges', icon: Database },
    { name: 'Evaluation Reports', href: '/admin/reports', icon: FileWarning },
    { name: 'System Settings', href: '/admin/settings', icon: Settings },
  ];

  const SidebarContent = () => (
    <div className="flex flex-col h-full py-6 px-4">
      <div className="flex items-center gap-3 mb-10 px-2 cursor-pointer" onClick={() => navigate('/admin/dashboard')}>
        <div className="w-10 h-10 bg-rose-600 rounded-xl flex items-center justify-center text-white shadow-lg">
          <ShieldCheck size={22} />
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-black tracking-widest text-white uppercase italic leading-none">
            AlgoEval <span className="text-rose-400 font-black">ADMIN</span>
          </span>
          <span className="text-[8px] font-bold text-rose-500/80 tracking-[0.3em] uppercase mt-1">Root Authority</span>
        </div>
      </div>

      <nav className="flex-1 space-y-1.5 overflow-y-auto custom-scrollbar">
        {navigation.map((item) => {
          const isActive = location.pathname === item.href;
          return (
            <Link
              key={item.name}
              to={item.href}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-4 py-3.5 rounded-xl text-[10px] font-black tracking-[0.2em] transition-all group ${
                isActive 
                ? 'bg-rose-600 text-white shadow-lg shadow-rose-900/40' 
                : 'text-slate-500 hover:bg-slate-800/50 hover:text-slate-200'
              }`}
            >
              <item.icon size={18} strokeWidth={isActive ? 3 : 2} />
              {item.name.toUpperCase()}
            </Link>
          );
        })}
      </nav>

      <div className="mt-6 p-4 bg-slate-800/40 border border-slate-700/50 rounded-2xl">
        <div className="flex items-center justify-between mb-3">
          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Auto-Scale</p>
          <button 
            onClick={() => setIsScalingMode(!isScalingMode)}
            className={`w-9 h-5 rounded-full transition-all relative ${isScalingMode ? 'bg-emerald-500' : 'bg-slate-600'}`}
          >
            <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${isScalingMode ? 'left-5' : 'left-1'}`} />
          </button>
        </div>
        <div className="flex items-center gap-2">
            <Zap size={12} className={isScalingMode ? "text-emerald-400 animate-pulse" : "text-slate-600"} />
            <p className="text-[8px] font-bold text-slate-500 uppercase italic">
              {isScalingMode ? 'Burst Mode Active' : 'Optimal Capacity'}
            </p>
        </div>
      </div>

      <div className="mt-6 pt-6 border-t border-slate-800/50">
        <div className="flex items-center gap-3 px-2 mb-4 group cursor-pointer" onClick={() => navigate('/admin/profile')}>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-rose-600 to-rose-400 flex items-center justify-center text-white font-black shadow-lg">
            <Lock size={18} strokeWidth={3} />
          </div>
          <div className="flex flex-col overflow-hidden">
            <span className="text-[10px] font-black text-white uppercase truncate group-hover:text-rose-400 transition-colors">
              {user?.name || 'ROOT_OPERATOR'}
            </span>
            <span className="text-[8px] font-bold text-slate-500 truncate uppercase tracking-tighter italic text-rose-500/80">Admin Profile</span>
          </div>
        </div>
        
        <button onClick={logout} className="w-full flex items-center gap-3 px-4 py-4 rounded-xl text-[10px] font-black tracking-widest text-slate-400 hover:bg-rose-500/10 hover:text-rose-500 transition-all">
          <LogOut size={18} /> TERMINATE_SESSION
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-[#F1F5F9] font-sans overflow-hidden">
      <aside className="hidden lg:flex w-72 bg-[#020617] flex-col z-30 shadow-2xl">
        <SidebarContent />
      </aside>

      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-20 bg-white border-b border-slate-200 px-4 md:px-8 flex justify-between items-center z-20">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg">
              <Menu size={24} />
            </button>
            <div className={`hidden sm:flex items-center gap-2 px-4 py-2 rounded-xl border transition-all ${isOnline ? 'bg-slate-50 border-slate-100' : 'bg-rose-50 border-rose-100 animate-pulse'}`}>
               <Activity size={14} className={isOnline ? "text-emerald-500" : "text-rose-500"} />
               <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">
                 {isOnline ? 'System Live' : 'Mainframe Offline'}
               </span>
            </div>
          </div>

          <div className="flex items-center gap-3 md:gap-6">
            <button className="p-2.5 bg-slate-50 text-slate-400 rounded-xl hover:text-rose-500 transition-all relative">
              <Bell size={18} />
              <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-rose-500 rounded-full border-2 border-white" />
            </button>
            <div className="h-8 w-[1px] bg-slate-200 hidden sm:block" />
            <div className="flex items-center gap-3 pl-2 cursor-pointer group" onClick={() => navigate('/admin/profile')}>
              <div className="hidden sm:flex flex-col text-right">
                <span className="text-[11px] font-black text-slate-900 uppercase leading-none mb-1 group-hover:text-rose-600 transition-colors italic">
                  {user?.name || "ADMIN_SEC_01"}
                </span>
                <span className="text-[8px] font-bold text-rose-500 uppercase tracking-[0.2em] leading-none">
                  ADMIN AUTHORITY
                </span>
              </div>
              <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-rose-400 border border-slate-800 shadow-sm group-hover:border-rose-500 group-hover:shadow-rose-500/20 transition-all">
                <ShieldCheck size={20} strokeWidth={2.5} />
              </div>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar bg-slate-50/50">
          <div className="max-w-[1600px] mx-auto">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;