


import React, { useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { 
  History, Users, Layers, Trophy, BarChart3, ShieldCheck, 
  UserCircle, LogOut, Menu, X, WifiOff, Activity, Bell, Loader2
} from 'lucide-react';
import { auth } from '../api/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { toast } from 'react-hot-toast';

const EvaluatorLayout = () => {
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [authLoading, setAuthLoading] = useState(true);
  const [userProfile, setUserProfile] = useState({
    name: "ROOT_EVALUATOR",
    email: "",
    photoURL: ""
  });

  
  useEffect(() => {
    const handleStatusChange = () => {
      const online = navigator.onLine;
      setIsOnline(online);
      if (!online) toast.error("Uplink Severed: Local Cache Mode Active", { icon: '📡' });
      else toast.success("Mainframe Reconnected", { icon: '⚡' });
    };

    window.addEventListener('online', handleStatusChange);
    window.addEventListener('offline', handleStatusChange);
    
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUserProfile({
          name: user.displayName || "EVALUATOR_NODE",
          email: user.email,
          photoURL: user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.email}`
        });
        setAuthLoading(false);
      } else {
        
        navigate('/login', { replace: true });
      }
    });

    return () => {
      unsubscribe();
      window.removeEventListener('online', handleStatusChange);
      window.removeEventListener('offline', handleStatusChange);
    };
  }, [navigate]);

  // --- STAGE 1: SYSTEM INITIALIZATION (LOCKED) ---
  if (authLoading) {
    return (
      <div className="h-screen w-full bg-[#020617] flex flex-col items-center justify-center space-y-6">
        <div className="relative">
            <div className="w-20 h-20 border-2 border-indigo-500/20 rounded-full animate-ping absolute inset-0" />
            <div className="w-20 h-20 border-t-4 border-indigo-500 rounded-full animate-spin relative z-10" />
        </div>
        <div className="text-center">
            <h2 className="text-white font-black text-xl italic tracking-tighter uppercase">ALGO EVAL</h2>
            <p className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.5em] animate-pulse mt-2">Authenticating_Node_Permissions...</p>
        </div>
      </div>
    );
  }

  // --- STAGE 2: UPLINK FAILURE (MANDATORY OVERLAY) ---
  
  if (!isOnline) {
    return (
      <div className="h-screen w-full bg-[#020617] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-24 h-24 bg-rose-500/10 rounded-full flex items-center justify-center mb-6 border border-rose-500/20">
            <WifiOff size={40} className="text-rose-500 animate-bounce" />
        </div>
        <h2 className="text-white font-black uppercase tracking-tighter text-3xl italic">Connection Severed</h2>
        <p className="text-slate-500 text-[10px] mt-4 max-w-sm font-bold uppercase tracking-[0.2em] leading-loose">
          Secure biometric sync requires an active uplink. Access to the grading vault is restricted until a stable 256-bit connection is re-established.
        </p>
        <button 
            onClick={() => window.location.reload()} 
            className="mt-10 px-10 py-4 bg-white text-[#020617] font-black text-[10px] rounded-2xl uppercase tracking-[0.2em] hover:bg-indigo-500 hover:text-white transition-all shadow-2xl shadow-indigo-500/20 border-none"
        >
          Re-Initialize Terminal
        </button>
      </div>
    );
  }


  const navItems = [
    { name: 'Grading Queue', path: '/faculty/dashboard', icon: <History size={18}/> },
    { name: 'Student Registry', path: '/faculty/students', icon: <Users size={18}/> },
    { name: 'Rubric Lab', path: '/faculty/rubrics', icon: <Layers size={18}/> },
    { name: 'Leaderboards', path: '/faculty/analytics', icon: <Trophy size={18}/> },
    { name: 'Performance AI', path: '/faculty/insights', icon: <BarChart3 size={18}/> },
  ];

  const handleLogout = async () => {
    const loadingToast = toast.loading("Clearing node memory...");
    try {
      await auth.signOut();
      toast.success("Terminal Session Terminated", { id: loadingToast });
      navigate('/login');
    } catch (error) {
      toast.error("Error clearing session", { id: loadingToast });
    }
  };

  const NavContent = () => (
    <div className="flex flex-col h-full overflow-y-auto">
      <div className="mb-10 px-2 flex items-center gap-4 border-b border-slate-800/50 pb-8">
        <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-2xl shadow-indigo-500/40 rotate-3">
          <ShieldCheck size={28} className="text-white" />
        </div>
        <div>
          <h1 className="font-black text-2xl tracking-tighter uppercase italic leading-none text-white">ALGO<span className="text-indigo-400">EVAL</span></h1>
          <p className="text-[8px] font-black text-slate-500 uppercase tracking-[0.3em] mt-1.5">Evaluator Node v2.0</p>
        </div>
      </div>

      <nav className="flex-1 space-y-2.5">
        <p className="text-[9px] font-black text-slate-700 uppercase tracking-[0.4em] mb-4 ml-4">Terminal Operations</p>
        {navItems.map((item) => (
          <NavLink 
            key={item.name} to={item.path}
            onClick={() => setIsMobileMenuOpen(false)}
            className={({isActive}) => `
              flex items-center gap-4 px-5 py-4 rounded-2xl transition-all font-black text-[10px] uppercase tracking-[0.15em] border border-transparent
              ${isActive 
                ? 'bg-indigo-600 text-white shadow-2xl shadow-indigo-900/50 translate-x-1 border-indigo-400/20' 
                : 'text-slate-500 hover:text-slate-200 hover:bg-slate-800/40 hover:translate-x-1'}
            `}
          >
            {item.icon} {item.name}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto pt-8 space-y-2">
        <NavLink 
          to="/faculty/profile" 
          onClick={() => setIsMobileMenuOpen(false)}
          className={({isActive}) => `flex items-center gap-4 px-5 py-4 rounded-2xl transition-all font-black text-[10px] uppercase tracking-wider ${isActive ? 'bg-slate-800 text-white' : 'text-slate-500 hover:text-white'}`}
        >
          <UserCircle size={18}/> Identity Core
        </NavLink>
        <button 
          onClick={handleLogout}
          className="w-full flex items-center gap-4 px-5 py-5 rounded-2xl text-rose-500 hover:bg-rose-500/10 transition-all text-[10px] font-black uppercase tracking-[0.2em] border border-transparent hover:border-rose-500/20"
        >
          <LogOut size={18}/> Terminate Sync
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F1F5F9]">
     
      <aside className="hidden lg:flex w-80 bg-[#020617] text-white flex-col p-8 fixed h-full shadow-[10px_0_30px_-15px_rgba(0,0,0,0.5)] z-40">
        <NavContent />
      </aside>

      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md" onClick={() => setIsMobileMenuOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 bg-[#020617] p-6 shadow-2xl animate-in slide-in-from-left duration-300">
             <button onClick={() => setIsMobileMenuOpen(false)} className="absolute top-6 right-6 text-slate-400"><X /></button>
             <NavContent />
          </aside>
        </div>
      )}

      <div className="lg:ml-80 flex-1 flex flex-col w-full overflow-x-hidden">
      
        <header className="h-24 bg-white/80 backdrop-blur-md border-b border-slate-200/60 px-6 md:px-12 flex items-center justify-between sticky top-0 z-30 shadow-sm">
          <div className="flex items-center gap-6">
            <button onClick={() => setIsMobileMenuOpen(true)} className="lg:hidden p-3 text-slate-600 bg-slate-100 rounded-2xl">
              <Menu size={22} />
            </button>
            
            <div className={`hidden sm:flex items-center gap-3 px-5 py-2.5 rounded-2xl border transition-all ${isOnline ? 'bg-emerald-50 border-emerald-100/50' : 'bg-rose-50 border-rose-100 animate-pulse'}`}>
               <div className={`w-2 h-2 rounded-full ${isOnline ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`} />
               <span className={`text-[9px] font-black uppercase tracking-[0.2em] ${isOnline ? 'text-emerald-700' : 'text-rose-700'}`}>
                 {isOnline ? 'Terminal_Linked' : 'Terminal_Offline'}
               </span>
            </div>
          </div>

          <div className="flex items-center gap-4 md:gap-8">
            <div className="hidden md:flex flex-col text-right">
                <p className="text-[11px] font-black text-slate-900 uppercase italic tracking-tighter leading-none">{userProfile.name}</p>
                <p className="text-[8px] font-black text-indigo-500 uppercase tracking-widest mt-1.5">Access Level: Admin</p>
            </div>
            
            <div onClick={() => navigate('/faculty/profile')} className="w-12 h-12 rounded-2xl border-4 border-white shadow-xl overflow-hidden bg-slate-200 hover:scale-105 transition-all cursor-pointer ring-1 ring-slate-200">
                <img src={userProfile.photoURL} alt="avatar" className="w-full h-full object-cover" />
            </div>
          </div>
        </header>

       
        <main className="p-6 md:p-12 w-full max-w-[1600px] mx-auto animate-in fade-in slide-in-from-bottom-2 duration-500">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default EvaluatorLayout;