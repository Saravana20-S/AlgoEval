import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { 
  LayoutDashboard, Send, FileSearch, History, 
  User, LogOut, BrainCircuit, Bell, Menu,
  Terminal, Search, X, ChevronRight, Settings, WifiOff, Activity
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { auth } from '../api/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import axios from 'axios';

const StudentLayout = ({ children }) => {
  const { logout, loading: authLoading } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [internalLoading, setInternalLoading] = useState(true);
  
  const [profile, setProfile] = useState({
    name: "OPERATOR",
    email: "syncing...",
    photoURL: null 
  });

 
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          const token = await user.getIdToken();
         
          const res = await axios.get(`http://localhost:8000/api/v1/users/me`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          
          setProfile({
            name: res.data.name || user.displayName || user.email.split('@')[0],
            email: user.email,
            photoURL: user.photoURL || `https://api.dicebear.com/7.x/bottts/svg?seed=${user.email}`
          });
        } catch (err) {
          setProfile({
            name: user.displayName || user.email.split('@')[0],
            email: user.email,
            photoURL: user.photoURL || `https://api.dicebear.com/7.x/bottts/svg?seed=${user.email}`
          });
        } finally {
          setInternalLoading(false);
        }
      } else {
        navigate('/login');
      }
    });

    return () => {
      unsubscribe();
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [navigate]);

  if (authLoading || internalLoading) {
    return (
      <div className="h-screen w-full bg-[#0F172A] flex flex-col items-center justify-center">
        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white animate-bounce shadow-lg shadow-indigo-500/20">
          <BrainCircuit size={24} />
        </div>
        <p className="text-[9px] font-black text-indigo-400 uppercase tracking-[0.4em] mt-6 animate-pulse">Initializing Operator Node...</p>
      </div>
    );
  }


  if (!isOnline) {
    return (
      <div className="h-screen w-full bg-slate-900 flex flex-col items-center justify-center p-6 text-center">
        <WifiOff size={40} className="text-rose-500 mb-4 animate-pulse" />
        <h2 className="text-white font-black uppercase tracking-widest text-lg">Connection Severed</h2>
        <p className="text-slate-500 text-[10px] mt-2 max-w-xs font-bold uppercase tracking-widest">
          Local node disconnected from AlgoEval Mainframe.
        </p>
        <button onClick={() => window.location.reload()} className="mt-8 px-6 py-3 bg-indigo-600 text-white font-black text-[9px] rounded-lg uppercase tracking-[0.2em] hover:bg-indigo-500 transition-all">
          Re-establish Link
        </button>
      </div>
    );
  }

  const navigation = [
    { name: 'Console Home', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Challenge Bank', href: '/challenges', icon: Terminal },
    { name: 'Deploy Code', href: '/submit', icon: Send },
    { name: 'Review Metrics', href: '/evaluations', icon: FileSearch },
    { name: 'Log History', href: '/history', icon: History },
  ];

  const isNarrowPage = location.pathname === '/submit' || location.pathname === '/login';
  const maxWidthClass = isNarrowPage ? 'max-w-[500px]' : 'max-w-[1400px]';

  const SidebarContent = () => (
    <>
      <div className="flex items-center gap-3 mb-10 px-2 cursor-pointer" onClick={() => navigate('/dashboard')}>
        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
          <BrainCircuit size={22} />
        </div>
        <span className="text-sm font-black tracking-widest text-white uppercase italic leading-none">
          AlgoEval <span className="text-indigo-400 font-black">STUDENT</span>
        </span>
      </div>

      <nav className="flex-1 space-y-1.5 overflow-y-auto custom-scrollbar pr-2">
        <p className="text-[9px] font-black text-slate-600 uppercase tracking-[0.3em] mb-4 ml-2">Terminal Access</p>
        {navigation.map((item) => {
          const isActive = location.pathname === item.href;
          return (
            <Link
              key={item.name}
              to={item.href}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-4 py-3.5 rounded-xl text-[10px] font-black tracking-[0.15em] transition-all group ${
                isActive 
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/40' 
                : 'text-slate-500 hover:bg-slate-800/50 hover:text-slate-200'
              }`}
            >
              <item.icon size={18} strokeWidth={isActive ? 3 : 2} className={isActive ? "text-white" : "group-hover:text-indigo-400"} />
              {item.name.toUpperCase()}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto pt-6 space-y-4 border-t border-slate-800/50">
        <div 
            onClick={() => { navigate('/profile'); setSidebarOpen(false); }}
            className="bg-slate-800/30 border border-slate-700/30 rounded-2xl p-4 cursor-pointer hover:bg-slate-800/60 transition-all group"
        >
            <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-indigo-500/10 border border-indigo-500/20 overflow-hidden flex-shrink-0">
                    {profile.photoURL ? (
                        <img src={profile.photoURL} alt="Avatar" className="w-full h-full object-cover" />
                    ) : (
                        <div className="w-full h-full flex items-center justify-center bg-indigo-600 text-white font-bold text-xs uppercase">
                            {profile.name[0]}
                        </div>
                    )}
                </div>
                <div className="flex-1 min-w-0">
                    <p className="text-[10px] font-black text-white truncate uppercase italic">{profile.name}</p>
                    <p className="text-[8px] font-bold text-indigo-400/60 truncate uppercase tracking-tighter">Authorized Operator</p>
                </div>
                <ChevronRight size={14} className="text-slate-600 group-hover:text-white group-hover:translate-x-1 transition-all" />
            </div>
        </div>

        <button 
            onClick={logout}
            className="w-full flex items-center gap-3 px-4 py-4 rounded-xl text-[10px] font-black tracking-widest text-rose-500 hover:bg-rose-500/10 transition-all group"
        >
            <LogOut size={18} /> TERMINATE_SESSION
        </button>
      </div>
    </>
  );

  return (
    <div className="flex h-screen bg-[#F8FAFC] font-sans overflow-hidden">
      
      <aside className="hidden lg:flex w-72 bg-[#0F172A] flex-col p-6 z-30 shadow-2xl">
        <SidebarContent />
      </aside>

      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-20 bg-white border-b border-slate-100 px-4 md:px-8 flex justify-between items-center z-20">
          <div className="flex items-center gap-4">
            <button 
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg"
            >
                <Menu size={24} />
            </button>
            
            <div className={`hidden lg:flex items-center gap-3 border px-4 py-2.5 rounded-2xl w-80 focus-within:border-indigo-300 focus-within:bg-white transition-all ${isOnline ? 'bg-slate-50 border-slate-100' : 'bg-rose-50 border-rose-100'}`}>
                <Search size={16} className={isOnline ? "text-slate-400" : "text-rose-400"} />
                <input 
                    type="text" 
                    placeholder={isOnline ? "Search Logs or Challenges..." : "System Offline..."}
                    disabled={!isOnline}
                    className="bg-transparent border-none outline-none text-[11px] font-black text-slate-600 w-full placeholder:text-slate-300 uppercase tracking-widest"
                />
            </div>
          </div>

          <div className="flex items-center gap-3 md:gap-5">
            <div className={`hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full border ${isOnline ? 'bg-emerald-50 border-emerald-100' : 'bg-rose-50 border-rose-100 animate-pulse'}`}>
               <div className={`w-1.5 h-1.5 rounded-full ${isOnline ? 'bg-emerald-500' : 'bg-rose-500 animate-ping'}`} />
               <span className={`text-[9px] font-black uppercase tracking-widest ${isOnline ? 'text-emerald-700' : 'text-rose-700'}`}>
                 {isOnline ? 'Node Online' : 'Link Lost'}
               </span>
            </div>

            <button className="p-2.5 bg-slate-50 text-slate-400 rounded-xl hover:bg-indigo-50 hover:text-indigo-600 transition-all border border-slate-100 relative group">
                <Bell size={18} />
                <span className="absolute top-2 right-2 w-2 h-2 bg-indigo-500 rounded-full border-2 border-white group-hover:scale-110 transition-transform" />
            </button>

            <div className="h-8 w-[1px] bg-slate-100 hidden sm:block" />

            <div 
              className="flex items-center gap-3 cursor-pointer group pr-1"
              onClick={() => navigate('/profile')}
            >
              <div className="hidden sm:flex flex-col text-right">
                <p className="text-[10px] font-black text-slate-900 uppercase tracking-tighter leading-none group-hover:text-indigo-600 transition-colors italic">
                  {profile.name}
                </p>
                <p className="text-[8px] font-black text-indigo-500/60 uppercase tracking-[0.2em] mt-1">Operator Auth</p>
              </div>

              <div className="w-10 h-10 rounded-xl bg-slate-50 p-0.5 border border-slate-200 shadow-sm group-hover:border-indigo-500 transition-all overflow-hidden flex-shrink-0">
                {profile.photoURL ? (
                  <img src={profile.photoURL} alt="Header Avatar" className="w-full h-full object-cover rounded-lg" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-indigo-50 text-indigo-600 font-bold text-xs uppercase">
                    {profile.name[0]}
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-8 lg:p-10 custom-scrollbar scroll-smooth">
          <div className={`mx-auto transition-all duration-500 ease-in-out ${maxWidthClass}`}>
            {children}
          </div>
        </div>
      </main>
    </div>
  );
};

export default StudentLayout;



