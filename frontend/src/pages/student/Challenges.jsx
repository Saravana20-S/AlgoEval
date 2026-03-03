import React, { useState, useEffect } from 'react';
import { Search, ChevronRight, Terminal as TerminalIcon, Cpu, ChevronLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const Challenges = () => {
  const [challenges, setChallenges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const limit = 12;
  const navigate = useNavigate();

  useEffect(() => {
    const fetchChallenges = async () => {
      setLoading(true);
      try {
       
        const res = await axios.get(`http://localhost:8000/api/v1/challenges`, {
          params: { 
            search: search,
            skip: (page - 1) * limit,
            limit: limit
          }
        });
        setChallenges(res.data);
      } catch (err) {
        console.error("Failed to fetch from Terminal Bank", err);
      } finally {
        setLoading(false);
      }
    };

    const delayDebounceFn = setTimeout(() => {
      fetchChallenges();
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [search, page]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      
 
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-black text-slate-800 italic uppercase tracking-tight flex items-center gap-3">
            <TerminalIcon className="text-indigo-600" size={32} />
            Terminal Bank
          </h1>
          <p className="text-[10px] font-black text-slate-400 tracking-[0.2em] uppercase">
            Cluster Status: Logic Library Synchronized
          </p>
        </div>

  
        <div className="flex items-center gap-2">
          <button 
            disabled={page === 1}
            onClick={() => setPage(p => p - 1)}
            className="p-2 rounded-xl border-2 border-indigo-50 hover:bg-white disabled:opacity-30 transition-all"
          >
            <ChevronLeft size={20} className="text-indigo-600" />
          </button>
          <span className="text-[10px] font-black text-slate-800 bg-white px-4 py-2 rounded-xl border-2 border-indigo-50">
            PAGE {page}
          </span>
          <button 
            onClick={() => setPage(p => p + 1)}
            className="p-2 rounded-xl border-2 border-indigo-50 hover:bg-white transition-all"
          >
            <ChevronRight size={20} className="text-indigo-600" />
          </button>
        </div>
      </div>

    
      <div className="relative max-w-2xl">
        <div className="absolute left-5 top-1/2 -translate-y-1/2 text-indigo-500">
          <Search size={20} strokeWidth={3} />
        </div>
        <input 
          type="text"
          value={search}
          placeholder="FILTER BY TITLE OR LOGIC KEYWORD..."
          className="w-full pl-14 pr-6 py-5 bg-white border-2 border-indigo-50 rounded-[2rem] text-[11px] font-black tracking-widest focus:border-indigo-500 focus:shadow-2xl focus:shadow-indigo-100 outline-none transition-all"
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1); 
          }}
        />
      </div>

     
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 space-y-4">
          <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-[10px] font-black text-indigo-500 animate-pulse tracking-widest">QUERYING ATLAS CLUSTER...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-20">
          {challenges.length > 0 ? challenges.map((item) => (
            <div 
              key={item.challenge_id}
              onClick={() => navigate(`/challenges/${item.challenge_id}`)}
              className="group bg-white p-7 rounded-[2.5rem] border-2 border-indigo-50 hover:border-indigo-500 hover:shadow-2xl hover:shadow-indigo-100 transition-all cursor-pointer relative overflow-hidden flex flex-col h-full"
            >
              <div className="flex justify-between items-center mb-6">
                <span className={`px-4 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-tighter ${
                  item.category === 'LeetCode' ? 'bg-amber-50 text-amber-600' : 'bg-indigo-50 text-indigo-600'
                }`}>
                  {item.category}
                </span>
                <span className="text-[9px] font-bold text-slate-300 font-mono">#{item.challenge_id}</span>
              </div>

              <h3 className="text-lg font-black text-slate-800 mb-3 uppercase leading-tight group-hover:text-indigo-600 transition-colors">
                {item.title}
              </h3>

              <p className="text-[10px] text-slate-400 font-medium line-clamp-3 mb-6 leading-relaxed flex-grow">
                {item.description}
              </p>

          
              <div className="flex flex-wrap gap-1.5 mb-8">
                {item.evaluation_keywords?.slice(0, 2).map(tag => (
                   <span key={tag} className="flex items-center gap-1 px-2 py-1 bg-slate-50 text-[8px] font-black text-slate-500 rounded-lg uppercase">
                     <div className="w-1 h-1 rounded-full bg-emerald-500" />
                     {tag}
                   </span>
                ))}
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-slate-50 mt-auto">
                 <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600">
                        <Cpu size={14} />
                    </div>
                    <span className="text-[9px] font-black text-slate-700 uppercase italic">Deploy</span>
                 </div>
                 <ChevronRight size={18} className="text-slate-300 group-hover:translate-x-2 transition-transform group-hover:text-indigo-600"/>
              </div>
            </div>
          )) : (
            <div className="col-span-full py-20 text-center">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">No logical objectives found matching your query.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Challenges;