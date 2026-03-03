


import React, { useEffect, useState } from 'react';
import { 
  Zap, Target, ChevronRight, Activity,
  AlertCircle, Clock, Loader2, BarChart3, 
  TrendingUp, Code2, ShieldCheck, BrainCircuit,
  Cpu, ZapOff, Layers
} from 'lucide-react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';
import { auth } from '../../api/firebase'; 
import toast from 'react-hot-toast';

const Dashboard = () => {
  const { user, loading: authLoading } = useAuth();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState({ 
    avgScore: 0, 
    total: 0, 
    avgComplexity: 0,
    topFailedRubric: "INITIALIZING..."
  });

  useEffect(() => {
    const fetchRealTimeData = async () => {
     
      const currentUser = auth.currentUser;
      
      if (!user || !currentUser) {
    
        return;
      }

      try {
      
        if (typeof currentUser.getIdToken !== 'function') {
          throw new Error("Auth Node Desynced: Methods not found on user object.");
        }

        const token = await currentUser.getIdToken(true);
        const response = await axios.get('http://127.0.0.1:8000/api/v1/history/', {
          headers: { Authorization: `Bearer ${token}` }
        });

        const history = response.data.data || [];
        const total = history.length;
      
        const avg = total > 0 
          ? (history.reduce((acc, curr) => acc + (curr.metadata?.score_percentage || 0), 0) / total).toFixed(0)
          : 0;
        
        const complexity = total > 0
          ? (history.reduce((acc, curr) => acc + (curr.logic_structure?.metadata?.complexity_score || 0), 0) / total).toFixed(1)
          : 0;

        const failedCounts = {};
        history.forEach(sub => {
          sub.evaluation?.breakdown?.forEach(item => {
            if (item.status === "FAILED") {
              failedCounts[item.name] = (failedCounts[item.name] || 0) + 1;
            }
          });
        });
        
        const topFailed = Object.keys(failedCounts).length > 0 
          ? Object.keys(failedCounts).reduce((a, b) => failedCounts[a] > failedCounts[b] ? a : b)
          : "Standard Scaffolding";

        setData(history);
        setMetrics({ avgScore: avg, total: total, avgComplexity: complexity, topFailedRubric: topFailed });
        setLoading(false);
      } catch (err) {
        console.error("Dashboard Sync Error:", err);
       
        if (!loading) toast.error("Atlas Production Uplink Failed");
      }
    };


    if (!authLoading) {
      fetchRealTimeData();
    }
  }, [user, authLoading]);


  if (loading || authLoading) return (
    <div className="w-full h-[70vh] flex flex-col items-center justify-center space-y-4">
      <div className="relative">
        <div className="absolute inset-0 bg-indigo-500/20 blur-3xl rounded-full animate-pulse" />
        <Loader2 className="animate-spin text-slate-900 relative z-10" size={48} strokeWidth={1} />
      </div>
      <span className="text-[10px] font-black tracking-[0.6em] text-slate-400 uppercase animate-pulse">Syncing_Node_Data...</span>
    </div>
  );

  return (
    <div className="max-w-[1400px] mx-auto space-y-8 p-2 md:p-0 animate-in fade-in slide-in-from-bottom-6 duration-700">
      
   
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 bg-slate-900 px-3 py-1 rounded-full border border-slate-800">
            <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
            <span className="text-[8px] font-black text-slate-400 uppercase tracking-[0.3em]">System.Status: Active</span>
          </div>
          <h1 className="text-6xl font-black text-slate-900 tracking-tighter uppercase italic leading-none">
            Dashboard<span className="text-indigo-600 not-italic">.</span>
          </h1>
        </div>
        
        <div className="hidden lg:flex items-center gap-4 bg-white p-4 rounded-3xl border border-slate-100 shadow-sm">
           <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400">
             <Activity size={20} />
           </div>
           <div>
             <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none">Uptime Connectivity</p>
             <p className="text-sm font-bold text-slate-800 mt-1">99.9% Node Integrity</p>
           </div>
        </div>
      </section>


      <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
        
    
        <div className="md:col-span-2 bg-[#020617] p-8 rounded-[2.5rem] relative overflow-hidden group border border-slate-800 shadow-2xl">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 blur-[100px] rounded-full group-hover:bg-indigo-500/10 transition-all duration-700" />
          <div className="relative z-10 flex flex-col h-full">
            <div className="flex justify-between items-start mb-8">
                <div className="bg-indigo-500/10 text-indigo-400 p-3 rounded-2xl border border-indigo-500/20">
                    <ShieldCheck size={28} />
                </div>
                <div className="text-right">
                    <p className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em]">Accuracy Rating</p>
                    <p className="text-xs font-bold text-slate-500 italic uppercase">Operator Level 1</p>
                </div>
            </div>
            <div className="mt-auto">
                <h2 className="text-7xl font-black text-white tracking-tighter italic">{metrics.avgScore}%</h2>
                <div className="flex items-center gap-3 mt-4">
                    <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                        <div className="h-full bg-indigo-500 transition-all duration-[2s] ease-out" style={{ width: `${metrics.avgScore}%` }} />
                    </div>
                    <span className="text-[10px] font-black text-slate-500 tracking-widest uppercase">Target 100</span>
                </div>
            </div>
          </div>
        </div>


        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm group hover:border-indigo-500/50 transition-all duration-500">
          <div className="bg-amber-50 text-amber-600 p-3 rounded-2xl mb-12 inline-block">
            <Cpu size={24} />
          </div>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Mean Complexity</p>
          <div className="flex items-baseline gap-1">
            <p className="text-5xl font-black text-slate-800 tracking-tighter italic leading-none">{metrics.avgComplexity}</p>
            <span className="text-xs font-black text-amber-500 uppercase tracking-tighter">O(n)</span>
          </div>
          <p className="text-[9px] font-bold text-slate-400 mt-6 tracking-widest uppercase leading-relaxed border-t border-slate-50 pt-4">
            Logical density across deployed production submissions.
          </p>
        </div>

        <div className="bg-indigo-600 p-8 rounded-[2.5rem] text-white shadow-xl shadow-indigo-200 group relative overflow-hidden">
          <Layers className="absolute -right-4 -bottom-4 text-white/10 w-32 h-32 rotate-12" />
          <div className="relative z-10 flex flex-col h-full justify-between">
            <div className="bg-white/10 p-3 rounded-2xl w-fit backdrop-blur-md">
                <BarChart3 size={24} />
            </div>
            <div>
                <p className="text-[10px] font-black text-indigo-100 uppercase tracking-widest mb-1">Challenge Vault</p>
                <p className="text-6xl font-black tracking-tighter italic leading-none">{metrics.total}</p>
                <p className="text-[9px] font-black text-indigo-200 mt-4 uppercase tracking-[0.2em] flex items-center gap-2">
                    <TrendingUp size={12} /> Sync: Online
                </p>
            </div>
          </div>
        </div>
      </section>

  
      <section className="space-y-6">
        <div className="flex justify-between items-center px-2">
          <div className="flex items-center gap-3">
             <div className="w-1.5 h-6 bg-indigo-600 rounded-full" />
             <h3 className="text-sm font-black text-slate-900 uppercase tracking-[0.3em]">Recent Deployments</h3>
          </div>
          <Link to="/history" className="group flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-indigo-600 transition-all">
            Open Production Logs <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {data.length > 0 ? data.slice(0, 3).map((act, idx) => (
            <Link 
              to="/history" 
              key={act._id?.$oid || idx} 
              className="group flex flex-col md:flex-row md:items-center justify-between bg-white border border-slate-100 p-6 rounded-[2rem] hover:border-indigo-600/20 hover:shadow-xl hover:shadow-slate-200/50 transition-all duration-300"
            >
              <div className="flex items-center gap-6">
                <div className="w-14 h-14 bg-[#0F172A] rounded-2xl flex flex-col items-center justify-center text-white shadow-lg group-hover:bg-indigo-600 transition-colors">
                  <Code2 size={20} strokeWidth={2} />
                  <span className="text-[7px] font-black mt-1 opacity-50 uppercase">{act.mime_type?.split('/')[1] || 'SRC'}</span>
                </div>
                <div>
                  <h4 className="text-xl font-black text-slate-900 uppercase italic tracking-tight">
                    {act.filename}
                  </h4>
                  <div className="flex items-center gap-4 mt-2">
                    <span className="text-[9px] font-black text-slate-400 uppercase">Steps: {act.logic_structure?.total_steps || 0}</span>
                    <span className="text-[9px] font-black text-indigo-500 uppercase tracking-widest">
                       Complexity: {act.logic_structure?.metadata?.complexity_score || 0}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="mt-6 md:mt-0 flex items-center gap-12">
                <div className="text-right">
                    <p className="text-3xl font-black text-slate-900 tracking-tighter italic leading-none">{act.metadata?.score_percentage}%</p>
                    <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mt-1">Accuracy</p>
                </div>
                <ChevronRight className="text-slate-200 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all" size={20} />
              </div>
            </Link>
          )) : (
            <div className="bg-white border-2 border-dashed border-slate-100 rounded-[2.5rem] p-12 text-center">
              <ZapOff size={40} className="mx-auto text-slate-200 mb-4" />
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">No production logs found in vault.</p>
            </div>
          )}
        </div>
      </section>

 
      <div className="bg-[#020617] p-10 rounded-[3rem] relative overflow-hidden border border-slate-800 shadow-2xl group">
        <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
            <BrainCircuit size={160} />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row items-center gap-10">
          <div className="w-24 h-24 bg-indigo-600 rounded-[2.5rem] flex items-center justify-center text-white shadow-2xl shadow-indigo-500/20 animate-pulse">
            <BrainCircuit size={48} />
          </div>
          <div className="space-y-4 text-center md:text-left">
            <div className="inline-block bg-indigo-500/10 px-4 py-1.5 rounded-full border border-indigo-500/20">
                <h4 className="text-indigo-400 text-[10px] font-black uppercase tracking-[0.4em]">Neural.Optimization_Report</h4>
            </div>
            <p className="text-white text-2xl font-bold leading-tight italic max-w-2xl">
              "Attention Operator: High logic friction in <span className="text-indigo-400 underline decoration-2 underline-offset-4">{metrics.topFailedRubric}</span> detected. 
              Optimize your logical scaffolding for higher production efficiency."
            </p>
            <div className="pt-4 flex flex-wrap justify-center md:justify-start gap-4">
                <div className="flex items-center gap-2 text-[9px] font-black text-slate-500 uppercase tracking-widest">
                    <Zap size={14} className="text-amber-500" /> Ping: 12ms
                </div>
                <div className="flex items-center gap-2 text-[9px] font-black text-slate-500 uppercase tracking-widest">
                    <Target size={14} className="text-indigo-500" /> Recommendation: Level Up
                </div>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};

export default Dashboard;


