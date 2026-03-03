


import React, { useState, useRef } from 'react';
import { 
  FilePlus, Camera, RefreshCcw, X, ShieldCheck, 
  Sparkles, FileCode, UploadCloud, Terminal, 
  Activity, Fingerprint, ChevronRight, Binary, FileType
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import apiClient from '../../api/client';

const SubmitWork = () => {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  
  const fileInputRef = useRef(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const getFileIcon = () => {
    if (!file) return <UploadCloud size={40} className="text-slate-300" />;
    const ext = file.name.split('.').pop().toLowerCase();
    if (['jpg', 'jpeg', 'png'].includes(ext)) return <Camera size={32} className="text-indigo-500" />;
    if (ext === 'pdf') return <FileType size={32} className="text-rose-500" />;
    return <FileCode size={32} className="text-indigo-500" />;
  };

  const startCamera = async () => {
    setShowCamera(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment', width: { ideal: 1920 } } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => videoRef.current.play();
      }
    } catch (err) {
      toast.error("HARDWARE_ACCESS_DENIED");
      setShowCamera(false);
    }
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob((blob) => {
      const capturedFile = new File([blob], `logic_node_${Date.now()}.jpg`, { type: "image/jpeg" });
      setFile(capturedFile);
      stopCamera();
    }, 'image/jpeg', 0.98);
  };

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      videoRef.current.srcObject.getTracks().forEach(track => track.stop());
    }
    setShowCamera(false);
  };

  const handleSubmit = async () => {
    if (!file) return;
    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    try {
      const response = await apiClient.post('/upload/upload', formData);
      sessionStorage.setItem('latest_evaluation', JSON.stringify(response.data.data));
      toast.success("TELEMETRY_SYNC_COMPLETE");
      navigate('/evaluations');
    } catch (error) {
      toast.error("UPLINK_ERROR");
    } finally { setIsUploading(false); }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 p-4 md:p-0 animate-in fade-in duration-700">
   
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 px-6">
        <div className="flex items-center gap-3">
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">Node: Production_V3</span>
        </div>
        <div className="flex items-center gap-6 font-mono text-[9px] text-slate-400 font-bold uppercase tracking-widest">
            <span className="flex items-center gap-2"><Fingerprint size={12}/> Auth: Verified</span>
            <span className="flex items-center gap-2 text-indigo-500"><Activity size={12}/> Latency: 14ms</span>
        </div>
      </div>

   
      <div className="bg-white border border-slate-100 rounded-[3rem] shadow-2xl shadow-indigo-100/50 overflow-hidden">
        
      
        <div 
          onClick={() => !file && fileInputRef.current.click()}
          className={`relative h-[450px] transition-all duration-700 flex flex-col items-center justify-center p-12
          ${file ? 'bg-white' : 'bg-slate-50/50 hover:bg-white cursor-pointer group'}`}
        >
      
          <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#4f46e5 1px, transparent 0)', backgroundSize: '24px 24px' }} />
          
          <div className="relative z-10 flex flex-col items-center">
             <div className={`mb-8 w-24 h-24 rounded-[2rem] flex items-center justify-center transition-all duration-700 
                ${file ? 'bg-indigo-600 text-white scale-110 shadow-2xl shadow-indigo-200' : 'bg-white text-slate-300 shadow-sm border border-slate-100 group-hover:scale-105'}`}>
                {getFileIcon()}
             </div>

             {file ? (
                <div className="text-center animate-in slide-in-from-bottom-4">
                    <h3 className="text-2xl font-black text-slate-900 uppercase italic tracking-tighter">{file.name}</h3>
                    <div className="mt-4 flex flex-wrap justify-center gap-2">
                        <span className="bg-slate-100 text-[8px] font-black text-slate-500 px-3 py-1 rounded-full uppercase">Size: {(file.size / 1024).toFixed(1)} KB</span>
                        <span className="bg-indigo-50 text-[8px] font-black text-indigo-600 px-3 py-1 rounded-full uppercase">Type: {file.type || 'Binary'}</span>
                    </div>
                </div>
             ) : (
                <div className="text-center space-y-3">
                    <p className="text-sm font-black text-slate-800 uppercase tracking-[0.3em]">Initialize Upload</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest max-w-[200px] leading-relaxed mx-auto">Click or drag your logic script into the processing buffer</p>
                </div>
             )}
          </div>

          {file && (
             <div className="absolute bottom-10 w-full max-w-[400px] px-8">
                <div className="bg-slate-900 rounded-2xl p-4 font-mono text-[9px] space-y-1 shadow-xl">
                    <p className="text-emerald-500 italic uppercase font-bold tracking-widest border-b border-slate-800 pb-2 mb-2 flex items-center gap-2">
                        <Terminal size={10} /> Status: Ready_to_Sync
                    </p>
                    <p className="text-slate-400 tracking-tighter">{`> Logic detected in ${file.name}`}</p>
                    <p className="text-slate-500">{`> Encryption Layer: AES-GCM`}</p>
                </div>
             </div>
          )}
        </div>

    
        <div className="bg-slate-50 p-8 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-4">
           <div className="flex gap-4">
              <button onClick={() => fileInputRef.current.click()} className="flex-1 h-14 bg-white border border-slate-200 rounded-2xl flex items-center justify-center gap-3 hover:border-indigo-400 hover:text-indigo-600 transition-all font-black text-[10px] uppercase tracking-widest text-slate-600 active:scale-95">
                 <FilePlus size={16} /> Files
              </button>
              <button onClick={startCamera} className="flex-1 h-14 bg-white border border-slate-200 rounded-2xl flex items-center justify-center gap-3 hover:border-indigo-400 hover:text-indigo-600 transition-all font-black text-[10px] uppercase tracking-widest text-slate-600 active:scale-95">
                 <Camera size={16} /> Scan
              </button>
           </div>

           <button 
              disabled={!file || isUploading}
              onClick={handleSubmit}
              className={`h-14 rounded-2xl flex items-center justify-center gap-4 transition-all duration-500 relative overflow-hidden group/btn
              ${!file || isUploading 
                 ? 'bg-slate-200 text-slate-400 cursor-not-allowed' 
                 : 'bg-slate-900 text-white shadow-xl hover:bg-indigo-600'}`}
           >
              <div className="relative z-10 flex items-center gap-3">
                 {isUploading ? <RefreshCcw className="animate-spin" size={16} /> : <Sparkles size={16} className="text-indigo-400" />}
                 <span className="text-[11px] font-black uppercase tracking-[0.4em]">{isUploading ? 'Syncing...' : 'Deploy Logic'}</span>
              </div>
              {!isUploading && file && <ChevronRight size={16} className="absolute right-6 group-hover/btn:translate-x-1 transition-transform opacity-50" />}
           </button>
        </div>
      </div>

      <div className="flex items-center justify-center gap-8 py-4 opacity-40">
          <div className="flex items-center gap-2">
            <ShieldCheck size={14} />
            <span className="text-[8px] font-black uppercase tracking-[0.2em]">SSL Secured</span>
          </div>
          <div className="flex items-center gap-2">
            <Binary size={14} />
            <span className="text-[8px] font-black uppercase tracking-[0.2em]">Atlas Encrypted</span>
          </div>
      </div>

      <input type="file" ref={fileInputRef} className="hidden" onChange={(e) => setFile(e.target.files[0])} accept="image/*,.pdf,.json,.py,.txt" />

     
      {showCamera && (
        <div className="fixed inset-0 z-[100] bg-[#0F172A] flex items-center justify-center p-6 backdrop-blur-md">
           <div className="relative w-full max-w-4xl aspect-[16/10] bg-black rounded-[40px] overflow-hidden border-2 border-slate-800 shadow-[0_0_100px_rgba(0,0,0,0.5)]">
              <video ref={videoRef} className="w-full h-full object-cover grayscale opacity-60 hover:grayscale-0 hover:opacity-100 transition-all duration-700" playsInline />
              <canvas ref={canvasRef} className="hidden" />
              
            
              <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-between p-12">
                  <div className="w-full flex justify-between text-white/40 font-mono text-[10px] uppercase">
                    <span>Scan_ID: V3-LOG-772</span>
                    <button onClick={stopCamera} className="pointer-events-auto hover:text-rose-500 transition-colors"><X size={24} /></button>
                  </div>
                  
                  
                  <div className="w-64 h-64 border border-indigo-500/20 rounded-full flex items-center justify-center relative">
                    <div className="w-1 h-full bg-indigo-500/10 absolute rotate-90" />
                    <div className="w-1 h-full bg-indigo-500/10 absolute" />
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-1 bg-indigo-400 shadow-[0_0_15px_rgba(129,140,248,0.8)] animate-scan-line" />
                  </div>

                  <button onClick={capturePhoto} className="pointer-events-auto w-20 h-20 rounded-full border-4 border-white flex items-center justify-center bg-white/10 hover:bg-white hover:scale-110 active:scale-95 transition-all shadow-2xl group">
                    <div className="w-12 h-12 rounded-full border-2 border-white/50 group-hover:bg-slate-900 group-hover:border-slate-900 transition-all" />
                  </button>
              </div>
           </div>
        </div>
      )}

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes scan-line {
          0% { top: 10%; opacity: 0; }
          50% { opacity: 1; }
          100% { top: 90%; opacity: 0; }
        }
        .animate-scan-line {
          animation: scan-line 2.5s ease-in-out infinite;
        }
      `}} />
    </div>
  );
};

export default SubmitWork;