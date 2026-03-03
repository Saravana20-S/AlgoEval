import React, { useState, useEffect, useRef } from 'react'; 
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { 
  ArrowLeft, CheckCircle2, Cpu, AlertTriangle, 
  Trophy, Zap, RefreshCcw, ShieldCheck, 
  ListChecks, Waypoints, Repeat, Layers, Microscope, Sparkles
} from 'lucide-react';

import { auth } from '../../api/firebase'; 
import apiClient from '../../api/client'; 

const Evaluations = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false); 
  
  const pollInterval = useRef(null); 

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (user) => {
      if (user) {
        syncData();
      } else {
        setError("Authentication required. Please log in.");
        setLoading(false);
      }
    });

    const syncData = async () => {
      try {
        setLoading(true);
        setError(null);

     
        if (location.state?.evaluationData && location.state.evaluationData.metadata?.status === 'COMPLETED') {
          setReport(location.state.evaluationData);
          setLoading(false);
          return;
        }

    
        let targetId = id || location.state?.evaluationId; 


        if (!targetId) {
          const historyRes = await apiClient.get('/history/'); 
          const historyData = historyRes.data.data;
          if (historyData && historyData.length > 0) {
            targetId = historyData[0].id || historyData[0]._id?.$oid;
          } else {
            setError("No evaluation records found.");
            setLoading(false);
            return;
          }
        }

        startPolling(targetId);

      } catch (err) {
        console.error("Sync Error:", err);
        setError(err.response?.data?.detail || "Failed to synchronize with Evaluation Service.");
        setLoading(false);
      }
    };

    const startPolling = (targetId) => {
      setIsProcessing(true);
      
      const checkStatus = async () => {
        try {
          const detailRes = await apiClient.get(`/history/${targetId}`);
          const data = detailRes.data.data || detailRes.data;

          if (data.metadata?.status === 'COMPLETED') {
            setReport(data);
            setLoading(false);
            setIsProcessing(false);
            if (pollInterval.current) clearInterval(pollInterval.current);
          } else if (data.metadata?.status === 'FAILED') {
            setError("Analysis failed: " + (data.metadata.error || "Logic normalization error"));
            setLoading(false);
            setIsProcessing(false);
            if (pollInterval.current) clearInterval(pollInterval.current);
          } else {
            setLoading(true); 
          }
        } catch (err) {
          console.error("Polling Error:", err);
        
        }
      };

      checkStatus();
      pollInterval.current = setInterval(checkStatus, 3000);
    };

    return () => {
      unsubscribe();
      if (pollInterval.current) clearInterval(pollInterval.current);
    };
  }, [id, location.state]);

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6">
      <div className="relative">
        <div className="w-20 h-20 border-4 border-indigo-100 rounded-full" />
        <div className="w-20 h-20 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin absolute top-0 left-0" />
      </div>
      <div className="text-center space-y-2">
        <p className="text-[12px] font-black text-indigo-600 uppercase tracking-[0.4em] animate-pulse">
          {isProcessing ? "AI Mentor is Analyzing..." : "Fetching Logic Data..."}
        </p>
        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest max-w-[200px]">
          {isProcessing ? "Normalizing structural patterns" : "Connecting to AlgoEval Hub"}
        </p>
      </div>
    </div>
  );

  if (error || !report) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] p-6 text-center">
      <AlertTriangle className="text-rose-500 mb-4" size={48} />
      <h2 className="text-2xl font-black text-slate-800 uppercase italic">Access Denied</h2>
      <p className="text-sm font-bold text-slate-400 mt-2 max-w-xs">{error}</p>
      <button onClick={() => navigate('/submit')} className="mt-8 px-10 py-4 bg-indigo-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest">
        Retry Upload
      </button>
    </div>
  );

  const score = report.evaluation?.score_summary?.percentage ?? report.metadata?.score_percentage ?? 0;
  const aiFeedback = report.ai_mentor_feedback || {};
  const evaluation = report.evaluation || {};
  const breakdown = evaluation.breakdown || [];
  const graphMetrics = evaluation.graph_metrics || {};
  const topologyScore = evaluation.score_summary?.topology_match || 0;

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-6 duration-1000 pb-20 p-6">
      

      <div className="flex items-center justify-between">
        <button onClick={() => navigate('/dashboard')} className="flex items-center gap-2 text-slate-400 hover:text-indigo-600 transition-colors group">
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
          <span className="text-[10px] font-black uppercase tracking-widest">System Hub</span>
        </button>
        <div className="flex items-center gap-2 px-4 py-2 bg-slate-50 border border-slate-100 rounded-2xl">
          <ShieldCheck size={14} className="text-emerald-500" />
          <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">V4 Async Pipeline</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
     
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-8 md:p-12 rounded-[3.5rem] border border-slate-100 shadow-sm relative overflow-hidden">
            <div className="flex items-center gap-4 mb-8">
               <span className="px-5 py-2 bg-indigo-600 text-white text-[10px] font-black rounded-2xl uppercase tracking-widest">
                 {report.is_terminal ? 'Terminal Challenge' : 'Logic Evaluation'}
               </span>
               <span className="text-xs font-bold text-slate-400 font-mono italic truncate max-w-[200px]">{report.filename}</span>
            </div>

            <h1 className="text-5xl font-black text-slate-800 uppercase italic leading-tight mb-10 tracking-tighter">
              {report.challenge_title || "Structural Analysis"}
            </h1>

            <div className="space-y-12">
              <section>
                <h4 className="text-[10px] font-black text-indigo-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                  <Sparkles size={14} /> AI Mentor Verdict
                </h4>
                <div className="bg-slate-50 p-8 rounded-[2.5rem] border border-slate-100">
                  <p className="text-slate-600 leading-relaxed font-medium text-xl italic mb-6">
                    "{aiFeedback.executive_summary || "Structural logic normalization complete."}"
                  </p>
                  
               
                  <div className="grid grid-cols-3 gap-4 mb-6">
                    <div className="bg-white p-4 rounded-2xl border border-slate-200 text-center">
                      <Waypoints size={16} className="mx-auto text-indigo-500 mb-1" />
                      <p className="text-[8px] font-black text-slate-400 uppercase">Topology</p>
                      <p className="text-xs font-black text-slate-700">{(topologyScore * 100).toFixed(0)}% Match</p>
                    </div>
                    <div className="bg-white p-4 rounded-2xl border border-slate-200 text-center">
                      <Layers size={16} className="mx-auto text-indigo-500 mb-1" />
                      <p className="text-[8px] font-black text-slate-400 uppercase">Nodes</p>
                      <p className="text-xs font-black text-slate-700">{graphMetrics.node_count || 0} Units</p>
                    </div>
                    <div className="bg-white p-4 rounded-2xl border border-slate-200 text-center">
                      <Repeat size={16} className={`mx-auto mb-1 ${graphMetrics.is_cyclic ? "text-rose-500" : "text-emerald-500"}`} />
                      <p className="text-[8px] font-black text-slate-400 uppercase">Cycles</p>
                      <p className="text-xs font-black text-slate-700">{graphMetrics.is_cyclic ? "Detected" : "Clean"}</p>
                    </div>
                  </div>

                  <div className="p-6 bg-white rounded-2xl border border-slate-200">
                    <h5 className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Complexity Analysis</h5>
                    <p className="text-sm font-bold text-slate-700">{aiFeedback.complexity_analysis || "Analysis pending structure verification."}</p>
                  </div>
                </div>
              </section>

              <section className="pt-10 border-t border-slate-100">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                  <ListChecks size={14} /> Rubric Alignment
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {breakdown.length > 0 ? breakdown.map((item, i) => (
                    <div key={i} className="flex items-center justify-between p-4 bg-white border border-slate-100 rounded-2xl hover:border-indigo-200 transition-colors">
                      <div className="flex items-center gap-3">
                        {item.status === "PASSED" ? 
                          <CheckCircle2 size={16} className="text-emerald-500" /> : 
                          <AlertTriangle size={16} className="text-rose-400" />
                        }
                        <span className="text-[11px] font-black text-slate-700 uppercase tracking-tight">{item.name}</span>
                      </div>
                      <div className="text-right">
                        <span className={`text-[10px] font-black ${item.status === "PASSED" ? 'text-emerald-600' : 'text-slate-300'}`}>
                          {item.score}/{item.max}
                        </span>
                        <div className={`text-[7px] font-black uppercase ${item.status === "PASSED" ? 'text-emerald-400' : 'text-rose-300'}`}>
                          {item.status}
                        </div>
                      </div>
                    </div>
                  )) : (
                    <p className="text-[10px] font-black text-slate-300 uppercase">Generating rubric metrics...</p>
                  )}
                </div>
              </section>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-slate-900 p-10 rounded-[3.5rem] text-white shadow-2xl sticky top-28 border border-white/5">
            <div className="text-center mb-10">
              <Trophy size={32} className="mx-auto mb-4 text-indigo-400" />
              <p className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.4em] mb-2">Final Score</p>
              <h2 className="text-8xl font-black italic tracking-tighter text-emerald-400">{Math.round(score)}%</h2>
            </div>

            <div className="p-6 bg-white/5 rounded-[2.5rem] border border-white/10 mb-10 backdrop-blur-md">
              <h4 className="text-[10px] font-black text-indigo-300 uppercase tracking-widest mb-5 flex items-center gap-2">
                <Zap size={14} /> Level-Up Roadmap
              </h4>
              <ul className="space-y-4">
                {(aiFeedback.level_up_roadmap || []).map((item, i) => (
                  <li key={i} className="text-[11px] font-bold text-slate-300 uppercase leading-snug flex gap-3">
                    <span className="text-indigo-500 font-black italic">0{i + 1}</span> 
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
               <button 
                 onClick={() => navigate('/submit')}
                 className="w-full py-6 bg-indigo-600 hover:bg-indigo-500 text-white rounded-[2rem] font-black text-[11px] tracking-[0.2em] uppercase transition-all flex items-center justify-center gap-3"
               >
                 <RefreshCcw size={16} /> New Analysis
               </button>
               
               <div className="text-center pt-6 opacity-30">
                 <p className="text-[9px] font-black uppercase tracking-tighter">
                   Timestamp: {report.timestamp ? new Date(report.timestamp).toLocaleTimeString() : 'N/A'}
                 </p>
                 <p className="text-[8px] font-mono mt-1">Ref: {report._id?.$oid || report.id}</p>
               </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Evaluations;



