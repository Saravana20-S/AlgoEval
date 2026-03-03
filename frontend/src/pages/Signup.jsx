import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  BrainCircuit, Mail, Lock, ArrowRight, Loader2, 
  AlertCircle, Eye, EyeOff 
} from 'lucide-react';
import { auth } from '../api/firebase';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { useAuth } from '../contexts/AuthContext';
import toast from 'react-hot-toast';
import axios from 'axios';

const Signup = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [role, setRole] = useState('student');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(''); 
  
  const { signup, logout } = useAuth();
  const navigate = useNavigate();

  const registerWithBackend = async (user, selectedRole) => {
    const token = await user.getIdToken();
    return await axios.post('http://localhost:8000/api/v1/auth/sync', 
      { 
        role: selectedRole,
        intent: 'signup' 
      }, 
      { headers: { Authorization: `Bearer ${token}` } }
    );
  };

  const handleEmailSignup = async (e) => {
    e.preventDefault();
    setError("");
    
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    const loadingToast = toast.loading("Creating secure identity...");

    try {
      // 1. Firebase Auth Creation
      const result = await signup(email, password);
      
      if (result.success) {
        // 2. MongoDB Registration with intent validation
        await registerWithBackend(result.user, role);
        
        // 3. Cleanup: Log out and force them to login once verified
        await logout(); 
        toast.success(`Identity Created as ${role.toUpperCase()}. Please sign in.`, { id: loadingToast });
        navigate("/login"); 
      } else {
        throw new Error(result.error);
      }
    } catch (err) {
   
      const errMsg = err.response?.data?.detail || err.message || "Registration denied.";
      setError(errMsg);
      toast.error("Signup Failed", { id: loadingToast });
      
      if (auth.currentUser) await auth.currentUser.delete();
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    setLoading(true);
    const provider = new GoogleAuthProvider();
    const loadingToast = toast.loading("Syncing Google Identity...");

    try {
      const result = await signInWithPopup(auth, provider);
      await registerWithBackend(result.user, role);
      
      toast.success(`Registered as ${role.toUpperCase()}`, { id: loadingToast });
      
     
      if (role === 'faculty') navigate('/faculty/dashboard');
      else navigate('/dashboard');
      
    } catch (err) {
      const errMsg = err.response?.data?.detail || "Google Registration failed.";
      setError(errMsg);
      toast.error("Auth Failed", { id: loadingToast });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-center items-center p-6 font-sans">
      
  
      <div className="flex flex-col items-center mb-8">
        <div className="w-14 h-14 bg-slate-900 rounded-2xl flex items-center justify-center text-white shadow-xl mb-4">
          <BrainCircuit size={32} />
        </div>
        <h1 className="text-2xl font-black text-slate-900 uppercase italic leading-none">
          AlgoEval <span className="text-indigo-600">V3</span>
        </h1>
      </div>

      <div className="w-full max-w-md bg-white rounded-[2.5rem] shadow-xl shadow-slate-200/60 p-10 border border-slate-100">
        <div className="mb-8 text-center">
          <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight">Create Identity</h2>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Assign clearance level to start</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-center gap-3 text-rose-600 text-[10px] font-black uppercase">
            <AlertCircle size={16} /> {error}
          </div>
        )}

        <div className="space-y-6">
      
          <div className="space-y-2">
            <div className="flex bg-slate-100 p-1.5 rounded-2xl gap-1">
              {['student', 'faculty'].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                    role === r ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <button 
            onClick={handleGoogleSignup} 
            disabled={loading} 
            className="w-full bg-white border border-slate-200 text-slate-600 py-4 rounded-2xl font-bold text-[11px] uppercase flex items-center justify-center gap-3 hover:bg-slate-50 transition-all active:scale-[0.98]"
          >
            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="G" className="w-4 h-4" />
            Sign up with Google
          </button>

          <div className="relative py-2 text-center">
            <span className="text-[9px] uppercase font-black text-slate-300 tracking-[0.3em]">Manual Enrollment</span>
          </div>

          <form onSubmit={handleEmailSignup} className="space-y-4">
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="email" required placeholder="Email Address" 
                className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 pl-12 pr-4 text-sm font-bold text-slate-800 outline-none focus:border-indigo-500" 
                value={email} onChange={(e) => setEmail(e.target.value)} 
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type={showPass ? "text" : "password"} required placeholder="Password" 
                className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 pl-12 pr-12 text-sm font-bold text-slate-800 outline-none focus:border-indigo-500" 
                value={password} onChange={(e) => setPassword(e.target.value)} 
              />
              <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400">
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>

            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
              <input 
                type="password" required placeholder="Confirm Password" 
                className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 pl-12 pr-4 text-sm font-bold text-slate-800 outline-none focus:border-indigo-500" 
                value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} 
              />
            </div>

            <button 
              disabled={loading} type="submit" 
              className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black text-xs tracking-[0.2em] uppercase hover:bg-indigo-600 transition-all flex items-center justify-center gap-3 shadow-lg disabled:opacity-50"
            >
              {loading ? <Loader2 className="animate-spin" size={18} /> : <>Create Account <ArrowRight size={18} /></>}
            </button>
          </form>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-50 text-center">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
            Identity already exists? 
            <Link to="/login" className="text-indigo-600 ml-2 hover:underline font-black">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Signup;





