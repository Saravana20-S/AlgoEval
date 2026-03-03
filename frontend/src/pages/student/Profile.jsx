

import React, { useState, useEffect } from 'react';
import { 
  User, Mail, Shield, Bell, Key, LogOut, 
  Settings, Award, Activity, BarChart3, 
  CheckCircle2, Clock, Zap, Globe, Trash2,
  TrendingUp, Fingerprint, Database, Cpu, HardDrive,
  ChevronRight 
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import apiClient from '../../api/client'; 
import toast from 'react-hot-toast';

const Profile = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({ total: 0, avgScore: 0, avgComplexity: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfileStats = async () => {
      if (!user) return;
      try {
        const response = await apiClient.get('/history/');
        const history = response.data.data || [];
        const total = history.length;
        const avg = total > 0 
          ? (history.reduce((acc, curr) => acc + (curr.metadata?.score_percentage || 0), 0) / total).toFixed(0)
          : 0;
        const complexity = total > 0
          ? (history.reduce((acc, curr) => acc + (curr.logic_structure?.metadata?.complexity_score || 0), 0) / total).toFixed(1)
          : 0;

        setStats({ total, avgScore: avg, avgComplexity: complexity });
      } catch (err) {
        console.error("Profile Sync Error:", err);
        toast.error("Failed to sync logic metrics");
      } finally {
        setLoading(false);
      }
    };
    fetchProfileStats();
  }, [user]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
      toast.success("V3 Terminal Session Ended");
    } catch (error) {
      toast.error("Logout Protocol Failed");
    }
  };

  const avatarUrl = user?.email 
    ? `https://api.dicebear.com/7.x/bottts/svg?seed=${user.email}&backgroundColor=0f172a` 
    : null;

  return (
    <div className="max-w-6xl mx-auto space-y-8 p-4 md:p-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      
   
      <div className="flex justify-between items-center border-b border-slate-200 pb-8">
        <div className="flex items-center gap-4">
            <div className="p-3 bg-indigo-600 rounded-2xl text-white shadow-xl shadow-indigo-200">
                <Fingerprint size={24} />
            </div>
            <div>
                <h1 className="text-3xl font-black text-slate-900 tracking-tighter uppercase italic">Operator<span className="text-indigo-600">_</span>Identity</h1>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em]">Access Level: Administrator // V3-Core</p>
            </div>
        </div>
        <button 
          onClick={handleLogout}
          className="group flex items-center gap-3 px-6 py-3 bg-white text-rose-500 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-rose-500 hover:text-white transition-all shadow-sm border border-slate-100"
        >
          <LogOut size={16} className="group-hover:-translate-x-1 transition-transform" /> Terminate Session
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
 
        <div className="lg:col-span-4 space-y-6">
            <div className="relative bg-white rounded-[40px] p-8 border border-slate-100 shadow-sm overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-indigo-500/20 to-transparent" />
                
                <div className="flex flex-col items-center text-center">
                    <div className="relative group mb-6">
                        <div className="w-32 h-32 rounded-[35px] bg-slate-900 overflow-hidden border-4 border-white shadow-2xl transition-transform group-hover:scale-105 duration-500 flex items-center justify-center">
                    
                            {avatarUrl ? (
                              <img 
                                  src={avatarUrl} 
                                  alt="Operator Avatar"
                                  className="w-full h-full object-cover p-2"
                              />
                            ) : (
                              <User className="text-slate-700" size={48} />
                            )}
                        </div>
                        <div className="absolute -bottom-2 -right-2 bg-emerald-500 text-white p-2 rounded-xl border-4 border-white">
                            <Shield size={18} strokeWidth={3} />
                        </div>
                    </div>

                    <h2 className="text-2xl font-black text-slate-900 uppercase italic tracking-tight">{user?.displayName || "Student_01"}</h2>
                    <p className="text-[11px] font-mono font-bold text-slate-400 mt-1">{user?.email}</p>
                    
                    <div className="mt-8 w-full grid grid-cols-2 gap-4">
                        <div className="p-4 bg-slate-50 rounded-3xl border border-slate-100">
                            <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Logic</p>
                            <p className="text-xl font-black text-slate-900">{stats.total}</p>
                        </div>
                        <div className="p-4 bg-slate-50 rounded-3xl border border-slate-100">
                            <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Avg Complexity</p>
                            <p className="text-xl font-black text-indigo-600">{stats.avgComplexity}</p>
                        </div>
                    </div>

                    <div className="mt-4 w-full p-6 bg-indigo-600 rounded-[2.5rem] text-white shadow-xl shadow-indigo-100 relative overflow-hidden group">
                        <div className="relative z-10">
                            <p className="text-[9px] font-black uppercase tracking-[0.3em] opacity-60 mb-2">Performance Index</p>
                            <div className="flex items-baseline gap-1">
                                <span className="text-5xl font-black tracking-tighter italic">{stats.avgScore}</span>
                                <span className="text-xl font-bold opacity-60">%</span>
                            </div>
                        </div>
                        <Activity className="absolute -right-4 -bottom-4 w-24 h-24 opacity-10 group-hover:scale-110 transition-transform" />
                    </div>
                </div>
            </div>

            <div className="bg-[#0F172A] p-8 rounded-[40px] text-white space-y-4">
                <div className="flex items-center gap-3 border-b border-slate-800 pb-4">
                    <Database size={16} className="text-indigo-400" />
                    <span className="text-[9px] font-black tracking-[0.3em] uppercase">Storage_Telemetry</span>
                </div>
                <div className="space-y-3">
                    <div className="flex justify-between text-[10px]">
                        <span className="text-slate-500 font-bold uppercase">Cloud Provider</span>
                        <span className="font-mono text-indigo-400 uppercase">MongoDB Atlas</span>
                    </div>
                    <div className="flex justify-between text-[10px]">
                        <span className="text-slate-500 font-bold uppercase">Region</span>
                        <span className="font-mono text-indigo-400 uppercase">aws-us-east-1</span>
                    </div>
                </div>
            </div>
        </div>

      
        <div className="lg:col-span-8 space-y-8">
            <div className="bg-white rounded-[40px] p-8 border border-slate-100 shadow-sm">
                <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-3">
                        <div className="w-1.5 h-6 bg-indigo-600 rounded-full" />
                        <h3 className="text-xs font-black uppercase tracking-widest text-slate-800">Normalization_Benchmark</h3>
                    </div>
                    <div className="px-3 py-1 bg-slate-100 rounded-full text-[8px] font-black text-slate-500 uppercase tracking-widest">Global Rank: #12</div>
                </div>

                <div className="relative h-4 w-full bg-slate-100 rounded-full overflow-hidden mb-4">
                    <div 
                        className="absolute h-full bg-gradient-to-r from-indigo-600 to-indigo-400 rounded-full transition-all duration-1000 shadow-[0_0_15px_rgba(79,70,229,0.4)]"
                        style={{ width: `${stats.avgScore}%` }}
                    />
                </div>
                <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">
                    <span>Baseline: 0%</span>
                    <span className="text-indigo-600">Current: {stats.avgScore}%</span>
                    <span>Target: 100%</span>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[
                    { icon: <Mail size={18} />, label: "Email Node", val: user?.email, secure: true },
                    { icon: <Globe size={18} />, label: "System Locale", val: "EN-US / Logic-V3", secure: false },
                    { icon: <Cpu size={18} />, label: "Processing Engine", val: "AI-Rubric Gen 2", secure: false },
                    { icon: <HardDrive size={18} />, label: "Persistence", val: "Active Node-01", secure: false }
                ].map((item, idx) => (
                    <div key={idx} className="bg-white p-6 rounded-[30px] border border-slate-100 hover:border-indigo-200 transition-all group">
                        <div className="flex items-center gap-4 mb-3">
                            <div className="p-3 bg-slate-50 rounded-2xl text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
                                {item.icon}
                            </div>
                            <div>
                                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{item.label}</p>
                                <p className="text-xs font-bold text-slate-800 truncate max-w-[150px]">{item.val}</p>
                            </div>
                        </div>
                        {item.secure ? (
                            <span className="inline-block px-3 py-1 bg-slate-100 rounded-lg text-[8px] font-black text-slate-400 uppercase tracking-widest mt-2 italic">Secured Identity</span>
                        ) : (
                            <button className="text-[9px] font-black text-indigo-600 uppercase tracking-[0.2em] mt-2 flex items-center gap-1 hover:gap-2 transition-all">
                                Update_Module <ChevronRight size={10} />
                            </button>
                        )}
                    </div>
                ))}
            </div>

            <div className="bg-rose-50/30 border border-rose-100/50 p-8 rounded-[40px] flex items-center justify-between group overflow-hidden relative">
                <div className="relative z-10">
                    <h4 className="text-[10px] font-black text-rose-500 uppercase tracking-[0.3em] mb-1">System Wipe</h4>
                    <p className="text-xs font-bold text-slate-600">Decommission history and logic metadata.</p>
                </div>
                <button className="relative z-10 p-4 bg-white text-rose-500 rounded-2xl shadow-sm hover:bg-rose-500 hover:text-white transition-all">
                    <Trash2 size={20} />
                </button>
                <Trash2 className="absolute -right-4 -bottom-4 w-24 h-24 text-rose-500 opacity-[0.03] group-hover:scale-110 transition-transform" />
            </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;