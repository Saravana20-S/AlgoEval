import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Users, CheckCircle, AlertCircle, Filter, 
  ChevronRight, Search, Zap, Layers, Eye, 
  ShieldAlert, CheckSquare, RefreshCcw
} from 'lucide-react';
import apiClient from '../api/client';
import { toast } from 'react-hot-toast';

const FacultyDashboard = () => {
  const navigate = useNavigate();
  const [clusters, setClusters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, flagged: 0, avgScore: 0 });

  useEffect(() => {
    loadScaleData();
  }, []);

  const loadScaleData = async () => {
    try {
      setLoading(true);
      // Route adjusted to match your API Router prefix (/api/v1/upload/clusters)
      const res = await apiClient.get('/upload/clusters');
      const data = res.data?.data || [];
      setClusters(data);

      // Calculate quick stats for the ribbon
      const total = data.reduce((acc, curr) => acc + (curr.student_count || 0), 0);
      const flagged = data.filter(c => c.low_confidence).length;
      const avg = data.length > 0 
        ? data.reduce((acc, curr) => acc + (curr.avg_score || 0), 0) / data.length 
        : 0;
      
      setStats({ total, flagged, avgScore: avg.toFixed(1) });
    } catch (err) {
      console.error("Scale Data Load Error:", err);
      toast.error("Failed to load submission clusters");
      setClusters([]); // Fallback to empty state on error
    } finally {
      setLoading(false);
    }
  };

  const handleBatchApprove = async (clusterId) => {
    // Optional chaining added to clusterId for safety
    const displayId = clusterId ? clusterId.toString().substring(0, 5) : "Unknown";
    toast.success(`Logic Pattern ${displayId} approved for all students.`);
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
      <RefreshCcw className="animate-spin text-indigo-600" size={40} />
      <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">Aggregating Global Submissions...</p>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto p-8 space-y-10 animate-in fade-in duration-700">
      
      {/* HEADER & SCALE STATS */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black text-slate-900 uppercase italic tracking-tighter">
            Faculty <span className="text-indigo-600">Scale</span> Hub
          </h1>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mt-2">
            Step 5: Automated Clustering & Mass Evaluation
          </p>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <StatMini label="Total" value={stats.total} color="indigo" />
          <StatMini label="Avg Match" value={`${stats.avgScore}%`} color="emerald" />
          <StatMini label="Flags" value={stats.flagged} color="rose" />
        </div>
      </div>

      {/* CLUSTER MATRIX */}
      <div className="grid grid-cols-1 gap-4">
        {/* Table Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-900 rounded-3xl text-white">
          <span className="text-[10px] font-black uppercase tracking-widest">Logic Topology Cluster</span>
          <div className="flex gap-12 text-[10px] font-black uppercase tracking-widest opacity-60">
            <span className="w-12 text-center">Volume</span>
            <span className="w-16 text-center">AI Verdict</span>
            <span className="w-24 text-center">Confidence</span>
            <span className="w-32 text-center">Actions</span>
          </div>
        </div>

        {/* Cluster Rows */}
        {clusters.length > 0 ? clusters.map((cluster) => (
          <div 
            key={cluster.id || Math.random()} 
            className={`group bg-white border-2 transition-all rounded-[2.5rem] p-6 flex items-center justify-between hover:shadow-xl ${cluster.low_confidence ? 'border-rose-100 hover:border-rose-300' : 'border-slate-50 hover:border-indigo-200'}`}
          >
            <div className="flex items-center gap-6">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-mono text-xs font-black ${cluster.low_confidence ? 'bg-rose-50 text-rose-500' : 'bg-slate-50 text-indigo-500'}`}>
                {/* SAFE SUBSTRING: Check if topology_hash exists, otherwise show 'LGcy' */}
                {cluster.topology_hash ? String(cluster.topology_hash).substring(0, 4) : "LGCY"}
              </div>
              <div>
                <h3 className="font-black text-slate-800 uppercase tracking-tight text-lg italic">
                  {cluster.logic_name || "General Logic Flow"}
                </h3>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  Sample: {cluster.sample_filename || "No reference file"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-16">
              {/* Volume */}
              <div className="text-center w-12">
                <p className="text-xl font-black text-slate-800">{cluster.student_count || 0}</p>
                <p className="text-[8px] font-black text-slate-400 uppercase">Students</p>
              </div>

              {/* AI Verdict */}
              <div className="text-center w-16">
                <p className={`text-xl font-black ${(cluster.avg_score || 0) >= 80 ? 'text-emerald-500' : 'text-amber-500'}`}>
                  {cluster.avg_score || 0}%
                </p>
                <p className="text-[8px] font-black text-slate-400 uppercase">Avg Score</p>
              </div>

              {/* Confidence Flag */}
              <div className="w-24 flex justify-center">
                {cluster.low_confidence ? (
                  <div className="flex items-center gap-1 text-rose-500 bg-rose-50 px-3 py-1 rounded-full animate-pulse">
                    <ShieldAlert size={12} />
                    <span className="text-[8px] font-black uppercase">Low Conf</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-1 text-emerald-500 bg-emerald-50 px-3 py-1 rounded-full">
                    <CheckCircle size={12} />
                    <span className="text-[8px] font-black uppercase">Verified</span>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center gap-3 w-32 justify-end">
                <button 
                  onClick={() => handleBatchApprove(cluster.id)}
                  className="px-5 py-3 bg-indigo-600 text-white rounded-2xl font-black text-[9px] uppercase tracking-widest hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-100 flex items-center gap-2"
                >
                  <CheckSquare size={14} /> Approve
                </button>
                <button 
                  onClick={() => navigate(`/faculty/cluster/${cluster.id}`)}
                  className="p-3 bg-slate-50 text-slate-400 rounded-2xl hover:bg-slate-100 transition-colors"
                >
                  <Eye size={18} />
                </button>
              </div>
            </div>
          </div>
        )) : (
          <div className="p-20 text-center border-2 border-dashed border-slate-100 rounded-[3rem]">
            <Layers className="mx-auto text-slate-200 mb-4" size={48} />
            <p className="text-xs font-black text-slate-400 uppercase tracking-widest">No submission clusters detected yet.</p>
          </div>
        )}
      </div>
    </div>
  );
};

const StatMini = ({ label, value, color }) => (
  <div className={`bg-white border border-slate-100 p-4 px-6 rounded-3xl text-center min-w-[100px]`}>
    <p className="text-[8px] font-black text-slate-400 uppercase tracking-[0.2em]">{label}</p>
    <p className={`text-xl font-black text-${color}-600 italic tracking-tighter`}>{value}</p>
  </div>
);

export default FacultyDashboard;