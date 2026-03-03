
import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { 
  LayoutDashboard, Send, FileSearch, History, 
  User, LogOut, BrainCircuit, Bell, Menu,
  Terminal 
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { auth } from '../api/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import axios from 'axios';

const StudentLayout = ({ children }) => {
  const { logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  

  const [profile, setProfile] = useState({
    name: "Loading...",
    email: "",
    photoURL: ""
  });

  
  useEffect(() => {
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
            photoURL: user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.email}`
          });
        } catch (err) {
     
          setProfile({
            name: user.displayName || user.email.split('@')[0],
            email: user.email,
            photoURL: user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.email}`
          });
        }
      }
    });
    return () => unsubscribe();
  }, []);

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Challenge Bank', href: '/challenges', icon: Terminal },
    { name: 'Submit Work', href: '/submit', icon: Send },
    { name: 'Evaluations', href: '/evaluations', icon: FileSearch },
    { name: 'History', href: '/history', icon: History },
    { name: 'Profile', href: '/profile', icon: User },
  ];

  const isNarrowPage = location.pathname === '/submit' || location.pathname === '/login';
  const maxWidthClass = isNarrowPage ? 'max-w-[500px]' : 'max-w-[1400px]';

  return (
    <div className="min-h-screen bg-[#F4F7FE] flex flex-col md:flex-row font-sans overflow-x-hidden">
      
   
      <aside className="hidden md:flex w-72 bg-white border-r border-indigo-50 flex-col p-6 sticky top-0 h-screen z-30">
        <div className="flex items-center gap-3 mb-10 px-2 cursor-pointer" onClick={() => navigate('/dashboard')}>
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
            <BrainCircuit size={22} />
          </div>
          <span className="text-sm font-black tracking-widest text-slate-800 uppercase italic">AlgoEval</span>
        </div>

        <nav className="flex-1 space-y-2 overflow-y-auto">
          {navigation.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <Link
                key={item.name}
                to={item.href}
                className={`flex items-center gap-3 px-4 py-4 rounded-2xl text-[10px] font-black tracking-[0.15em] transition-all group ${
                  isActive 
                  ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-100' 
                  : 'text-slate-400 hover:bg-indigo-50 hover:text-indigo-600'
                }`}
              >
                <item.icon size={18} strokeWidth={isActive ? 3 : 2} />
                {item.name.toUpperCase()}
              </Link>
            );
          })}
        </nav>

        <button 
          onClick={logout}
          className="flex items-center gap-3 px-4 py-4 rounded-2xl text-[10px] font-black tracking-widest text-rose-500 hover:bg-rose-50 transition-all mt-auto group"
        >
          <LogOut size={18} /> TERMINATE SESSION
        </button>
      </aside>

     
      <main className="flex-1 flex flex-col min-w-0">
        
        <header className="bg-white/70 backdrop-blur-xl border-b border-indigo-50/50 px-6 md:px-10 py-4 flex justify-between items-center sticky top-0 z-20">
          <div className="md:hidden flex items-center gap-2">
             <BrainCircuit className="text-indigo-600" size={24} />
             <span className="text-xs font-black uppercase tracking-widest">AlgoEval</span>
          </div>

          <div className="hidden md:block">
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] mb-0.5">Student Console</p>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              <h2 className="text-xs font-bold text-slate-600 font-mono uppercase truncate max-w-[200px]">{profile.email}</h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button className="hidden sm:flex p-2.5 text-slate-400 hover:bg-white hover:shadow-sm rounded-xl transition-all">
              <Bell size={18} />
            </button>
            <div className="h-8 w-[1px] bg-slate-100 mx-2 hidden sm:block" />
            
          
            <div 
              className="flex items-center gap-3 pl-2 cursor-pointer group"
              onClick={() => navigate('/profile')}
            >
               <div className="text-right hidden lg:block">
                  <p className="text-[9px] font-black text-slate-800 uppercase tracking-tighter leading-none group-hover:text-indigo-600 transition-colors">
                    {profile.name}
                  </p>
                  <p className="text-[9px] font-bold text-emerald-500 uppercase tracking-widest mt-1">Verified Account</p>
               </div>
               <div className="w-10 h-10 rounded-2xl bg-slate-100 flex items-center justify-center border-2 border-white shadow-lg overflow-hidden transition-all group-hover:border-indigo-500">
                <img src={profile.photoURL} alt="User" className="w-full h-full object-cover" />
               </div>
            </div>
          </div>
        </header>

       
        <div className="flex-1 p-4 md:p-8 lg:p-12 w-full flex justify-center overflow-y-auto">
          <div className={`w-full transition-all duration-500 ease-in-out ${maxWidthClass}`}>
            {children}
          </div>
        </div>
      </main>

    
      <nav className="md:hidden bg-white/80 backdrop-blur-xl border-t border-indigo-50 px-2 py-3 flex justify-around items-center sticky bottom-0 z-30 shadow-[0_-10px_40px_rgba(0,0,0,0.05)]">
        {navigation.map((item) => {
          const isActive = location.pathname === item.href;
          return (
            <Link key={item.name} to={item.href} className="relative group">
              <div className={`p-3 rounded-2xl transition-all duration-300 ${
                isActive ? 'bg-indigo-600 text-white shadow-lg -translate-y-2' : 'text-slate-400'
              }`}>
                <item.icon size={20} strokeWidth={isActive ? 3 : 2} />
              </div>
            </Link>
          );
        })}
      </nav>
    </div>
  );
};

export default StudentLayout;