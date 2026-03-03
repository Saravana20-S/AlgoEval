import React, { useState, useEffect } from 'react';
import { 
  User, Mail, Shield, Building, 
  Camera, Save, Fingerprint, Key, Loader2 
} from 'lucide-react';
import axios from 'axios';
import { auth } from "../../api/firebase";
import { onAuthStateChanged, updateProfile } from 'firebase/auth';
import { toast } from 'react-hot-toast';

const EvaluatorProfile = () => {
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    institution: '',
    role: 'Principal Faculty',
    bio: '',
    photoURL: ''
  });
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          const token = await user.getIdToken();
          
         
          const res = await axios.get(`http://localhost:8000/api/v1/users/me`, {
            headers: { Authorization: `Bearer ${token}` }
          });

        
          setProfile({
            name: res.data.name || user.displayName || 'Evaluator',
            email: user.email,
            institution: res.data.institution || '',
            role: res.data.role || 'Principal Faculty',
            bio: res.data.bio || '',
            photoURL: user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.email}`
          });
        } catch (err) {
          console.error("Sync Error:", err);
      
          setProfile(prev => ({
            ...prev,
            name: user.displayName || '',
            email: user.email,
            photoURL: user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.email}`
          }));
        } finally {
          setLoading(false);
        }
      }
    });

    return () => unsubscribe();
  }, []);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setUpdating(true);
    try {
      const user = auth.currentUser;
      if (!user) throw new Error("No authenticated user");
      const token = await user.getIdToken();

      await updateProfile(user, { displayName: profile.name });

      await axios.put(`http://localhost:8000/api/v1/users/me`, {
        name: profile.name,
        institution: profile.institution,
        bio: profile.bio,
        role: profile.role
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      toast.success("Identity Records Synchronized");
    } catch (err) {
      console.error(err);
      toast.error("Failed to update global records");
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return (
    <div className="h-96 flex flex-col items-center justify-center">
      <Loader2 className="animate-spin text-indigo-600 mb-4" size={32} />
      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Syncing Identity across Clusters...</p>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 p-4">
      <header>
        <p className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.4em] mb-2">Security Console</p>
        <h2 className="text-3xl font-black text-slate-900 uppercase italic tracking-tighter">
          Evaluator <span className="text-slate-400">Identity</span>
        </h2>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
  
        <div className="bg-white rounded-[2.5rem] border border-slate-200 p-8 shadow-sm flex flex-col items-center text-center h-fit sticky top-24">
          <div className="relative mb-6">
            <div className="w-32 h-32 rounded-[2rem] bg-slate-100 border-4 border-white shadow-xl overflow-hidden group">
              <img 
                src={profile.photoURL} 
                alt="Profile" 
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-indigo-600/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer">
                <Camera className="text-white" size={24} />
              </div>
            </div>
          </div>
          
          <h3 className="font-black text-slate-900 uppercase italic tracking-tighter text-xl truncate w-full">
            {profile.name || 'Anonymous'}
          </h3>
          <p className="text-[10px] font-black text-indigo-500 uppercase tracking-widest mt-1 mb-6">
            {profile.role}
          </p>
          
          <div className="w-full pt-6 border-t border-slate-50 space-y-4">
             <div className="flex items-center justify-between text-[9px] font-black uppercase tracking-widest">
                <span className="text-slate-400">Security Clearance</span>
                <span className="text-emerald-500 flex items-center gap-1"><Shield size={10}/> Level 3</span>
             </div>
             <div className="flex items-center justify-between text-[9px] font-black uppercase tracking-widest">
                <span className="text-slate-400">Auth Method</span>
                <span className="text-slate-900">Google SSO</span>
             </div>
          </div>
        </div>

     
        <div className="lg:col-span-2 bg-white rounded-[2.5rem] border border-slate-200 p-6 md:p-10 shadow-sm">
          <form onSubmit={handleUpdate} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <InputGroup 
                label="Full Display Name" 
                value={profile.name} 
                onChange={(v) => setProfile({...profile, name: v})} 
                icon={<User size={16}/>} 
                placeholder="Dr. Jordan Smith"
              />
              <InputGroup 
                label="Primary Email" 
                value={profile.email} 
                disabled 
                icon={<Mail size={16}/>} 
              />
              <InputGroup 
                label="Institution / Department" 
                value={profile.institution} 
                onChange={(v) => setProfile({...profile, institution: v})} 
                icon={<Building size={16}/>} 
                placeholder="Computer Science Dept."
              />
              <InputGroup 
                label="System Permissions" 
                value={profile.role} 
                disabled 
                icon={<Fingerprint size={16}/>} 
              />
            </div>

            <div>
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 block ml-1">Evaluator Bio / Research Focus</label>
              <textarea 
                placeholder="Briefly describe your expertise..."
                className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-5 text-xs font-bold outline-none focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500 focus:bg-white transition-all h-36 resize-none"
                value={profile.bio}
                onChange={(e) => setProfile({...profile, bio: e.target.value})}
              />
            </div>

            <div className="pt-8 border-t border-slate-50 flex flex-col md:flex-row gap-6 justify-between items-center">
              <div className="flex items-center gap-2 text-indigo-600 font-black text-[10px] uppercase tracking-widest cursor-pointer hover:underline">
                <Key size={14} /> Manage Encryption Keys
              </div>
              
              <button 
                type="submit" 
                disabled={updating}
                className="w-full md:w-auto bg-slate-900 text-white px-10 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-3 hover:bg-indigo-600 active:scale-95 transition-all shadow-xl shadow-slate-200 disabled:opacity-50"
              >
                {updating ? <Loader2 className="animate-spin" size={16}/> : <Save size={16}/>}
                Commit Changes to Cluster
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};


const InputGroup = ({ label, value, onChange, icon, disabled = false, placeholder }) => (
  <div className="space-y-2">
    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block ml-1">{label}</label>
    <div className="relative">
      <div className={`absolute left-4 top-1/2 -translate-y-1/2 ${disabled ? 'text-slate-300' : 'text-indigo-400'}`}>
        {icon}
      </div>
      <input 
        type="text"
        placeholder={placeholder}
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className={`w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 pl-12 pr-4 text-xs font-bold outline-none transition-all ${
          disabled 
          ? 'opacity-60 cursor-not-allowed italic font-medium' 
          : 'focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500 focus:bg-white'
        }`}
      />
    </div>
  </div>
);

export default EvaluatorProfile;