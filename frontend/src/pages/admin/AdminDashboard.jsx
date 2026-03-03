import React, { useState, useEffect } from 'react';
import { 
  Users, Database, Send, AlertTriangle, 
  TrendingUp, Clock, CheckCircle2, Terminal, Zap
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../../contexts/AuthContext';

const AdminDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeChallenges: 0,
    totalSubmissions: 0,
    systemAlerts: 0
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const token = localStorage.getItem("fb-token");
       
        const response = await axios.get('http://localhost:8000/api/v1/admin/dashboard-stats', {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        setStats(response.data.stats);
        setRecentActivity(response.data.activity);
      } catch (error) {
        console.error("Critical: Failed to sync with Root Authority:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();

    const interval = setInterval(fetchDashboardData, 60000);
    return () => clearInterval(interval);
  }, []);

  const statCards = [
    { label: 'Total Operators', value: stats.totalUsers, icon: Users, color: 'text-blue-500', bg: 'bg-blue-500/10' },
    { label: 'Active Challenges', value: stats.activeChallenges, icon: Database, color: 'text-rose-500', bg: 'bg-rose-500/10' },
    { label: 'Submissions', value: stats.totalSubmissions, icon: Send, color: 'text-emerald-500', bg: 'bg-emerald-500/10' },
    { label: 'System Alerts', value: stats.systemAlerts, icon: AlertTriangle, color: 'text-amber-500', bg: 'bg-amber-500/10' },
  ];

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-rose-600"></div>
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
   
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight uppercase italic">
            Command <span className="text-rose-600">Center</span>
          </h1>
          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mt-1">
            Root Authority: {user?.name || 'Admin_Session_01'}
          </p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl shadow-sm">
          <Clock size={14} className="text-rose-500" />
          <span className="text-[10px] font-black text-slate-600 uppercase tracking-tighter">
            System Sync: {new Date().toLocaleTimeString()}
          </span>
        </div>
      </div>

      {/* STATS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, idx) => (
          <div key={idx} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-all group cursor-default">
            <div className="flex justify-between items-start mb-4">
              <div className={`p-3 rounded-2xl ${stat.bg} ${stat.color} transition-transform group-hover:scale-110 duration-300`}>
                <stat.icon size={24} />
              </div>
              <div className="flex flex-col items-end">
                <TrendingUp size={16} className="text-emerald-500" />
                <span className="text-[8px] font-bold text-emerald-600">LIVE</span>
              </div>
            </div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{stat.label}</p>
            <h3 className="text-3xl font-black text-slate-900 mt-1">{stat.value.toLocaleString()}</h3>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* GLOBAL ACTIVITY LOG */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
          <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <h2 className="text-[11px] font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
              <Terminal size={16} className="text-rose-500" /> Recent Submissions
            </h2>
            <button 
              onClick={() => navigate('/admin/reports')}
              className="text-[9px] font-black text-rose-600 border-b-2 border-rose-600/20 hover:border-rose-600 transition-all uppercase tracking-tighter"
            >
              View Global History
            </button>
          </div>
          
          <div className="divide-y divide-slate-50 overflow-y-auto max-h-[400px]">
            {recentActivity.length > 0 ? (
              recentActivity.map((activity, i) => (
                <div key={i} className="px-6 py-4 flex items-center justify-between hover:bg-slate-50 transition-colors group">
                  <div className="flex items-center gap-4">
                    <div className="w-9 h-9 rounded-xl bg-slate-900 flex items-center justify-center text-rose-500 shadow-inner group-hover:bg-rose-600 group-hover:text-white transition-colors">
                      <CheckCircle2 size={18} />
                    </div>
                    <div>
                      <p className="text-[11px] font-black text-slate-800 uppercase leading-none mb-1">
                        {activity.userName} 
                        <span className="text-slate-400 font-bold tracking-normal lowercase mx-1">logged</span> 
                        {activity.challengeTitle}
                      </p>
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                        <Clock size={10} /> {activity.timeAgo}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 border border-emerald-100 px-3 py-1 rounded-lg">
                      {activity.score}% SCORE
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-12 text-center">
                <p className="text-[10px] font-black text-slate-400 uppercase italic">No recent activity detected in MongoDB</p>
              </div>
            )}
          </div>
        </div>

        <div className="bg-[#020617] rounded-3xl p-6 text-white shadow-xl shadow-slate-200 flex flex-col justify-between">
          <div>
            <h2 className="text-[11px] font-black text-rose-500 uppercase tracking-[0.3em] mb-8">System Resources</h2>
            <div className="space-y-8">
              <div className="space-y-3">
                <div className="flex justify-between text-[10px] font-black uppercase">
                  <span className="text-slate-500">Database Instances</span>
                  <span className="text-rose-500">Active</span>
                </div>
                <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-rose-600 rounded-full animate-pulse" style={{ width: '65%' }}></div>
                </div>
              </div>
              
              <div className="space-y-3">
                <div className="flex justify-between text-[10px] font-black uppercase">
                  <span className="text-slate-500">Evaluation Engine</span>
                  <span className="text-emerald-500">Optimal</span>
                </div>
                <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: '92%' }}></div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-8 border-t border-slate-800/50">
            <div className="flex items-center gap-3 text-emerald-400 mb-3">
              <Zap size={18} fill="currentColor" />
              <span className="text-[10px] font-black uppercase tracking-widest">Scaling Protocol</span>
            </div>
            <p className="text-[9px] text-slate-500 font-bold leading-relaxed uppercase">
              Current Load: {stats.totalSubmissions > 1000 ? 'HEAVY' : 'NORMAL'}<br/>
              Nodes: 4 Dedicated Clusters<br/>
              Status: Scalability Mode Ready
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;