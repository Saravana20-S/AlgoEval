import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Cpu, CheckCircle, XCircle, Code, 
  ChevronLeft, Play, Save, Info 
} from 'lucide-react';
import axios from 'axios';
import { auth } from "../../api/firebase";
import { toast } from 'react-hot-toast';

const EvaluationTerminal = () => {
  const { submissionId } = useParams();
  const navigate = useNavigate();
  const [submission, setSubmission] = useState(null);
  const [loading, setLoading] = useState(true);
  const [evalResult, setEvalResult] = useState({ feedback: '', adjustment: 0 });

  useEffect(() => {
    const fetchFullSubmission = async () => {
      try {
        const user = auth.currentUser;
        const token = await user.getIdToken();
      
        const res = await axios.get(`http://localhost:8000/api/v1/submissions/${submissionId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setSubmission(res.data);
      } catch (err) {
        toast.error("Critical Error: Submission Logic Lost");
      } finally {
        setLoading(false);
      }
    };
    fetchFullSubmission();
  }, [submissionId]);

  const handleFinalize = async () => {

    toast.success("Normalization Confirmed. Grade Pushed.");
    navigate('/faculty/dashboard');
  };

  if (loading) return <div className="p-10 text-center font-black animate-pulse">BOOTING TERMINAL...</div>;

  return (
    <div className="space-y-6 animate-in slide-in-from-right duration-500 font-sans">
    
      <div className="flex justify-between items-center border-b border-slate-200 pb-6">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-400 hover:text-slate-900 font-bold text-xs uppercase transition-all">
          <ChevronLeft size={16} /> Return to Queue
        </button>
        <div className="flex gap-3">
          <button className="px-6 py-2 bg-slate-100 rounded-xl text-slate-600 font-black text-[10px] uppercase tracking-widest hover:bg-slate-200 transition-all">
            Run Test Cases
          </button>
          <button onClick={handleFinalize} className="px-6 py-2 bg-indigo-600 text-white rounded-xl font-black text-[10px] uppercase tracking-widest shadow-lg hover:bg-indigo-700 transition-all">
            Finalize Evaluation
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
  
        <div className="bg-slate-900 rounded-[2rem] p-8 text-indigo-300 font-mono text-xs overflow-hidden shadow-2xl">
          <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-4">
            <span className="text-[10px] font-black uppercase text-slate-500 tracking-[0.2em] flex items-center gap-2">
              <Code size={14} /> Normalized Input
            </span>
            <span className="text-slate-600 text-[9px] uppercase font-bold">{submission?.id}</span>
          </div>
          <pre className="overflow-x-auto whitespace-pre-wrap leading-relaxed">
            {submission?.code_snippet || "// No code ingested for this session"}
          </pre>
        </div>

     
        <div className="space-y-6">
          <div className="bg-white rounded-[2rem] border border-slate-200 p-8 shadow-sm">
            <h3 className="font-black text-slate-900 uppercase italic text-lg mb-6 flex items-center gap-2">
              <Cpu className="text-indigo-600" size={20} /> Rubric Alignment
            </h3>
            
            <div className="space-y-4">
              {submission?.rubric_criteria?.map((item, i) => (
                <div key={i} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <div className="flex items-center gap-3">
                    {item.passed ? <CheckCircle className="text-emerald-500" size={18} /> : <XCircle className="text-rose-500" size={18} />}
                    <span className="text-[11px] font-bold text-slate-600 uppercase tracking-tighter">{item.name}</span>
                  </div>
                  <span className="text-xs font-black text-slate-900">{item.points} pts</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-indigo-900 rounded-[2rem] p-8 text-white shadow-xl shadow-indigo-100">
            <h4 className="font-black text-[10px] uppercase tracking-widest mb-4 opacity-60">Evaluator Feedback</h4>
            <textarea 
              className="w-full bg-indigo-950/50 border border-indigo-800 rounded-2xl p-4 text-xs font-bold focus:ring-2 focus:ring-indigo-400 outline-none h-32"
              placeholder="Type your logical assessment here..."
              value={evalResult.feedback}
              onChange={(e) => setEvalResult({...evalResult, feedback: e.target.value})}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default EvaluationTerminal;