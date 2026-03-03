import React, { useState, useEffect } from 'react';
import { 
  Layers, Plus, Save, Trash2, CheckCircle2, 
  Target, Zap, AlertCircle, Loader2, Database
} from 'lucide-react';
import axios from 'axios';
import { auth } from "../../api/firebase";
import { toast } from 'react-hot-toast';


const MOCK_RUBRICS = [
  {
    _id: "mock_1",
    title: "Bubble Sort Logic",
    algo_type: "Sorting",
    constraints: ["O(n²) Time Complexity", "In-place Swap Logic", "Nested Loop Structure"],
    passing_score: 85,
    is_mock: true
  },
  {
    _id: "mock_2",
    title: "Binary Search Tree",
    algo_type: "Data Structures",
    constraints: ["Recursive Insertion", "Left < Root < Right", "Logarithmic Search"],
    passing_score: 90,
    is_mock: true
  }
];

const RubricArchitect = () => {
  const [rubrics, setRubrics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const fetchRubrics = async () => {
      try {
        const user = auth.currentUser;
        if (!user) return;
        const token = await user.getIdToken();
        
        const response = await axios.get('http://localhost:8000/api/v1/rubrics', {
          headers: { Authorization: `Bearer ${token}` }
        });
        
     
        if (response.data.length === 0) {
          setRubrics(MOCK_RUBRICS);
        } else {
          setRubrics(response.data);
        }
      } catch (error) {
        console.error("DB Fetch Error:", error);
        toast.error("Using local mock storage (DB Offline)");
        setRubrics(MOCK_RUBRICS);
      } finally {
        setLoading(false);
      }
    };
    fetchRubrics();
  }, []);

  const handleCreateRubric = async () => {
    setIsSaving(true);
    const newRubric = {
      title: "New Logic Challenge",
      algo_type: "Flow Control",
      constraints: ["Input Validation", "Edge Case Handling"],
      passing_score: 75,
      created_at: new Date()
    };

    try {
      const user = auth.currentUser;
      const token = await user.getIdToken();
      const response = await axios.post('http://localhost:8000/api/v1/rubrics', newRubric, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
  
      const cleanRubrics = rubrics.filter(r => !r.is_mock);
      setRubrics([...cleanRubrics, response.data]);
      toast.success("Real Rubric Published to MongoDB");
    } catch (error) {
      toast.error("Database Write Failed - Check API Connection");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      if (id.startsWith('mock_')) {
        setRubrics(rubrics.filter(r => r._id !== id));
        return;
      }
      const user = auth.currentUser;
      const token = await user.getIdToken();
      await axios.delete(`http://localhost:8000/api/v1/rubrics/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setRubrics(rubrics.filter(r => r._id !== id));
      toast.success("Rubric Deleted");
    } catch (err) {
      toast.error("Delete Failed");
    }
  };

  if (loading) return (
    <div className="h-96 flex flex-col items-center justify-center">
      <Loader2 className="animate-spin text-indigo-600 mb-4" size={32} />
      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Accessing Logic Repository...</p>
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-700 p-6">
      <header className="flex justify-between items-center">
        <div>
          <p className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.4em] mb-2">Rule Definition</p>
          <h2 className="text-3xl font-black text-slate-900 uppercase italic tracking-tighter">Rubric <span className="text-slate-400">Architect</span></h2>
        </div>
        <button 
          onClick={handleCreateRubric}
          disabled={isSaving}
          className="bg-indigo-600 text-white px-8 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center gap-3 hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-200 disabled:opacity-50"
        >
          {isSaving ? <Loader2 className="animate-spin" size={14} /> : <Plus size={16} />}
          Initialize New Rubric
        </button>
      </header>

      {/* RUBRIC GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {rubrics.map((rubric) => (
          <div key={rubric._id} className="bg-white rounded-[2.5rem] border border-slate-200 p-10 hover:border-indigo-500 transition-all group shadow-sm relative overflow-hidden">
            {rubric.is_mock && (
              <div className="absolute top-0 left-0 bg-amber-400 text-[8px] font-black text-white px-4 py-1 uppercase tracking-tighter rounded-br-xl">
                Demo Mode
              </div>
            )}
            
            <div className="flex justify-between items-start mb-8">
              <div className="bg-slate-900 text-white p-4 rounded-2xl group-hover:bg-indigo-600 transition-colors">
                <Layers size={24} />
              </div>
              <div className="flex gap-2">
                <span className="bg-emerald-50 text-emerald-600 text-[9px] font-black px-3 py-1 rounded-full uppercase border border-emerald-100">Active</span>
                <button 
                  onClick={() => handleDelete(rubric._id)}
                  className="text-slate-300 hover:text-rose-500 transition-colors"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>

            <h3 className="text-xl font-black text-slate-900 uppercase italic tracking-tighter mb-2">{rubric.title}</h3>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2">
              <Database size={12} /> {rubric.algo_type} Logic Model
            </p>

            {/* LIVE CONSTRAINTS */}
            <div className="space-y-3 mb-8">
              {rubric.constraints?.map((con, idx) => (
                <div key={idx} className="flex items-center gap-3 bg-slate-50 p-3 rounded-xl border border-slate-100 group-hover:bg-indigo-50 transition-colors">
                  <Target size={14} className="text-indigo-600" />
                  <span className="text-[11px] font-bold text-slate-600">{con}</span>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-4 border-t border-slate-50 pt-8 mt-4">
              <div className="flex items-center gap-3">
                <div className="bg-amber-50 p-2 rounded-lg"><Zap size={14} className="text-amber-500" /></div>
                <div>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Min. Score</p>
                  <p className="text-sm font-black text-slate-900">{rubric.passing_score}%</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="bg-indigo-50 p-2 rounded-lg"><AlertCircle size={14} className="text-indigo-600" /></div>
                <div>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Logic Flags</p>
                  <p className="text-sm font-black text-slate-900">{rubric.constraints?.length || 0} Criticals</p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RubricArchitect;