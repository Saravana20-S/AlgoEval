import React, { useState, useEffect } from 'react';
import { auth } from '../api/firebase';
import { signInWithEmailAndPassword, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { 
  ArrowRight, Mail, Lock, BrainCircuit, Eye, EyeOff, UserPlus, Loader2
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState(''); 
  const [loading, setLoading] = useState(false);
  const [greeting, setGreeting] = useState('Welcome Back');
  const navigate = useNavigate();

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good Morning');
    else if (hour < 18) setGreeting('Good Afternoon');
    else setGreeting('Good Evening');
  }, []);

 
const syncAndRedirect = async (user, selectedRole, inputEmail) => {
    try {
      const token = await user.getIdToken();
      
      const response = await axios.post('http://localhost:8000/api/v1/auth/sync/', 
        { 
          role: selectedRole,
          intent: 'login' 
        }, 
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const dbRole = response.data.role;
      const dbEmail = response.data.email; 

      if (dbRole !== selectedRole || dbEmail.toLowerCase() !== inputEmail.toLowerCase()) {
        toast.error(`Clearance Denied: This account is registered as ${dbRole.toUpperCase()}.`);
        await auth.signOut();
        return;
      }

      toast.success(`${dbRole.toUpperCase()} Verified`);

    
      if (dbRole === 'admin') {
        navigate('/admin/dashboard', { replace: true });
      } else if (dbRole === 'faculty') {
        navigate('/faculty/dashboard', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }

    } catch (error) {
      toast.error("Account not found in system database.");
      await auth.signOut();
    }
  };



  const handleLogin = async (e) => {
    e.preventDefault();

    if (!role) {
      toast.error("Please select a Clearance Level first.");
      return;
    }

    setLoading(true);
    const loadingToast = toast.loading("Verifying Identity...");
    
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      
      await syncAndRedirect(result.user, role, email);
      toast.dismiss(loadingToast);
    } catch (error) {
      toast.error("Authentication failed. Check credentials.", { id: loadingToast });
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    if (!role) {
      toast.error("Please select a Clearance Level first.");
      return;
    }
    
    setLoading(true);
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      // For Google, the email is result.user.email
      await syncAndRedirect(result.user, role, result.user.email);
    } catch (error) {
      toast.error("Google Login Failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#F8FAFC] flex flex-col items-center justify-center p-6 font-sans relative">
      
      <div className="mb-10 text-center">
        <div className="w-16 h-16 bg-slate-900 rounded-3xl flex items-center justify-center text-white shadow-2xl mx-auto mb-6">
          <BrainCircuit size={32} />
        </div>
        <h1 className="text-4xl font-black text-slate-900 uppercase tracking-tighter italic">
          {greeting} <span className="text-indigo-600">Operator</span>
        </h1>
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] mt-2">V3 System Authorization</p>
      </div>

      <div className="w-full max-w-md bg-white rounded-[3rem] shadow-2xl shadow-indigo-100/50 p-10 border border-white">
        
        <form onSubmit={handleLogin} className="space-y-5">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Select Clearance Level</label>
            <div className="flex bg-slate-50 p-1.5 rounded-2xl border border-slate-100">
              {['student', 'faculty', 'admin'].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-tighter transition-all ${
                    role === r 
                    ? 'bg-slate-900 text-white shadow-lg' 
                    : 'text-slate-400 hover:text-slate-600'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Work Email</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
              <input 
                type="email" 
                required 
                placeholder="name@company.com" 
                className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 pl-12 pr-4 text-sm font-bold text-slate-800 focus:border-indigo-500 outline-none transition-all" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)} 
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Security Key</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
              <input 
                type={showPassword ? "text" : "password"} 
                required 
                placeholder="••••••••" 
                className="w-full bg-slate-50 border border-slate-100 rounded-2xl py-4 pl-12 pr-12 text-sm font-bold text-slate-800 focus:border-indigo-500 outline-none transition-all" 
                value={password} 
                onChange={(e) => setPassword(e.target.value)} 
              />
              <button 
                type="button" 
                onClick={() => setShowPassword(!showPassword)} 
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 hover:text-indigo-600 transition-colors"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button 
            disabled={loading} 
            type="submit" 
            className="w-full bg-indigo-600 text-white py-5 rounded-2xl font-black text-xs tracking-[0.2em] uppercase flex items-center justify-center gap-3 shadow-lg active:scale-95 disabled:opacity-50 transition-all hover:bg-indigo-700"
          >
            {loading ? <Loader2 className="animate-spin" size={18} /> : <>Initialize Access <ArrowRight size={18} /></>}
          </button>
        </form>

        <div className="mt-6">
          <button 
            onClick={handleGoogleLogin} 
            disabled={loading} 
            className="w-full bg-white border-2 border-slate-50 text-slate-600 py-4 rounded-2xl font-bold text-[10px] uppercase flex items-center justify-center gap-3 hover:bg-slate-50 transition-all active:scale-95"
          >
            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="G" className="w-4 h-4" />
            Sign in with Google
          </button>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-50 text-center">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">New Operator?</p>
          <Link to="/signup" className="mt-2 inline-flex items-center gap-2 text-indigo-600 font-black text-[10px] uppercase tracking-widest hover:underline">
            Request V3 Access <UserPlus size={14} />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;


