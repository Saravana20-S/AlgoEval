


import React, { useState, useEffect, useMemo } from 'react';
import { 
  Users, Shield, Trash2, Edit3, Check, X, 
  Search, ShieldCheck, UserCircle, Loader2, AlertCircle
} from 'lucide-react';
import axios from 'axios';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [actionLoading, setActionLoading] = useState(false);


  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("fb-token");
      const res = await axios.get('http://localhost:8000/api/v1/admin/users', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsers(res.data);
    } catch (err) {
      console.error("Critical: User synchronization failed", err);
    } finally {
      setLoading(false);
    }
  };

 
  const filteredUsers = useMemo(() => {
    return users.filter(u => 
      u.email?.toLowerCase().includes(searchTerm.toLowerCase()) || 
      u.uid?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [users, searchTerm]);


  const handleUpdate = async (uid) => {
    try {
      setActionLoading(true);
      const token = localStorage.getItem("fb-token");
      await axios.patch(`http://localhost:8000/api/v1/admin/users/${uid}`, editForm, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setEditingId(null);
      await fetchUsers(); 
    } catch (err) {
      alert("Database error: Could not commit changes.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (uid) => {
    if (!window.confirm("CRITICAL: Permanent deletion of operator records. Proceed?")) return;
    try {
      const token = localStorage.getItem("fb-token");
      await axios.delete(`http://localhost:8000/api/v1/admin/users/${uid}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchUsers();
    } catch (err) {
      alert("Database error: Could not purge record.");
    }
  };

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-96 space-y-4">
      <Loader2 className="animate-spin text-rose-600" size={40} />
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Accessing Operator Database...</p>
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
      
 
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-2xl font-black text-slate-900 uppercase italic flex items-center gap-2">
            Operator <span className="text-rose-600">Archive</span>
          </h1>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mt-1">
            Total Authorized Nodes: {users.length}
          </p>
        </div>

        <div className="relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-rose-500 transition-colors" size={16} />
          <input 
            type="text" 
            placeholder="FILTER BY EMAIL OR UID..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-12 pr-6 py-3 bg-white border border-slate-200 rounded-2xl text-[11px] font-black focus:ring-4 focus:ring-rose-500/10 focus:border-rose-500 outline-none w-full md:w-80 transition-all shadow-sm" 
          />
        </div>
      </div>

      <div className="bg-white rounded-[2rem] border border-slate-200 shadow-xl shadow-slate-200/40 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-900 text-white">
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest opacity-60">Identity</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest opacity-60">Clearance Level</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest opacity-60 text-right">System Protocol</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredUsers.map((u) => (
                <tr key={u.uid} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      <div className="relative">
                        <div className="w-10 h-10 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-rose-100 group-hover:text-rose-600 transition-colors">
                          <UserCircle size={24} />
                        </div>
                        {u.role === 'admin' && (
                          <div className="absolute -top-1 -right-1 bg-rose-600 rounded-full p-0.5 border-2 border-white shadow-sm">
                            <ShieldCheck size={10} className="text-white" />
                          </div>
                        )}
                      </div>
                      <div>
                        <p className="text-xs font-black text-slate-800 tracking-tight">{u.email}</p>
                        <p className="text-[9px] font-bold text-slate-400 uppercase font-mono tracking-tighter">UID: {u.uid}</p>
                      </div>
                    </div>
                  </td>

                  <td className="px-8 py-6">
                    {editingId === u.uid ? (
                      <select 
                        value={editForm.role} 
                        onChange={(e) => setEditForm({...editForm, role: e.target.value})}
                        disabled={actionLoading}
                        className="text-[10px] font-black bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 outline-none focus:ring-2 ring-rose-500/20 disabled:opacity-50"
                      >
                        <option value="student">STUDENT</option>
                        <option value="faculty">FACULTY</option>
                        <option value="admin">ADMIN</option>
                      </select>
                    ) : (
                      <span className={`text-[9px] font-black px-3 py-1.5 rounded-full uppercase tracking-widest border shadow-sm ${
                        u.role === 'admin' 
                          ? 'bg-rose-50 text-rose-600 border-rose-100' 
                          : u.role === 'faculty' 
                            ? 'bg-blue-50 text-blue-600 border-blue-100'
                            : 'bg-slate-50 text-slate-500 border-slate-100'
                      }`}>
                        {u.role}
                      </span>
                    )}
                  </td>

                  <td className="px-8 py-6 text-right">
                    <div className="flex justify-end gap-3">
                      {editingId === u.uid ? (
                        <>
                          <button 
                            onClick={() => handleUpdate(u.uid)} 
                            disabled={actionLoading}
                            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white text-[10px] font-black rounded-xl hover:bg-emerald-700 shadow-lg shadow-emerald-200/50 transition-all"
                          >
                            {actionLoading ? <Loader2 size={12} className="animate-spin" /> : <Check size={14} />} 
                            COMMIT
                          </button>
                          <button 
                            onClick={() => setEditingId(null)} 
                            className="p-2 text-slate-400 hover:bg-slate-100 rounded-xl"
                          >
                            <X size={18} />
                          </button>
                        </>
                      ) : (
                        <>
                          <button 
                            onClick={() => {setEditingId(u.uid); setEditForm(u);}} 
                            className="flex items-center gap-2 px-4 py-2 text-blue-600 bg-blue-50 text-[10px] font-black rounded-xl hover:bg-blue-600 hover:text-white transition-all border border-blue-100"
                          >
                            <Edit3 size={14} /> MODIFY
                          </button>
                          <button 
                            onClick={() => handleDelete(u.uid)} 
                            className="p-2 text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
                          >
                            <Trash2 size={18} />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredUsers.length === 0 && (
          <div className="p-20 text-center">
            <AlertCircle className="mx-auto text-slate-200 mb-4" size={48} />
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">No matching records found</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserManagement;