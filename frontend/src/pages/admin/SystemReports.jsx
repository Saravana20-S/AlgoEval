import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, RadarChart, PolarGrid, PolarAngleAxis, Radar } from 'recharts';
import { Activity, Database, Zap, Target } from 'lucide-react';
import axios from 'axios';

const COLORS = ['#e11d48', '#2563eb', '#4f46e5', '#10b981'];

const SystemReports = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const token = localStorage.getItem("fb-token");
        const res = await axios.get('http://localhost:8000/api/v1/challenges/reports/distribution', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setData(res.data);
      } catch (err) {
        console.error("Report Sync Error", err);
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  if (loading) return <div className="p-20 text-center font-black animate-pulse">SYNCHRONIZING ANALYTICS...</div>;

  return (
    <div className="p-6 bg-slate-50 min-h-screen space-y-8">
      <header className="flex justify-between items-end mb-10">
        <div>
          <h1 className="text-4xl font-black text-slate-900 italic tracking-tighter uppercase">System <span className="text-rose-600">Intelligence</span></h1>
          <p className="text-xs font-bold text-slate-400 tracking-widest uppercase">Real-time Cluster Distribution</p>
        </div>
        <div className="bg-white px-6 py-3 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-[10px] font-black text-slate-400 uppercase">Nodes Monitored</span>
            <div className="text-2xl font-black text-slate-900">2,842</div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      
        <div className="lg:col-span-2 bg-white p-8 rounded-[3rem] shadow-xl border border-slate-100">
          <div className="flex items-center gap-3 mb-8">
            <Database className="text-rose-600" />
            <h2 className="font-black uppercase tracking-widest text-sm">Category Saturation</h2>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.category_distribution}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 900}} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10}} />
                <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{borderRadius: '15px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}} />
                <Bar dataKey="value" fill="#0f172a" radius={[10, 10, 0, 0]} barSize={60} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-slate-900 p-8 rounded-[3rem] shadow-xl text-white">
          <div className="flex items-center gap-3 mb-8">
            <Activity className="text-emerald-400" />
            <h2 className="font-black uppercase tracking-widest text-sm">Complexity Matrix</h2>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data?.difficulty_stats}>
                <PolarGrid stroke="#334155" />
                <PolarAngleAxis dataKey="subject" tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 900}} />
                <Radar name="Challenges" dataKey="A" stroke="#10b981" fill="#10b981" fillOpacity={0.6} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-white p-8 rounded-[3rem] shadow-sm border border-slate-100">
          <h2 className="font-black uppercase tracking-widest text-sm mb-6 flex items-center gap-2">
            <Target className="text-blue-600" size={18} /> Rubric Keyword Density
          </h2>
          <div className="flex flex-wrap gap-3">
            {data?.keyword_cloud.map((item, i) => (
              <div key={i} className="px-6 py-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center gap-4">
                <span className="text-xs font-black uppercase text-slate-500">{item.tag}</span>
                <span className="bg-slate-900 text-white text-[10px] px-2 py-1 rounded-lg font-mono">{item.count}</span>
              </div>
            ))}
          </div>
      </div>
    </div>
  );
};

export default SystemReports;
