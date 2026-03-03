import React, { useState, useEffect } from 'react';
import { 
  Terminal, Trophy, AlertTriangle, Activity, 
  Search, ChevronRight, Cpu, ArrowUpRight, Loader2,
  CheckCircle2, XCircle, Zap, ListChecks, X, Info
} from 'lucide-react';
import axios from 'axios';
import { auth } from "../../api/firebase";
import { toast } from 'react-hot-toast';

// --- STYLED SUB-COMPONENTS ---
const MetricCard = ({ label, value, icon }) => (
  <div className="bg-white p-6 rounded-[2.5rem] border border-slate-200 shadow-sm relative overflow-hidden group hover:border-indigo-500 transition-all">
    <div className="flex items-center gap-4 mb-4">
      <div className="bg-slate-50 p-3 rounded-2xl group-hover:bg-indigo-50 transition-colors">{icon}</div>
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{label}</p>
    </div>
    <p className="text-3xl font-black text-slate-900 uppercase italic tracking-tighter">{value}</p>
  </div>
);

const StatusTag = ({ status }) => {
  const themes = {
    COMPLETED: "bg-emerald-50 text-emerald-600 border-emerald-100",
    FAILED: "bg-rose-50 text-rose-600 border-rose-100",
    PENDING: "bg-slate-50 text-slate-400 border-slate-100",
  };
  const theme = themes[status] || themes.PENDING;
  return (
    <span className={`px-3 py-1.5 rounded-full text-[9px] font-black uppercase border tracking-widest ${theme}`}>
      {status}
    </span>
  );
};

const EvaluatorDashboard = () => {
  const [submissions, setSubmissions] = useState([]);
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [stats, setStats] = useState({ total: 0, anomalies: 0, highScorers: 0, avgNodes: 0 });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchEvaluatorData = async () => {
      try {
        const user = auth.currentUser;
        if (!user) return;
        const token = await user.getIdToken();
        const headers = { Authorization: `Bearer ${token}` };

        
        const response = await axios.get('http://localhost:8000/api/v1/submissions/all', { headers });
        const data = response.data;

        setSubmissions(data);

    
        setStats({
          total: data.length,
          anomalies: data.filter(s => s.evaluation?.breakdown?.some(b => b.status === "FAILED")).length,
          highScorers: data.filter(s => (s.evaluation?.score_summary?.percentage || 0) >= 90).length,
          avgNodes: data.length > 0 
            ? (data.reduce((acc, curr) => acc + (curr.evaluation?.graph_metrics?.node_count || 0), 0) / data.length).toFixed(1) 
            : 0
        });

      } catch (error) {
        console.error("Fetch Error:", error);
        toast.error("Database Sync Error: Verify your MongoDB Connection");
      } finally {
        setLoading(false);
      }
    };

    fetchEvaluatorData();
  }, []);

  const filteredSubmissions = submissions.filter(sub => 
    sub.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    sub.filename?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="h-screen flex flex-col items-center justify-center gap-4 bg-slate-50">
        <Loader2 className="animate-spin text-indigo-600" size={40} />
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Querying MongoDB Cluster...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 font-sans p-6 bg-slate-50 min-h-screen">
      
     
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <MetricCard label="Avg Logic Nodes" value={stats.avgNodes} icon={<Activity size={20} className="text-indigo-600" />} />
        <MetricCard label="Top Performers" value={stats.highScorers} icon={<Trophy size={20} className="text-amber-500" />} />
        <MetricCard label="Rubric Flags" value={stats.anomalies} icon={<AlertTriangle size={20} className="text-rose-500" />} />
        <MetricCard label="Active Records" value={stats.total} icon={<Cpu size={20} className="text-slate-500" />} />
      </div>

 
      <div className="bg-white p-6 rounded-[2rem] border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="relative w-full max-w-md">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
          <input 
            type="text"
            placeholder="Search by Student Email or Filename..."
            className="w-full bg-slate-50 border border-slate-100 rounded-xl py-3 pl-12 pr-4 text-xs font-bold outline-none focus:border-indigo-500 transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="text-[9px] font-black text-slate-300 uppercase tracking-widest">
          Last Synced: {new Date().toLocaleTimeString()}
        </div>
      </div>


      <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-50 bg-slate-50/30">
              <tr>
                <th className="px-8 py-5">Submission UID</th>
                <th className="px-6 py-5">Faculty / Operator</th>
                <th className="px-6 py-5">Filename</th>
                <th className="px-6 py-5">Logic Grade</th>
                <th className="px-6 py-5">State</th>
                <th className="px-8 py-5 text-right">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filteredSubmissions.map((sub) => (
                <tr key={sub._id} 
                    className="hover:bg-indigo-50/30 transition-all group cursor-pointer" 
                    onClick={() => setSelectedSubmission(sub)}>
                  <td className="px-8 py-6 font-mono text-[11px] text-indigo-400 font-bold uppercase">
                    {sub._id.slice(-8)}
                  </td>
                  <td className="px-6 py-6">
                    <p className="font-black text-slate-900 text-sm italic tracking-tighter uppercase">{sub.email.split('@')[0]}</p>
                    <p className="text-[10px] text-slate-400 font-medium">{sub.email}</p>
                  </td>
                  <td className="px-6 py-6 font-bold text-slate-600 text-xs tracking-tight">{sub.filename}</td>
                  <td className="px-6 py-6 font-black text-indigo-600 italic text-lg">
                    {sub.evaluation?.score_summary?.percentage}%
                  </td>
                  <td className="px-6 py-6">
                    <StatusTag status={sub.metadata?.status} />
                  </td>
                  <td className="px-8 py-6 text-right">
                    <button className="p-2.5 bg-slate-100 rounded-xl text-slate-400 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                      <ChevronRight size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {selectedSubmission && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-50 flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-6xl max-h-[95vh] rounded-[3.5rem] shadow-2xl overflow-hidden flex flex-col border border-slate-200 animate-in zoom-in duration-300">
            
         
            <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <div>
                <h2 className="text-2xl font-black uppercase italic tracking-tighter text-slate-900 flex items-center gap-3">
                  <Terminal className="text-indigo-600" /> {selectedSubmission.filename}
                </h2>
                <p className="text-[10px] font-bold text-indigo-500 uppercase tracking-[0.2em] mt-1">
                  Pipeline: {selectedSubmission.metadata.pipeline_version} • Processed: {new Date(selectedSubmission.timestamp.$date).toLocaleString()}
                </p>
              </div>
              <button 
                onClick={() => setSelectedSubmission(null)}
                className="bg-slate-900 hover:bg-rose-600 text-white p-4 rounded-full transition-all shadow-lg"
              >
                <X size={20} />
              </button>
            </div>

            <div className="overflow-y-auto p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
              
             
              <div className="space-y-6">
                <div className="bg-slate-900 p-8 rounded-[2.5rem] text-white relative overflow-hidden">
                  <Cpu className="absolute -right-4 -bottom-4 text-white/5" size={120} />
                  <p className="text-[10px] font-black uppercase opacity-50 mb-2">Normalized Score</p>
                  <h3 className="text-7xl font-black italic mb-4">
                    {selectedSubmission.evaluation.score_summary.percentage}
                    <span className="text-indigo-500">%</span>
                  </h3>
                  <div className="flex gap-6 border-t border-white/10 pt-6">
                    <div>
                      <p className="text-[9px] font-black uppercase opacity-40">Topology Match</p>
                      <p className="text-xl font-bold">{(selectedSubmission.evaluation.score_summary.topology_match * 100).toFixed(0)}%</p>
                    </div>
                    <div>
                      <p className="text-[9px] font-black uppercase opacity-40">Total Nodes</p>
                      <p className="text-xl font-bold">{selectedSubmission.evaluation.graph_metrics.node_count}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <p className="text-[10px] font-black uppercase text-slate-400 px-4 mb-2 flex items-center gap-2">
                    <ListChecks size={14} /> Rubric Validation Audit
                  </p>
                  {selectedSubmission.evaluation.breakdown.map((b) => (
                    <div key={b.id} className="bg-slate-50 p-4 rounded-2xl flex justify-between items-center border border-slate-100 group hover:border-indigo-200 transition-colors">
                      <div className="flex items-center gap-3">
                        {b.status === "PASSED" ? <CheckCircle2 size={18} className="text-emerald-500" /> : <XCircle size={18} className="text-rose-500" />}
                        <span className="text-[11px] font-black text-slate-700 uppercase">{b.name}</span>
                      </div>
                      <span className={`text-xs font-mono font-bold ${b.status === "PASSED" ? 'text-slate-900' : 'text-rose-500'}`}>
                        {b.score}/{b.max}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

           
              <div className="lg:col-span-2 space-y-8">
                

                <section>
                  <h4 className="flex items-center gap-2 text-sm font-black uppercase italic text-slate-900 mb-4 tracking-tighter">
                    <Activity size={18} className="text-indigo-600" /> Executive Analysis
                  </h4>
                  <div className="bg-indigo-50/50 p-7 rounded-[2.5rem] border border-indigo-100/50 relative">
                    <p className="text-slate-700 text-sm leading-relaxed font-medium">
                      {selectedSubmission.ai_mentor_feedback.executive_summary}
                    </p>
                    <div className="mt-4 p-4 bg-white/60 rounded-xl border border-indigo-100 italic text-[11px] text-indigo-700 font-bold">
                      " {selectedSubmission.ai_mentor_feedback.rubric_justification} "
                    </div>
                  </div>
                </section>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               
                  <div className="bg-emerald-50/50 p-7 rounded-[2.5rem] border border-emerald-100">
                    <h4 className="flex items-center gap-2 text-[10px] font-black uppercase text-emerald-700 mb-5">
                      <Zap size={16} /> Level Up Roadmap
                    </h4>
                    <div className="space-y-4">
                      {selectedSubmission.ai_mentor_feedback.level_up_roadmap.map((step, idx) => (
                        <div key={idx} className="flex gap-4">
                          <span className="text-xs font-black text-emerald-500 bg-emerald-100/50 w-6 h-6 flex items-center justify-center rounded-lg shrink-0">
                            {idx + 1}
                          </span>
                          <p className="text-[11px] font-bold text-slate-700 leading-snug">{step}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                
                  <div className="space-y-6">
                    <div className="bg-indigo-600 p-7 rounded-[2.5rem] text-white shadow-xl shadow-indigo-100">
                      <h4 className="flex items-center gap-2 text-[10px] font-black uppercase text-indigo-200 mb-4">
                        <ListChecks size={16} /> Interactive Challenge
                      </h4>
                      <p className="text-xs font-bold leading-relaxed italic">
                        {selectedSubmission.ai_mentor_feedback.interactive_challenge}
                      </p>
                    </div>

                    <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-200">
                      <h4 className="text-[9px] font-black uppercase text-slate-400 mb-3 flex items-center gap-2">
                        <Info size={14} /> Normalized Logic Map
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {selectedSubmission.logic_structure.logic_map.nodes.slice(0, 6).map((node, i) => (
                          <span key={i} className="px-2 py-1 bg-white border border-slate-200 rounded-md text-[9px] font-mono font-bold text-slate-500">
                            {node.type}: {node.raw_text.slice(0, 10)}
                          </span>
                        ))}
                        <span className="text-[9px] font-black text-indigo-500">+{selectedSubmission.logic_structure.total_steps - 6} more steps</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EvaluatorDashboard;