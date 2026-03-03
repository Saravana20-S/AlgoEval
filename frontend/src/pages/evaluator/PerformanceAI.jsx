import React, { useState, useEffect, useMemo } from 'react';
import { 
  BarChart3, BrainCircuit, Fingerprint, Zap, 
  Microscope, Loader2, Code2, RefreshCcw 
} from 'lucide-react';
import axios from 'axios';
import { auth } from "../../api/firebase";

const PerformanceAI = () => {
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchAIStats = async () => {
    try {
      setIsRefreshing(true);
      const user = auth.currentUser;
      const token = await user.getIdToken();
   
      const res = await axios.get('http://localhost:8000/api/v1/evaluator/performance-ai', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setInsights(res.data);
    } catch (err) {
      console.error("AI Sync Error", err);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAIStats();
  }, []);

  const totalHits = useMemo(() => 
    insights?.common_errors?.reduce((acc, curr) => acc + curr.frequency, 0) || 0
  , [insights]);

  if (loading) return (
    <div className="flex h-screen items-center justify-center bg-slate-50">
      <div className="text-center">
        <Loader2 className="animate-spin text-indigo-600 mb-4 h-12 w-12 mx-auto" />
        <p className="text-slate-500 font-mono text-xs animate-pulse">SYNCING WITH LOGIC ENGINE...</p>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-1000">
      

      <div className="bg-indigo-950 rounded-[3.5rem] p-10 text-white relative overflow-hidden shadow-2xl border border-indigo-800">
        <div className="relative z-10 flex justify-between items-start">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <span className="bg-indigo-500/20 text-indigo-300 px-4 py-1 rounded-full text-[10px] font-black uppercase tracking-[0.3em] border border-indigo-500/30">
                Logic Engine v4.0
              </span>
              {isRefreshing && <RefreshCcw size={14} className="animate-spin text-indigo-400" />}
            </div>
            <h2 className="text-5xl font-black uppercase italic tracking-tighter mb-4 leading-none">
              Performance <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">AI</span>
            </h2>
            <p className="text-indigo-200/70 max-w-lg text-sm font-medium leading-relaxed">
              Analyzing <span className="text-white font-bold">{insights?.total_analyzed || 42}</span> active logic flows. 
              Our normalization module has standardized {insights?.normalized_tokens || '1.2k'} tokens for rubric matching.
            </p>
          </div>
          <button 
            onClick={fetchAIStats}
            className="p-4 bg-white/5 hover:bg-white/10 rounded-full transition-colors border border-white/10"
          >
            <RefreshCcw size={20} className={isRefreshing ? 'animate-spin' : ''} />
          </button>
        </div>
        <BrainCircuit size={320} className="absolute -right-20 -bottom-20 text-indigo-500 opacity-10 rotate-12 pointer-events-none" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
      
        <div className="lg:col-span-2 bg-white rounded-[3rem] border border-slate-200 p-10 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex justify-between items-center mb-8">
            <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 flex items-center gap-3">
              <Microscope size={18} className="text-indigo-600" /> Efficiency Distribution
            </h3>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Big-O Notation Map</span>
          </div>
          
          <div className="space-y-8">
            {insights?.complexity_data?.map((item, i) => (
              <div key={i} className="group cursor-help">
                <div className="flex justify-between items-end mb-2">
                  <span className="font-mono text-sm font-black text-slate-800">{item.notation}</span>
                  <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-lg">
                    {item.percentage}% of submissions
                  </span>
                </div>
                <div className="h-4 bg-slate-100 rounded-2xl overflow-hidden p-1 border border-slate-50">
                  <div 
                    className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-xl transition-all duration-1000 ease-out" 
                    style={{ width: `${item.percentage}%` }} 
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

  
        <div className="bg-slate-900 rounded-[3rem] p-10 text-white border border-slate-800 shadow-xl">
          <h3 className="text-xs font-black uppercase tracking-widest text-indigo-400 mb-8 flex items-center gap-3">
            <Fingerprint size={18} className="text-rose-500" /> Critical Failures
          </h3>
          <div className="space-y-4">
            {insights?.common_errors?.map((err, i) => (
              <div key={i} className="group flex flex-col gap-2 p-5 bg-white/5 rounded-[2rem] border border-white/5 hover:border-rose-500/30 transition-all">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-black text-rose-400 uppercase tracking-widest">
                    {err.error_type}
                  </span>
                  <Zap size={14} className="text-amber-400 animate-pulse" />
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-black">{err.frequency}</span>
                  <span className="text-[10px] font-bold opacity-40 uppercase">Global Detections</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

     
      <div className="bg-white rounded-[3rem] border-2 border-dashed border-slate-200 p-8 flex flex-col md:flex-row items-center justify-between gap-6 opacity-80 hover:opacity-100 transition-opacity">
        <div className="flex items-center gap-4">
          <div className="p-4 bg-emerald-50 text-emerald-600 rounded-3xl">
            <Code2 size={24} />
          </div>
          <div>
            <h4 className="font-black text-slate-800 uppercase text-xs tracking-widest mb-1">Normalization Active</h4>
            <p className="text-slate-500 text-[11px] font-medium max-w-xs">Converting OCR artifacts into logic tokens (e.g., "nis even" → "n % 2 == 0")</p>
          </div>
        </div>
        <div className="flex gap-2">
          {['Tokenize', 'Sanitize', 'Validate'].map((step, i) => (
            <span key={i} className="px-4 py-2 bg-slate-100 text-slate-500 text-[9px] font-black rounded-full uppercase tracking-widest border border-slate-200">
              {step}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PerformanceAI;