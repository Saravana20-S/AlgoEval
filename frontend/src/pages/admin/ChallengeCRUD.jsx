


import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { 
  Plus, Search, Edit2, Trash2, X, Code, 
  ChevronLeft, ChevronRight, Loader2, Save, Terminal, Tag, 
  Filter, BarChart3, Layers, Zap
} from 'lucide-react';
import axios from 'axios';

const ChallengeCRUD = () => {
  const [challenges, setChallenges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [skip, setSkip] = useState(0);
  const ITEMS_PER_PAGE = 12;

  const [activeDifficulty, setActiveDifficulty] = useState("All");
  const [activeCategory, setActiveCategory] = useState("All");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    challenge_id: '', title: '', category: 'LeetCode', description: '', 
    golden_solution: '', difficulty: 'Medium', evaluation_keywords: ''
  });

  const fetchChallenges = useCallback(async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("fb-token");
      

      const res = await axios.get(`http://localhost:8000/api/v1/challenges/`, {
        params: { search: searchTerm, skip: 0, limit: 4000 },
        headers: { Authorization: `Bearer ${token}` }
      });
      
      const data = Array.isArray(res.data) ? res.data : [];
      setChallenges(data);
    } catch (err) { 
      console.error("Sync Error:", err); 
      setChallenges([]); 
    } finally { setLoading(false); }
  }, [searchTerm]);

  useEffect(() => { fetchChallenges(); }, [fetchChallenges]);

  const stats = useMemo(() => {
    const safeData = challenges || [];
    const getCount = (cat) => safeData.filter(c => c.category?.toLowerCase() === cat.toLowerCase()).length;

    return {
      total: safeData.length,
      easy: safeData.filter(c => c.difficulty === 'Easy').length,
      medium: safeData.filter(c => c.difficulty === 'Medium').length,
      hard: safeData.filter(c => c.difficulty === 'Hard').length,
      leetcode: getCount('LeetCode'),
      pseudocode: getCount('Pseudocode'),
      flowchart: getCount('Flowchart'),
    };
  }, [challenges]);

 
  const allFiltered = useMemo(() => {
    return challenges.filter(c => {
      const matchDiff = activeDifficulty === "All" || c.difficulty === activeDifficulty;
      const matchCat = activeCategory === "All" || (c.category?.toLowerCase() === activeCategory.toLowerCase());
      return matchDiff && matchCat;
    });
  }, [challenges, activeDifficulty, activeCategory]);

  const paginatedChallenges = useMemo(() => {
    return allFiltered.slice(skip, skip + ITEMS_PER_PAGE);
  }, [allFiltered, skip]);

  const totalPages = Math.ceil(allFiltered.length / ITEMS_PER_PAGE);

  const handlePageChange = (direction) => {
    if (direction === 'next' && skip + ITEMS_PER_PAGE < allFiltered.length) {
      setSkip(prev => prev + ITEMS_PER_PAGE);
    } else if (direction === 'prev' && skip > 0) {
      setSkip(prev => prev - ITEMS_PER_PAGE);
    }
  };

  const openCreateModal = () => {
    setIsEditing(false);
    setFormData({ challenge_id: '', title: '', category: 'LeetCode', description: '', golden_solution: '', difficulty: 'Medium', evaluation_keywords: '' });
    setIsModalOpen(true);
  };

  const openEditModal = (lab) => {
    setIsEditing(true);
    setFormData({ 
      ...lab, 
      evaluation_keywords: Array.isArray(lab.evaluation_keywords) ? lab.evaluation_keywords.join(", ") : (lab.evaluation_keywords || "") 
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("fb-token");
      const processedData = {
        ...formData,
        evaluation_keywords: typeof formData.evaluation_keywords === 'string' 
          ? formData.evaluation_keywords.split(',').map(k => k.trim()).filter(k => k !== "")
          : formData.evaluation_keywords
      };
      
      if (isEditing) {
        await axios.patch(`http://localhost:8000/api/v1/challenges/${formData.challenge_id}`, processedData, {
          headers: { Authorization: `Bearer ${token}` }
        });
      } else {
        await axios.post(`http://localhost:8000/api/v1/challenges/`, processedData, {
          headers: { Authorization: `Bearer ${token}` }
        });
      }
      setIsModalOpen(false);
      fetchChallenges();
    } catch (err) { alert("Database Write Error"); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("PERMANENTLY DELETE CHALLENGE?")) return;
    try {
      const token = localStorage.getItem("fb-token");
      await axios.delete(`http://localhost:8000/api/v1/challenges/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchChallenges();
    } catch (err) { alert("Delete Failed"); }
  };

  return (
    <div className="flex flex-col gap-6 p-4 bg-slate-50 min-h-screen font-sans">

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
        {[
          { label: 'Total', count: stats.total, color: 'bg-slate-900', filter: 'All', type: 'cat' },
          { label: 'Easy', count: stats.easy, color: 'bg-emerald-500', filter: 'Easy', type: 'diff' },
          { label: 'Medium', count: stats.medium, color: 'bg-amber-500', filter: 'Medium', type: 'diff' },
          { label: 'Hard', count: stats.hard, color: 'bg-rose-500', filter: 'Hard', type: 'diff' },
          { label: 'LeetCode', count: stats.leetcode, color: 'bg-blue-600', filter: 'LeetCode', type: 'cat' },
          { label: 'Pseudo', count: stats.pseudocode, color: 'bg-indigo-600', filter: 'Pseudocode', type: 'cat' },
          { label: 'Flow', count: stats.flowchart, color: 'bg-cyan-600', filter: 'Flowchart', type: 'cat' },
        ].map((s) => (
          <button 
            key={s.label}
            onClick={() => {
              setSkip(0);
              s.type === 'diff' ? setActiveDifficulty(s.filter) : setActiveCategory(s.filter);
            }}
            className={`${s.color} text-white p-4 rounded-[1.5rem] shadow-lg hover:translate-y-[-4px] transition-all flex flex-col items-start`}
          >
            <span className="opacity-70 uppercase text-[8px] font-black tracking-widest">{s.label}</span>
            <span className="text-xl font-black italic">{s.count}</span>
          </button>
        ))}
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
     
        <div className="w-full lg:w-72 space-y-4">
          <div className="bg-white p-6 rounded-[2.5rem] border border-slate-200 shadow-sm">
            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
               <Filter size={12}/> Navigation
            </h4>
            <div className="space-y-2">
              <p className="text-[9px] font-bold text-slate-400 ml-2 uppercase">Difficulty</p>
              {['All', 'Easy', 'Medium', 'Hard'].map(d => (
                <button key={d} onClick={() => {setActiveDifficulty(d); setSkip(0);}}
                  className={`w-full text-left px-5 py-3 rounded-2xl text-[10px] font-black uppercase transition-all ${
                    activeDifficulty === d ? 'bg-rose-600 text-white shadow-md' : 'bg-slate-50 text-slate-500 hover:bg-slate-100'
                  }`}> {d}
                </button>
              ))}
              <div className="h-4"></div>
              <p className="text-[9px] font-bold text-slate-400 ml-2 uppercase">Category</p>
              {['All', 'LeetCode', 'Pseudocode', 'Flowchart'].map(c => (
                <button key={c} onClick={() => {setActiveCategory(c); setSkip(0);}}
                  className={`w-full text-left px-5 py-3 rounded-2xl text-[10px] font-black uppercase transition-all ${
                    activeCategory === c ? 'bg-slate-900 text-white shadow-md' : 'bg-slate-50 text-slate-500 hover:bg-slate-100'
                  }`}> {c}
                </button>
              ))}
            </div>
          </div>
        </div>

    
        <div className="flex-1 space-y-6">
          <div className="flex flex-wrap justify-between items-center bg-white p-4 rounded-[2rem] border border-slate-200 shadow-sm gap-4">
            <div className="relative flex-1 max-w-md ml-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input 
                type="text" placeholder="SEARCH BY TITLE OR ID..." value={searchTerm}
                onChange={(e) => {setSearchTerm(e.target.value); setSkip(0);}}
                className="w-full pl-10 pr-4 py-3 bg-slate-50 rounded-2xl text-xs font-bold outline-none border-none focus:ring-2 ring-rose-500/20"
              />
            </div>
            
            <div className="flex items-center gap-4">
               <button onClick={() => handlePageChange('prev')} disabled={skip === 0} className="p-2 bg-slate-100 rounded-xl disabled:opacity-30 hover:bg-slate-200 transition-all"><ChevronLeft size={20}/></button>
               <span className="text-[10px] font-black text-slate-500 uppercase">Page {Math.floor(skip/ITEMS_PER_PAGE) + 1} / {totalPages || 1}</span>
               <button onClick={() => handlePageChange('next')} disabled={skip + ITEMS_PER_PAGE >= allFiltered.length} className="p-2 bg-slate-100 rounded-xl disabled:opacity-30 hover:bg-slate-200 transition-all"><ChevronRight size={20}/></button>
            </div>

            <button onClick={openCreateModal} className="mx-4 bg-slate-900 text-white px-8 py-3 rounded-2xl font-black text-[10px] uppercase hover:bg-rose-600 transition-all shadow-lg">
              + New Entry
            </button>
          </div>

          {loading ? (
            <div className="flex flex-col items-center py-20 gap-4">
               <Loader2 className="animate-spin text-rose-600" size={40} />
               <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Analyzing Dataset...</span>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {paginatedChallenges.length > 0 ? paginatedChallenges.map((lab) => (
                <div key={lab.challenge_id} className="bg-white rounded-[2rem] border border-slate-200 p-6 group hover:border-rose-500 transition-all shadow-sm flex flex-col h-full">
                  <div className="flex justify-between items-start mb-4">
                    <span className="text-[8px] font-black px-3 py-1 rounded-full bg-slate-100 text-slate-500 uppercase tracking-tighter border border-slate-200">
                      {lab.category}
                    </span>
                    <div className="flex gap-2">
                      <button onClick={() => openEditModal(lab)} className="p-2 text-blue-500 bg-blue-50 hover:bg-blue-500 hover:text-white rounded-xl transition-all"><Edit2 size={14}/></button>
                      <button onClick={() => handleDelete(lab.challenge_id)} className="p-2 text-rose-500 bg-rose-50 hover:bg-rose-500 hover:text-white rounded-xl transition-all"><Trash2 size={14}/></button>
                    </div>
                  </div>
                  <h3 className="text-sm font-black text-slate-800 uppercase leading-tight mb-2 line-clamp-2">{lab.title}</h3>
                  <p className="text-[10px] text-slate-400 font-medium mb-6 line-clamp-3">{lab.description}</p>
                  
                  <div className="mt-auto pt-4 border-t border-slate-50 flex justify-between items-center">
                    <span className="text-[9px] font-mono text-slate-400">{lab.challenge_id}</span>
                    <div className="flex items-center gap-2">
                       <span className="text-[9px] font-black uppercase text-slate-400">{lab.difficulty}</span>
                       <div className={`w-3 h-3 rounded-full shadow-inner ${lab.difficulty === 'Hard' ? 'bg-rose-500' : lab.difficulty === 'Medium' ? 'bg-amber-500' : 'bg-emerald-500'}`}></div>
                    </div>
                  </div>
                </div>
              )) : (
                <div className="col-span-full py-20 text-center bg-white rounded-[3rem] border-2 border-dashed border-slate-200">
                   <p className="text-slate-400 font-black uppercase text-xs tracking-widest">No matching records found</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

 
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xl z-50 flex items-center justify-center p-6">
          <div className="bg-white rounded-[3rem] w-full max-w-6xl max-h-[92vh] overflow-hidden shadow-2xl flex flex-col border border-white/20">
            <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <div>
                <h2 className="text-2xl font-black text-slate-900 uppercase italic tracking-tighter">
                  Node <span className="text-rose-600">{isEditing ? 'Modification' : 'Injection'}</span>
                </h2>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{formData.challenge_id || 'System ID Pending'}</p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="bg-white p-3 rounded-2xl shadow-sm text-slate-400 hover:text-rose-600 transition-colors"><X size={24}/></button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-10 overflow-y-auto grid grid-cols-1 lg:grid-cols-2 gap-10">
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-6">
                   <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-500 uppercase ml-1">Challenge ID</label>
                      <input required disabled={isEditing} className="w-full bg-slate-100 border-none rounded-2xl p-4 text-xs font-bold" 
                        value={formData.challenge_id} onChange={e => setFormData({...formData, challenge_id: e.target.value})} />
                   </div>
                   <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-500 uppercase ml-1">Category</label>
                      <select required className="w-full bg-slate-50 border-none rounded-2xl p-4 text-xs font-bold appearance-none" 
                        value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}>
                        <option>LeetCode</option>
                        <option>Pseudocode</option>
                        <option>Flowchart</option>
                      </select>
                   </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase ml-1">Problem Title</label>
                  <input required className="w-full bg-slate-50 border-none rounded-2xl p-4 text-xs font-bold" 
                    value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
                </div>

                <div className="grid grid-cols-2 gap-6">
                   <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-500 uppercase ml-1">Difficulty</label>
                      <select className="w-full bg-slate-50 border-none rounded-2xl p-4 text-xs font-bold appearance-none" 
                        value={formData.difficulty} onChange={e => setFormData({...formData, difficulty: e.target.value})}>
                        <option>Easy</option><option>Medium</option><option>Hard</option>
                      </select>
                   </div>
                   <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-500 uppercase ml-1">Evaluation Tags (CSV)</label>
                      <input className="w-full bg-slate-50 border-none rounded-2xl p-4 text-xs font-bold" 
                        placeholder="BFS, DFS, Matrix"
                        value={formData.evaluation_keywords} onChange={e => setFormData({...formData, evaluation_keywords: e.target.value})} />
                   </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase ml-1">Description</label>
                  <textarea className="w-full bg-slate-50 border-none rounded-2xl p-5 text-xs font-medium h-40 leading-relaxed" 
                    value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
                </div>
              </div>

              <div className="space-y-6 flex flex-col">
                <div className="space-y-2 flex-1 flex flex-col">
                  <label className="text-[10px] font-black text-slate-500 uppercase ml-1 flex items-center gap-2"><Terminal size={14} className="text-emerald-500"/> Golden Solution Source</label>
                  <textarea required className="flex-1 w-full bg-slate-900 text-emerald-400 border-none rounded-[2rem] p-6 text-[11px] font-mono leading-relaxed shadow-2xl min-h-[400px]" 
                    value={formData.golden_solution} onChange={e => setFormData({...formData, golden_solution: e.target.value})} />
                </div>
                <button type="submit" className="w-full bg-slate-900 text-white py-6 rounded-[2rem] font-black text-xs uppercase tracking-[0.4em] hover:bg-rose-600 transition-all shadow-xl hover:translate-y-[-2px]">
                   Commit to Mainframe
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChallengeCRUD;