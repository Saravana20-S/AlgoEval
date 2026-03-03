import React, { useState, useEffect } from 'react';
import { User, Mail, Shield, Key, Clock, Save, Camera, LogOut } from 'lucide-react';
import axios from 'axios';

const AdminProfile = () => {
  const [profile, setProfile] = useState({
    username: '',
    email: '',
    role: 'ADMIN',
    joined: '',
    avatar: ''
  });
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("fb-token");
       
        const res = await axios.get('http://localhost:8000/api/v1/auth/me', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setProfile({
          username: res.data.username || res.data.email.split('@')[0],
          email: res.data.email,
          role: res.data.role.toUpperCase(),
          joined: new Date(res.data.created_at).toLocaleDateString(),
          avatar: `https://api.dicebear.com/7.x/identicon/svg?seed=${res.data.email}`
        });
      } catch (err) {
        console.error("Profile sync failed.");
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleUpdate = async (e) => {
    e.preventDefault();
   
    setIsEditing(false);
  };

  if (loading) return <div className="p-20 text-center font-black animate-pulse">DECRYPTING IDENTITY...</div>;

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500">
      
      <div className="relative bg-slate-900 rounded-[3rem] p-10 overflow-hidden text-white shadow-2xl">
        <div className="absolute top-0 right-0 p-12 opacity-10">
          <Shield size={200} />
        </div>
        
        <div className="relative flex flex-col md:flex-row items-center gap-8">
          <div className="relative group">
            <div className="w-32 h-32 rounded-[2.5rem] bg-gradient-to-tr from-rose-500 to-amber-500 p-1">
              <img 
                src={profile.avatar} 
                alt="Admin Avatar" 
                className="w-full h-full rounded-[2.3rem] bg-slate-800 object-cover"
              />
            </div>
            <button className="absolute bottom-0 right-0 p-2 bg-white text-slate-900 rounded-xl shadow-lg hover:scale-110 transition-transform">
              <Camera size={16} />
            </button>
          </div>

          <div className="text-center md:text-left space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-rose-500/20 text-rose-400 rounded-full text-[10px] font-black uppercase tracking-widest">
              <Shield size={12} /> Root Operator
            </div>
            <h1 className="text-4xl font-black italic tracking-tighter uppercase">
              {profile.username}
            </h1>
            <p className="text-slate-400 font-medium">{profile.email}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
       
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
            <h3 className="text-sm font-black uppercase tracking-widest text-slate-900 mb-6 flex items-center gap-2">
              <User size={18} className="text-rose-500" /> Identity Protocols
            </h3>
            
            <form onSubmit={handleUpdate} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Username</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                  <input 
                    type="text" 
                    value={profile.username}
                    readOnly={!isEditing}
                    className="w-full pl-12 pr-4 py-4 bg-slate-50 border-none rounded-2xl text-sm font-bold focus:ring-2 ring-rose-500 transition-all"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase ml-2">Email Address</label>
                <div className="relative opacity-60">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                  <input 
                    type="email" 
                    value={profile.email}
                    disabled
                    className="w-full pl-12 pr-4 py-4 bg-slate-100 border-none rounded-2xl text-sm font-bold"
                  />
                </div>
              </div>

              <div className="md:col-span-2 flex justify-end gap-4 mt-4">
                {isEditing ? (
                  <button type="submit" className="flex items-center gap-2 px-6 py-3 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-rose-600 transition-all">
                    <Save size={14} /> Commit Changes
                  </button>
                ) : (
                  <button type="button" onClick={() => setIsEditing(true)} className="px-6 py-3 bg-slate-100 text-slate-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-200 transition-all">
                    Modify Identity
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>

    
        <div className="space-y-6">
          <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
            <h3 className="text-sm font-black uppercase tracking-widest text-slate-900 mb-6">Security Context</h3>
            <div className="space-y-4">
              <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl">
                <Key className="text-amber-500" size={20} />
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase">Access Level</p>
                  <p className="text-xs font-black text-slate-900 uppercase">{profile.role}</p>
                </div>
              </div>
              <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl">
                <Clock className="text-blue-500" size={20} />
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase">Node Activated</p>
                  <p className="text-xs font-black text-slate-900 uppercase">{profile.joined}</p>
                </div>
              </div>
            </div>
            
            <button className="w-full mt-8 flex items-center justify-center gap-2 py-4 border-2 border-slate-100 rounded-2xl text-[10px] font-black text-rose-500 uppercase hover:bg-rose-50 hover:border-rose-100 transition-all">
              <LogOut size={14} /> Terminate Session
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminProfile;