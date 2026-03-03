


import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, Terminal as TerminalIcon, 
  PlayCircle, FileUp, CheckCircle2, Cpu,
  AlertTriangle, Code2, Layers, Binary
} from 'lucide-react';
import axios from 'axios';


let ReactMarkdown, remarkMath, rehypeKatex;
try {
  ReactMarkdown = require('react-markdown').default;
  remarkMath = require('remark-math').default;
  rehypeKatex = require('rehype-katex').default;
  require('katex/dist/katex.min.css');
} catch (e) {
  console.warn("Markdown/LaTeX libraries not found. Falling back to plain text.");
}

const ChallengeDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [challenge, setChallenge] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
       
        const res = await axios.get(`http://localhost:8000/api/v1/challenges/${id}`);
        setChallenge(res.data);
      } catch (err) {
        console.error("Initialization Failure", err);
        setError("Failed to fetch objective from the cluster.");
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [id]);

  if (loading) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
      <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Decoding Objective...</p>
    </div>
  );

  if (error) return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
      <AlertTriangle className="text-rose-500" size={48} />
      <p className="text-sm font-black text-slate-800 uppercase italic">{error}</p>
      <button onClick={() => navigate('/challenges')} className="text-[10px] font-bold text-indigo-600 uppercase border-b border-indigo-600 pb-1">Return to Bank</button>
    </div>
  );


  const isNarrowPage = false; 
  const maxWidthClass = isNarrowPage ? 'max-w-[500px]' : 'max-w-[1400px]';

  return (
    <div className={`${maxWidthClass} mx-auto space-y-8 animate-in slide-in-from-bottom-4 duration-700 pb-20`}>
      

      <button 
        onClick={() => navigate('/challenges')}
        className="flex items-center gap-2 text-slate-400 hover:text-indigo-600 transition-colors group"
      >
        <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
        <span className="text-[10px] font-black uppercase tracking-widest">Return to Bank</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
       
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-8 md:p-10 rounded-[2.5rem] border border-slate-100 shadow-sm relative overflow-hidden">
            <div className="flex items-center gap-3 mb-6">
               <span className="px-3 py-1 bg-indigo-50 text-indigo-600 text-[9px] font-black rounded-lg uppercase tracking-tighter">
                 {challenge.category || 'Logic Objective'}
               </span>
               <div className="h-1 w-1 bg-slate-200 rounded-full" />
               <span className="text-[10px] font-mono text-slate-400">ID: {challenge.challenge_id}</span>
            </div>

            <h1 className="text-3xl font-black text-slate-900 uppercase italic mb-8">
              {challenge.title}
            </h1>

            <div className="prose prose-slate max-w-none mb-10">
              <h4 className="text-[10px] font-black text-indigo-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                <Cpu size={14} /> Description & Constraints
              </h4>
              <div className="text-slate-600 leading-relaxed font-medium text-lg">
                {ReactMarkdown ? (
                  <ReactMarkdown 
                    remarkPlugins={[remarkMath]} 
                    rehypePlugins={[rehypeKatex]}
                  >
                    {challenge.description}
                  </ReactMarkdown>
                ) : (
                  <p className="whitespace-pre-wrap">{challenge.description}</p>
                )}
              </div>
            </div>

          
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-8 border-t border-slate-50">
              {challenge.evaluation_keywords?.map((kw) => (
                <div key={kw} className="flex items-center gap-2 p-3 bg-slate-50 rounded-2xl border border-slate-100">
                  <Binary size={14} className="text-indigo-500" />
                  <span className="text-[9px] font-black text-slate-700 uppercase tracking-tight">{kw}</span>
                </div>
              ))}
            </div>
          </div>

          {/* REFERENCE SOLUTION BLOCK (The "Golden Solution") */}
          <div className="bg-[#0F172A] rounded-[2.5rem] overflow-hidden border border-slate-800 shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 bg-slate-800/50 border-b border-slate-800">
                <div className="flex items-center gap-2">
                    <Code2 size={16} className="text-indigo-400" />
                    <span className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em]">Reference Logic Solution</span>
                </div>
                <div className="flex gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-rose-500/20 border border-rose-500/40" />
                    <div className="w-2.5 h-2.5 rounded-full bg-amber-500/20 border border-amber-500/40" />
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/20 border border-emerald-500/40" />
                </div>
            </div>
            <div className="p-6 md:p-8 overflow-x-auto">
                <pre className="font-mono text-sm leading-relaxed text-indigo-100/90">
                    <code>{challenge.golden_solution}</code>
                </pre>
            </div>
          </div>
        </div>

      
        <div className="space-y-6">
          <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm sticky top-28">
            <h3 className="text-[11px] font-black text-slate-900 uppercase tracking-widest mb-6 flex items-center gap-2">
                <Layers size={16} className="text-indigo-600" /> Protocol Intel
            </h3>

            <div className="space-y-4 mb-8">
              <div className="p-5 bg-slate-50 rounded-[2rem] border border-slate-100">
                <p className="text-[9px] font-black text-slate-400 uppercase mb-1">Complexity</p>
                <p className="text-sm font-bold uppercase tracking-widest text-indigo-600">{challenge.difficulty || 'Classified'}</p>
              </div>
              
              <div className="p-5 bg-slate-50 rounded-[2rem] border border-slate-100">
                <p className="text-[9px] font-black text-slate-400 uppercase mb-1">Pass Criterion</p>
                <p className="text-xl font-black italic text-slate-800">85% <span className="text-[10px] font-normal not-italic text-slate-400 ml-1">Logic Match</span></p>
              </div>
            </div>

            <button 
              onClick={() => navigate('/submit', { 
                state: { 
                    challenge_id: challenge.challenge_id, 
                    title: challenge.title,
                    source: 'terminal_bank'
                } 
              })}
              className="w-full py-6 bg-indigo-600 hover:bg-indigo-500 text-white rounded-3xl font-black text-[11px] tracking-[0.2em] uppercase transition-all shadow-xl shadow-indigo-500/40 flex items-center justify-center gap-3 group"
            >
              <FileUp size={20} className="group-hover:-translate-y-1 transition-transform" />
              Initialize Terminal
            </button>
            
            <p className="text-[9px] text-center text-slate-400 mt-8 font-bold leading-relaxed uppercase tracking-widest">
              Secure Environment: Results stored in <br/>
              <span className="text-indigo-600">AlgoEval Collection</span>
            </p>
          </div>
        </div>

      </div>
    </div>
  );
};

export default ChallengeDetail;