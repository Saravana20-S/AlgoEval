import React, { useState, useEffect } from 'react';
import { 
  Users, Search, UserCircle, ArrowRight, 
  TrendingUp, Award, ShieldAlert, Mail, Filter, Loader2
} from 'lucide-react';
import axios from 'axios';
import { auth } from "../../api/firebase";
import { toast } from 'react-hot-toast';

const StudentDirectory = () => {
 
  const [operators, setOperators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchOperators = async () => {
      try {
        const user = auth.currentUser;
        if (!user) return;
        const token = await user.getIdToken();
        
        const response = await axios.get('http://localhost:8000/api/v1/evaluator/operators', {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        
        const data = Array.isArray(response.data) ? response.data : (response.data.list || []);
        setOperators(data);
      } catch (error) {
        console.error("Directory Sync Error:", error);
        toast.error("Failed to sync Student Registry");
        setOperators([]); 
      } finally {
        setLoading(false);
      }
    };
    fetchOperators();
  }, []);

 
  const filteredOperators = operators.filter(op => 
    op.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    op.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return (
    <div className="flex h-96 items-center justify-center">
      <Loader2 className="animate-spin text-indigo-600" size={40} />
    </div>
  );

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-700 p-6 bg-slate-50 min-h-screen">

      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <p className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.4em] mb-2">Academic Registry</p>
          <h2 className="text-3xl font-black text-slate-900 uppercase italic tracking-tighter">
            Student <span className="text-slate-400">Directory</span>
          </h2>
        </div>
        <div className="bg-white px-6 py-3 rounded-2xl border border-slate-200 flex items-center gap-3 shadow-sm">
          <Users size={18} className="text-indigo-600" />
          <span className="text-sm font-black text-slate-900">{filteredOperators.length} Enrolled Students</span>
        </div>
      </div>


      <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-sm flex items-center gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
          <input 
            type="text" 
            placeholder="Search by student name or email..."
            className="w-full bg-slate-50 border-none rounded-2xl py-4 pl-12 pr-4 text-xs font-bold focus:ring-2 focus:ring-indigo-500/20 outline-none transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button className="bg-slate-50 p-4 rounded-2xl text-slate-400 hover:text-indigo-600 transition-colors">
          <Filter size={18} />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredOperators.map((op) => (
          <div key={op.uid} className="bg-white rounded-[2.5rem] border border-slate-200 p-8 hover:shadow-xl hover:shadow-indigo-100/50 transition-all group relative overflow-hidden">
            <div className="flex items-start gap-4 mb-6">
              <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-indigo-200 transition-transform group-hover:scale-110">
                <UserCircle size={28} />
              </div>
              <div>
                <h4 className="font-black text-slate-900 uppercase italic tracking-tighter text-lg leading-tight">
                  {op.name || 'Anonymous Student'}
                </h4>
                <div className="flex items-center gap-2 text-slate-400 mt-1">
                  <Mail size={12} />
                  <span className="text-[10px] font-bold truncate w-40">{op.email}</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="bg-slate-50 p-4 rounded-2xl">
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Avg Logic</p>
                <div className="flex items-center gap-2">
                  <TrendingUp size={14} className="text-emerald-500" />
                  <span className="text-sm font-black text-slate-900">
                    {op.stats?.avg_efficiency ? Math.round(op.stats.avg_efficiency) : '0'}%
                  </span>
                </div>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl">
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Failed Runs</p>
                <div className="flex items-center gap-2">
                  <ShieldAlert size={14} className="text-rose-500" />
                  <span className="text-sm font-black text-slate-900">{op.stats?.total_flags || '0'}</span>
                </div>
              </div>
            </div>

            <button className="w-full bg-slate-900 text-white py-4 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] flex items-center justify-center gap-2 hover:bg-indigo-600 transition-all">
              Inspect Portfolio <ArrowRight size={14} />
            </button>
          </div>
        ))}
      </div>

      {filteredOperators.length === 0 && (
        <div className="text-center py-20 bg-white rounded-[3rem] border-2 border-dashed border-slate-100">
          <Users size={48} className="mx-auto text-slate-200 mb-4" />
          <p className="text-xs font-black text-slate-400 uppercase tracking-widest">No students found matching your search</p>
        </div>
      )}
    </div>
  );
};

export default StudentDirectory;