import React, { useState, useEffect } from 'react';
import { User, Building, Shield, Save, Bell } from 'lucide-react';

const EvaluatorSettings = () => {
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    institution: '',
    role: '',
    bio: '',
    notifications: true
  });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await fetch('/api/v1/users/me');
        if (response.ok) {
          const data = await response.json();
          setProfile(prev => ({ ...prev, ...data }));
        }
      } catch (err) {
        console.error("Failed to fetch faculty profile", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setMessage('Saving changes...');
    
    try {
      const response = await fetch('/api/v1/auth/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...profile,
          intent: 'update'
        }),
      });
      
      if (response.ok) {
        setMessage('Settings updated successfully!');
        setTimeout(() => setMessage(''), 3000);
      }
    } catch (err) {
      setMessage('Error saving settings.');
    }
  };

  if (loading) return <div className="p-8 text-white">Loading Terminal Profile...</div>;

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8 flex items-center gap-3">
          <Shield className="text-blue-400" /> Faculty Command Center
        </h1>

        <form onSubmit={handleSave} className="space-y-6">
       
          <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <User size={20} className="text-blue-400" /> Personal Identity
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Full Name</label>
                <input 
                  type="text" 
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 outline-none"
                  value={profile.name}
                  onChange={(e) => setProfile({...profile, name: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Email Address</label>
                <input 
                  type="email" 
                  disabled
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-slate-500 cursor-not-allowed"
                  value={profile.email}
                />
              </div>
            </div>
          </div>

   
          <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Building size={20} className="text-blue-400" /> Institution Details
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">University / Organization</label>
                <input 
                  type="text" 
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 outline-none"
                  value={profile.institution}
                  onChange={(e) => setProfile({...profile, institution: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">Faculty Bio / Specialization</label>
                <textarea 
                  rows="3"
                  className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2.5 focus:ring-2 focus:ring-blue-500 outline-none"
                  value={profile.bio}
                  onChange={(e) => setProfile({...profile, bio: e.target.value})}
                ></textarea>
              </div>
            </div>
          </div>

        
          <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Bell size={20} className="text-blue-400" /> Preferences
            </h2>
            <div className="flex items-center justify-between">
              <span>Enable grading notifications</span>
              <button 
                type="button"
                onClick={() => setProfile({...profile, notifications: !profile.notifications})}
                className={`w-12 h-6 rounded-full transition-colors ${profile.notifications ? 'bg-blue-600' : 'bg-slate-600'}`}
              >
                <div className={`w-4 h-4 bg-white rounded-full transition-transform transform ${profile.notifications ? 'translate-x-7' : 'translate-x-1'}`} />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between pt-4">
            <p className="text-blue-400 text-sm italic">{message}</p>
            <button 
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg font-bold flex items-center gap-2 transition-all shadow-lg active:scale-95"
            >
              <Save size={18} /> Save Settings
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EvaluatorSettings;