import React, { useState, useEffect } from 'react';
import { 
  Settings, Shield, Server, Zap, Save, 
  RefreshCw, Lock, Activity, Globe, Database 
} from 'lucide-react';
import axios from 'axios';

const AdminSettings = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [lastSync, setLastSync] = useState(null);
  
  
  const [config, setConfig] = useState({
    mfa_enabled: false,
    api_logging: true,
    maintenance_mode: false,
    auto_scale: true,
    db_pool_size: 25,
    system_tier: 'production'
  });

  const fetchConfig = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("fb-token");
      const res = await axios.get('http://localhost:8000/api/v1/admin/settings', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setConfig(res.data);
      setLastSync(new Date().toLocaleTimeString());
    } catch (err) {
      console.error("CRITICAL: Failed to synchronize with mainframe.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchConfig(); }, []);

  
  const toggleSetting = async (key) => {
    const updatedValue = !config[key];
    
 
    setConfig(prev => ({ ...prev, [key]: updatedValue }));
    
    setSaving(true);
    try {
      const token = localStorage.getItem("fb-token");
      await axios.post('http://localhost:8000/api/v1/admin/settings/update', 
        { [key]: updatedValue },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setLastSync(new Date().toLocaleTimeString());
    } catch (err) {
     
      setConfig(prev => ({ ...prev, [key]: !updatedValue }));
      alert("ACTION REJECTED: System synchronization failure.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      
 
      <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-slate-200 pb-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-rose-100 rounded-lg text-rose-600">
              <Settings size={20} className="animate-spin-slow" />
            </div>
            <h1 className="text-3xl font-black text-slate-900 uppercase italic tracking-tighter">
              Root <span className="text-rose-600">Configuration</span>
            </h1>
          </div>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">
            Admin Environment • Last Sync: {lastSync || 'Connecting...'}
          </p>
        </div>

        <div className="flex gap-2">
           <button 
            onClick={fetchConfig}
            className="p-4 bg-white border border-slate-200 rounded-2xl text-slate-600 hover:bg-slate-50 transition-all shadow-sm"
          >
            <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatusNode 
          title="Maintenance Mode" 
          active={config.maintenance_mode} 
          icon={<Lock size={20}/>} 
          color="rose"
          onClick={() => toggleSetting('maintenance_mode')}
          description="Locks all user submissions."
        />
        <StatusNode 
          title="Auto-Scale Logic" 
          active={config.auto_scale} 
          icon={<Zap size={20}/>} 
          color="amber"
          onClick={() => toggleSetting('auto_scale')}
          description="Managing 2,800+ challenge nodes."
        />
        <StatusNode 
          title="Admin Audit" 
          active={config.api_logging} 
          icon={<Activity size={20}/>} 
          color="blue"
          onClick={() => toggleSetting('api_logging')}
          description="Logs all root-level actions."
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      
        <section className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-xl shadow-slate-200/50">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 rounded-2xl bg-slate-900 flex items-center justify-center text-white shadow-lg">
              <Shield size={24} />
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-900 uppercase">System Authority</h3>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Security & MFA Protocols</p>
            </div>
          </div>

          <div className="space-y-4">
            <ToggleItem 
              label="Multi-Factor Authentication" 
              active={config.mfa_enabled} 
              onToggle={() => toggleSetting('mfa_enabled')} 
            />
            <div className="p-6 bg-slate-50 rounded-3xl border border-dashed border-slate-200">
               <p className="text-[10px] font-black text-slate-400 uppercase mb-2">API Cluster Key</p>
               <code className="text-xs font-mono text-slate-600 block bg-white p-3 rounded-xl border border-slate-200">
                 AE_ROOT_REFLECT_0X8273...
               </code>
            </div>
          </div>
        </section>

  
        <section className="bg-slate-900 p-8 rounded-[3rem] shadow-2xl text-white">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center text-rose-500">
              <Database size={24} />
            </div>
            <div>
              <h3 className="text-sm font-black uppercase tracking-widest">Scalability Cluster</h3>
              <p className="text-[10px] text-slate-400 font-bold uppercase">DB Pool & Connection Logic</p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="flex justify-between items-center bg-white/5 p-6 rounded-3xl border border-white/5">
              <div>
                <p className="text-[10px] font-black uppercase text-slate-400 mb-1">Database Pool Size</p>
                <p className="text-2xl font-black text-white">{config.db_pool_size}</p>
              </div>
              <Server className="text-slate-700" size={32} />
            </div>
            
            <button className="w-full py-4 bg-rose-600 hover:bg-rose-500 rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] transition-all">
              Purge All System Cache
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};

const StatusNode = ({ title, active, icon, color, onClick, description }) => (
  <button 
    onClick={onClick}
    className={`flex flex-col items-start p-6 rounded-[2.5rem] border transition-all text-left ${
      active ? 'bg-white border-slate-200 shadow-md ring-2 ring-slate-900/5' : 'bg-slate-50 border-transparent opacity-70 grayscale'
    }`}
  >
    <div className={`mb-4 p-3 rounded-xl ${active ? `bg-${color}-100 text-${color}-600` : 'bg-slate-200 text-slate-400'}`}>
      {icon}
    </div>
    <h4 className="text-xs font-black text-slate-900 uppercase tracking-tight mb-1">{title}</h4>
    <p className="text-[10px] text-slate-400 font-bold uppercase leading-tight">{description}</p>
    <div className={`mt-4 px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-tighter ${
      active ? 'bg-emerald-100 text-emerald-600 animate-pulse' : 'bg-slate-200 text-slate-500'
    }`}>
      {active ? "Operational" : "Standby"}
    </div>
  </button>
);


const ToggleItem = ({ label, active, onToggle }) => (
  <div 
    onClick={onToggle}
    className="flex justify-between items-center p-6 bg-slate-50 rounded-3xl group cursor-pointer hover:bg-slate-100 transition-all"
  >
    <span className="text-[10px] font-black text-slate-600 uppercase tracking-[0.1em]">{label}</span>
    <div className={`w-12 h-6 rounded-full relative transition-all duration-300 ${active ? 'bg-rose-600 shadow-lg shadow-rose-200' : 'bg-slate-300'}`}>
      <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all duration-300 ${active ? 'left-7' : 'left-1'}`} />
    </div>
  </div>
);

export default AdminSettings;