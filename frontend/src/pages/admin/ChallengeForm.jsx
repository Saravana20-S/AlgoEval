import React, { useState } from 'react';
import { Save, Code, Braces } from 'lucide-react';

const ChallengeForm = ({ initialData = {} }) => {
  const [form, setForm] = useState({
    title: '',
    challenge_id: '',
    difficulty: 'Medium',
    golden_solution: '',
    description: '',
    evaluation_keywords: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    
    console.log("Submitting Scalable Logic:", form);
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-10 rounded-[3rem] border border-slate-100 space-y-6">
      <div className="grid grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Protocol Title</label>
          <input 
            className="w-full p-4 bg-slate-50 rounded-2xl border-none text-sm font-bold focus:ring-2 ring-rose-500/20 outline-none" 
            placeholder="e.g. 3Sum Closest"
            onChange={(e) => setForm({...form, title: e.target.value})}
          />
        </div>
        <div className="space-y-2">
          <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Challenge ID</label>
          <input 
            className="w-full p-4 bg-slate-50 rounded-2xl border-none text-sm font-bold focus:ring-2 ring-rose-500/20 outline-none" 
            placeholder="LC_3SUM_CLOSEST"
            onChange={(e) => setForm({...form, challenge_id: e.target.value})}
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-2">
            <Code size={14}/> Golden Solution (Python Logic)
        </label>
        <textarea 
          rows="8"
          className="w-full p-6 bg-[#0F172A] text-indigo-300 rounded-[2rem] font-mono text-sm border-none focus:ring-2 ring-rose-500/20 outline-none"
          placeholder="class Solution: ..."
          onChange={(e) => setForm({...form, golden_solution: e.target.value})}
        />
      </div>

      <button type="submit" className="w-full py-6 bg-slate-900 text-white rounded-[2rem] text-[11px] font-black uppercase tracking-[0.3em] hover:bg-rose-600 transition-all shadow-xl shadow-slate-200">
        Commit Challenge to Database
      </button>
    </form>
  );
};

export default ChallengeForm;