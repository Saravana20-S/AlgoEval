

import React, { useEffect, useState } from 'react';
import { 
  Database, FileText, Calendar, Zap, ChevronRight, Activity, X, 
  Trophy, BrainCircuit, ListChecks, HelpCircle, GitBranch, Sparkles, Download, ShieldCheck,
  Loader2, AlertCircle, Waypoints, Repeat, Layers, Cpu, Microscope
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { auth } from '../../api/firebase'; 
import axios from 'axios';
import toast from 'react-hot-toast';

const History = () => {
  const { user, loading: authLoading } = useAuth();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [selectedId, setSelectedId] = useState(null);
  const [report, setReport] = useState(null); 
  const [detailLoading, setDetailLoading] = useState(false);

  
  useEffect(() => {
    const fetchHistory = async () => {
      const currentUser = auth.currentUser;
      if (!user || !currentUser) return;

      try {
       
        const token = await currentUser.getIdToken(true);
        const response = await axios.get('http://127.0.0.1:8000/api/v1/history/', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (response.data?.status === "success") {
          setHistory(response.data.data);
        }
      } catch (err) {
        console.error("Vault Access Error:", err);
        if (!loading) toast.error("Failed to access Atlas Persistence Layer");
      } finally { 
        setLoading(false); 
      }
    };

    if (!authLoading) fetchHistory();
  }, [user, authLoading]);


  const openDetail = async (id) => {
    const currentUser = auth.currentUser;
    if (!currentUser) return;

    setSelectedId(id);
    setDetailLoading(true);
    try {
      const token = await currentUser.getIdToken(true);
      const response = await axios.get(`http://127.0.0.1:8000/api/v1/history/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = response.data.data || response.data;
      setReport(data);
    } catch (err) {
      toast.error("Telemetry Retrieval Failed");
      setSelectedId(null);
    } finally { 
      setDetailLoading(false); 
    }
  };

  
  const score = report?.evaluation?.score_summary?.percentage ?? report?.metadata?.score_percentage ?? 0;
  const breakdown = report?.evaluation?.breakdown || [];
  const ai = report?.ai_mentor_feedback || {};
  const roadmap = Array.isArray(ai.level_up_roadmap) ? ai.level_up_roadmap : [];
  const nodes = report?.logic_structure?.logic_map?.nodes || [];
  const graphMetrics = report?.evaluation?.graph_metrics || {};
  const topologyMatch = report?.evaluation?.score_summary?.topology_match || 0;

  return (
    <div className="w-full min-h-screen bg-[#F4F7FE] p-6 md:p-10 relative overflow-hidden animate-in fade-in duration-500">
      
      {/* 1. VAULT HEADER */}
      <section className="mb-8">
        <div className="flex items-center gap-2 mb-1">
          <Database size={14} className="text-indigo-600" />
          <span className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.4em]">Persistence.Archive_V2</span>
        </div>
        <h1 className="text-5xl font-black text-slate-900 uppercase italic tracking-tighter leading-none">
          Submission Vault<span className="text-indigo-600 not-italic">.</span>
        </h1>
      </section>

      {/* 2. HISTORY LIST (SCALABLE FEED) */}
      <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden divide-y divide-slate-50 transition-all">
        {loading ? (
          <div className="p-32 flex flex-col items-center justify-center space-y-4">
            <Loader2 className="animate-spin text-indigo-600" size={32} />
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] animate-pulse">Requesting_Vault_Access...</p>
          </div>
        ) : history.length === 0 ? (
          <div className="p-32 text-center">
            <AlertCircle className="mx-auto text-slate-200 mb-4" size={48} />
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest">No Records Detected in Current Node</p>
          </div>
        ) : (
          history.map((item) => (
            <div 
              key={item.id || item._id?.$oid} 
              onClick={() => openDetail(item.id || item._id?.$oid)}
              className="p-8 hover:bg-slate-50 transition-all flex items-center justify-between cursor-pointer group relative overflow-hidden"
            >
              <div className="flex items-center gap-8 relative z-10">
                <div className="w-14 h-14 bg-slate-900 rounded-2xl flex items-center justify-center text-white group-hover:bg-indigo-600 transition-colors shadow-lg">
                  <FileText size={24} strokeWidth={1.5} />
                </div>
                <div>
                  <h4 className="text-xl font-black text-slate-800 uppercase italic tracking-tight group-hover:text-indigo-600 transition-colors">
                    {item.filename}
                  </h4>
                  <div className="flex gap-6 mt-2">
                    <span className="text-[10px] font-black text-slate-400 flex items-center gap-2 uppercase">
                      <Calendar size={12} className="text-indigo-500" /> 
                      {item.timestamp?.$date ? new Date(item.timestamp.$date).toLocaleDateString() : new Date(item.timestamp).toLocaleDateString()}
                    </span>
                    <span className="text-[10px] font-black text-indigo-500 flex items-center gap-2 uppercase">
                      <Zap size={12} /> {item.metadata?.score_percentage || item.score || 0}% Accuracy
                    </span>
                  </div>
                </div>
              </div>
              <ChevronRight className="text-slate-200 group-hover:text-indigo-600 group-hover:translate-x-2 transition-all" size={24} />
            </div>
          ))
        )}
      </div>


      {selectedId && (
        <div className="fixed inset-0 z-[100] flex justify-end">
          <div 
            className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm animate-in fade-in duration-300"
            onClick={() => { setSelectedId(null); setReport(null); }}
          />
          
          <div className="relative w-full max-w-5xl bg-[#F4F7FE] h-full shadow-2xl overflow-y-auto animate-in slide-in-from-right duration-500 p-6 md:p-10 space-y-8 border-l border-white/20">
            
         
            <div className="flex items-center justify-between bg-[#0F172A] p-6 rounded-[2rem] shadow-2xl border border-slate-800">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-indigo-600 text-white rounded-xl shadow-lg shadow-indigo-500/20">
                        <ShieldCheck size={24} />
                    </div>
                    <div>
                        <h2 className="text-lg font-black text-white uppercase italic leading-none tracking-tighter">Telemetric Retrieval</h2>
                        <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest mt-1">ID: {selectedId.slice(-12)}</p>
                    </div>
                </div>
                <button 
                    onClick={() => { setSelectedId(null); setReport(null); }}
                    className="p-2 hover:bg-white/10 text-slate-400 rounded-xl transition-all"
                >
                    <X size={24} />
                </button>
            </div>

            {detailLoading ? (
              <div className="h-[60vh] flex flex-col items-center justify-center space-y-4">
                <Loader2 className="animate-spin text-indigo-600" size={40} />
                <p className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400 italic">Decoding_Logic_Streams...</p>
              </div>
            ) : report && (
              <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
       
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="bg-indigo-600 rounded-[2.5rem] p-10 text-white shadow-xl shadow-indigo-200 flex flex-col items-center justify-center relative overflow-hidden">
                        <Trophy className="absolute -top-4 -right-4 opacity-10 rotate-12" size={140} />
                        <span className="text-[10px] font-black uppercase tracking-widest opacity-70 mb-2">Final Accuracy</span>
                        <div className="text-8xl font-black italic tracking-tighter">{score}%</div>
                    </div>
                    
                    <div className="lg:col-span-2 bg-white border border-slate-100 rounded-[2.5rem] p-10 shadow-sm flex flex-col justify-center border-r-8 border-r-indigo-500">
                        <div className="flex items-center gap-3 mb-4">
                            <BrainCircuit className="text-indigo-600" size={20} />
                            <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400">AI Intelligence Core</h3>
                        </div>
                        <p className="text-2xl font-bold text-slate-800 leading-tight italic">
                          "{ai.executive_summary || "Automated reasoning output unavailable."}"
                        </p>
                    </div>
                </div>

                
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { label: "Topology", val: `${(topologyMatch * 100).toFixed(0)}%`, icon: Waypoints, color: "text-blue-500" },
                    { label: "Node Density", val: graphMetrics.node_count || 0, icon: Layers, color: "text-indigo-500" },
                    { label: "Logic Loops", val: graphMetrics.is_cyclic ? "DETECTED" : "CLEAN", icon: Repeat, color: graphMetrics.is_cyclic ? "text-rose-500" : "text-emerald-500" },
                    { label: "Integrity", val: "VERIFIED", icon: ShieldCheck, color: "text-amber-500" }
                  ].map((stat, i) => (
                    <div key={i} className="bg-white p-6 rounded-3xl border border-slate-100 flex flex-col items-center text-center shadow-sm hover:border-indigo-200 transition-colors">
                      <stat.icon className={`${stat.color} mb-3`} size={24} />
                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">{stat.label}</span>
                      <span className="text-xl font-black text-slate-800 italic uppercase">{stat.val}</span>
                    </div>
                  ))}
                </div>

              
                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                    <div className="bg-[#0F172A] rounded-[2.5rem] p-10 text-white relative border border-slate-800">
                        <h3 className="text-[10px] font-black uppercase tracking-widest mb-8 flex items-center gap-3 text-indigo-400">
                          <Zap className="text-amber-400 animate-pulse" size={18} /> Optimization Roadmap
                        </h3>
                        <div className="space-y-6">
                            {roadmap.length > 0 ? roadmap.map((step, idx) => (
                                <div key={idx} className="flex gap-5 items-start group">
                                    <span className="w-7 h-7 bg-indigo-600 rounded-xl flex items-center justify-center text-xs font-black text-white flex-shrink-0">
                                        {idx + 1}
                                    </span>
                                    <p className="text-sm font-medium text-slate-400 group-hover:text-white transition-colors leading-relaxed">{step}</p>
                                </div>
                            )) : (
                              <p className="text-xs text-slate-500 italic uppercase font-black">Optimization paths not required for this node.</p>
                            )}
                        </div>
                    </div>

                    <div className="bg-white border border-slate-100 rounded-[2.5rem] p-10 shadow-sm">
                        <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-800 mb-8 flex items-center gap-3">
                            <Microscope className="text-indigo-600" size={18} /> Logic Scaffolding
                        </h3>
                        <div className="flex flex-wrap gap-3">
                            {nodes.length > 0 ? nodes.map((node, idx) => (
                                <div key={idx} className="flex items-center gap-3">
                                    <div className="px-5 py-3 bg-slate-50 border border-slate-100 rounded-2xl text-[10px] font-black text-slate-600 uppercase hover:bg-indigo-600 hover:text-white hover:border-indigo-600 transition-all cursor-default">
                                        {node.raw_text}
                                    </div>
                                    {idx < nodes.length - 1 && <ChevronRight size={14} className="text-slate-200" />}
                                </div>
                            )) : <p className="text-xs font-bold text-slate-300 italic uppercase">No structural nodes extracted.</p>}
                        </div>
                    </div>
                </div>

              
                <div className="bg-white border border-slate-100 rounded-[2.5rem] p-10 shadow-sm">
                    <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-800 mb-8 flex items-center gap-3">
                        <ListChecks className="text-indigo-600" size={18} /> Evaluation Matrix
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {breakdown.map((item, idx) => (
                            <div key={idx} className="p-5 bg-slate-50 rounded-2xl border border-slate-100 hover:border-indigo-300 transition-all group">
                                <div className="flex items-center justify-between mb-3">
                                  <div className={`w-2 h-2 rounded-full ${item.status === 'PASSED' ? 'bg-emerald-500' : 'bg-rose-500'} shadow-[0_0_8px_rgba(0,0,0,0.1)]`} />
                                  <span className="text-sm font-black text-slate-900">{item.score}/{item.max}</span>
                                </div>
                                <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest group-hover:text-indigo-600 transition-colors">{item.name}</div>
                            </div>
                        ))}
                    </div>
                    {ai.rubric_justification && (
                      <div className="mt-8 p-6 bg-indigo-50/50 rounded-3xl border border-indigo-100">
                        <p className="text-xs font-medium text-indigo-900 leading-relaxed italic">
                          <b className="uppercase tracking-widest mr-2 text-[10px]">Justification:</b> {ai.rubric_justification}
                        </p>
                      </div>
                    )}
                </div>

           
                <div className="grid grid-cols-2 gap-4 pb-10">
                  <button 
                    onClick={() => window.print()}
                    className="flex items-center justify-center gap-3 py-5 bg-white border-2 border-slate-900 text-slate-900 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-slate-50 transition-all"
                  >
                    <Download size={16} /> Download Telemetry
                  </button>
                  <button 
                    className="flex items-center justify-center gap-3 py-5 bg-indigo-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-indigo-700 shadow-xl shadow-indigo-200 transition-all"
                  >
                    <Sparkles size={16} /> Share Analytics
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default History;