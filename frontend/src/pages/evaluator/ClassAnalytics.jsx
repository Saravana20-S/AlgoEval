import React, { useState, useEffect } from 'react';
import { 
  Users, Target, AlertTriangle, Zap, 
  BarChart, ArrowRight, MousePointer2, ShieldAlert,
  Loader2, Filter, Activity
} from 'lucide-react';
import axios from 'axios';
import { auth } from "../../api/firebase";

const ClassAnalytics = () => {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [viewFilter, setViewFilter] = useState('all');

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const user = auth.currentUser;
        const token = await user.getIdToken();
        const res = await axios.get(`http://localhost:8000/api/v1/evaluator/analytics/class-wide?filter_tier=${viewFilter}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setReport(res.data);
      } catch (err) {
        console.error("Evaluator Sync Error");
      } finally {
        setLoading(false);
      }
    };
    fetchAnalytics();
  }, [viewFilter]);

  if (loading) return <div className="h-screen flex items-center justify-center bg-slate-50"><Loader2 className="animate-spin text-indigo-600" /></div>;

  return (
    <div className="p-8 space-y-8 max-w-[1600px] mx-auto animate-in fade-in duration-500">

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard label="Total Submissions" value={report?.summary?.total_students} sub="Active Cohort" icon={<Users className="text-indigo-500" />} />
        <StatCard label="Class Average" value={`${report?.summary?.class_average}%`} sub="Target: 75%" icon={<Target className="text-emerald-500" />} />
        <StatCard label="Global Pass Rate" value={`${report?.summary?.pass_rate}%`} sub="Normalization v4" icon={<Activity className="text-amber-500" />} />
        <StatCard label="Top Complexity" value={report?.complexity_mode} sub="Modal Distribution" icon={<BarChart className="text-violet-500" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
     
        <div className="lg:col-span-2 bg-white rounded-[2.5rem] border border-slate-200 p-10 shadow-sm">
          <div className="flex justify-between items-center mb-10">
            <h3 className="text-xl font-black text-slate-900 uppercase italic tracking-tighter">Cohort Distribution</h3>
            <div className="flex bg-slate-100 p-1 rounded-xl">
               {['all', 'critical', 'elite'].map(f => (
                 <button key={f} onClick={() => setViewFilter(f)} className={`px-4 py-2 rounded-lg text-[9px] font-black uppercase transition-all ${viewFilter === f ? 'bg-white shadow-sm' : 'text-slate-400'}`}>{f}</button>
               ))}
            </div>
          </div>

          <div className="space-y-8">
            {report?.distribution?.map((tier, i) => (
              <div key={i} className="group cursor-pointer">
                <div className="flex justify-between mb-2">
                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{tier.label}</span>
                  <span className="text-[10px] font-black text-indigo-600">{tier.count} Students</span>
                </div>
                <div className="h-3 bg-slate-50 rounded-full overflow-hidden border border-slate-100">
                  <div 
                    className={`h-full transition-all duration-1000 ${tier.count > 10 ? 'bg-indigo-600' : 'bg-slate-300'}`} 
                    style={{ width: `${tier.percentage}%` }} 
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

    
        <div className="bg-slate-900 rounded-[2.5rem] p-10 text-white shadow-xl relative overflow-hidden">
          <ShieldAlert size={120} className="absolute -right-10 -bottom-10 text-white opacity-5 rotate-12" />
          <h3 className="text-xs font-black text-indigo-400 uppercase tracking-[0.3em] mb-8">System Flags</h3>
          
          <div className="space-y-4 relative z-10">
            {report?.top_errors?.map((err, i) => (
              <div key={i} className="p-5 bg-white/5 rounded-2xl border border-white/10 hover:border-rose-500/50 transition-all flex justify-between items-center">
                <div>
                  <p className="text-[10px] font-black text-rose-400 uppercase tracking-tighter mb-1">Common Slip</p>
                  <p className="text-sm font-bold">{err.error}</p>
                </div>
                <div className="text-right">
                  <p className="text-xl font-black">{err.hits}</p>
                  <p className="text-[8px] font-bold opacity-40 uppercase tracking-widest">Occurrences</p>
                </div>
              </div>
            ))}
          </div>

          <button className="w-full mt-10 bg-indigo-600 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-white hover:text-indigo-900 transition-all flex items-center justify-center gap-3">
            Generate Logic Report <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};


const StatCard = ({ label, value, sub, icon }) => (
  <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200 shadow-sm hover:translate-y-[-4px] transition-all group">
    <div className="flex justify-between items-start mb-4">
      <div className="p-3 bg-slate-50 rounded-xl group-hover:bg-indigo-50 transition-colors">{icon}</div>
      <div className="text-[10px] font-black text-slate-300 uppercase italic tracking-tighter">Live Sync</div>
    </div>
    <p className="text-3xl font-black text-slate-900 mb-1">{value}</p>
    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{label}</p>
    <div className="mt-4 pt-4 border-t border-slate-50 flex items-center gap-2">
       <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
       <span className="text-[8px] font-bold text-slate-400 uppercase">{sub}</span>
    </div>
  </div>
);

export default ClassAnalytics;