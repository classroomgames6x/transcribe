
import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { gemini } from '../services/gemini';
import { TranscriptionRecord } from '../types';

export const Upload: React.FC = () => {
  const [files, setFiles] = useState<{ file: File; progress: number; status: 'Ready' | 'Processing' | 'Completed'; id: string; duration?: string }[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files).map(f => ({ 
        file: f, 
        progress: 0, 
        status: 'Ready' as const,
        id: Math.random().toString(36).substr(2, 9),
        duration: "00:00"
      }));
      setFiles([...files, ...newFiles]);
    }
  };

  const startProcessing = async () => {
    if (files.length === 0) return;
    setIsProcessing(true);

    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      if (f.status === 'Completed') continue;

      setFiles(prev => prev.map((item) => item.id === f.id ? { ...item, status: 'Processing' as const } : item));

      try {
        const transcript = await gemini.transcribeAudio(f.file, (p) => {
          setFiles(prev => prev.map((item) => item.id === f.id ? { ...item, progress: p } : item));
        });

        const record: TranscriptionRecord = {
          id: f.id,
          fileName: f.file.name,
          fileSize: `${(f.file.size / (1024 * 1024)).toFixed(1)} MB`,
          duration: f.duration || "N/A",
          dateAdded: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: '2-digit' }),
          status: 'Completed',
          language: 'English (US)',
          transcript
        };

        const existing: TranscriptionRecord[] = JSON.parse(localStorage.getItem('transcriptions') || '[]');
        existing.push(record);
        localStorage.setItem('transcriptions', JSON.stringify(existing));

        setFiles(prev => prev.map((item) => item.id === f.id ? { ...item, status: 'Completed' as const, progress: 100 } : item));
      } catch (error) {
        console.error("Error processing file:", f.file.name, error);
        setFiles(prev => prev.map((item) => item.id === f.id ? { ...item, status: 'Ready' as const } : item));
      }
    }

    setIsProcessing(false);
    navigate('/projects');
  };

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-12 flex flex-col gap-12">
      <div className="flex flex-col gap-3">
        <h1 className="text-[40px] font-bold text-white tracking-tight">Upload Audio Source</h1>
        <p className="text-slate-400 max-w-2xl leading-relaxed text-sm">
          Import your recordings to generate transcripts and AI summaries. Supports MP3, WAV, M4A, and FLAC formats up to 500MB per file.
        </p>
      </div>

      <div 
        onClick={() => fileInputRef.current?.click()}
        className="relative h-[320px] rounded-[32px] border-2 border-dashed border-[#1E293B] bg-[#0D121F]/30 hover:bg-[#0D121F]/50 transition-all cursor-pointer flex flex-col items-center justify-center gap-6 group"
      >
        <input type="file" ref={fileInputRef} onChange={handleFileSelect} className="hidden" multiple accept="audio/*" />
        <div className="size-16 rounded-full bg-[#1D4ED8]/20 flex items-center justify-center text-[#3B82F6]">
          <span className="material-symbols-outlined text-3xl font-bold">cloud_upload</span>
        </div>
        <div className="text-center space-y-1">
          <p className="text-2xl font-bold text-white">Drag & drop files here</p>
          <p className="text-slate-500 text-sm">or click to browse from your computer</p>
        </div>
        <button className="bg-[#3B82F6] text-white px-8 py-3.5 rounded-xl font-bold flex items-center gap-2 hover:bg-[#2563EB] transition-all shadow-lg shadow-blue-500/10">
          <span className="material-symbols-outlined text-[20px]">folder</span>
          Select Files
        </button>
      </div>

      <div className="grid grid-cols-12 gap-10 items-start">
        <div className="col-span-4 flex flex-col gap-6">
          <div className="bg-[#0D121F] border border-[#1E293B] rounded-[24px] p-8 space-y-8 shadow-sm">
            <div className="flex items-center gap-3">
              <span className="material-symbols-outlined text-[#3B82F6] font-bold">tune</span>
              <h3 className="font-bold text-lg text-white">Config</h3>
            </div>

            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Source Language</label>
                <div className="relative">
                  <select className="w-full bg-[#0B0F1A] border border-[#1E293B] rounded-xl px-4 py-3.5 text-sm font-bold text-white outline-none appearance-none focus:border-[#3B82F6]/50 transition-colors">
                    <option>English (US)</option>
                    <option>Spanish (ES)</option>
                    <option>Urdu (PK)</option>
                  </select>
                  <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none">expand_more</span>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Speaker Identification</label>
                <div className="relative">
                  <select className="w-full bg-[#0B0F1A] border border-[#1E293B] rounded-xl px-4 py-3.5 text-sm font-bold text-white outline-none appearance-none focus:border-[#3B82F6]/50 transition-colors">
                    <option>Disabled</option>
                    <option>Enabled (Auto)</option>
                    <option>Enabled (2 Speakers)</option>
                  </select>
                  <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none">expand_more</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-sm font-bold text-slate-300">High Accuracy Mode</span>
                <button className="relative w-11 h-6 bg-[#3B82F6] rounded-full transition-colors flex items-center justify-end px-1 shadow-sm">
                  <div className="size-4 bg-white rounded-full"></div>
                </button>
              </div>
            </div>
          </div>

          <div className="bg-[#0D121F] border border-[#1E293B] rounded-[24px] p-8 space-y-6">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Available Credits</p>
              <span className="bg-[#3B82F6]/10 text-[#3B82F6] text-[9px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest">Pro Plan</span>
            </div>
            <div className="space-y-4">
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-bold text-white">240</span>
                <span className="text-sm font-bold text-slate-500">mins</span>
              </div>
              <div className="h-1.5 w-full bg-[#1E293B] rounded-full overflow-hidden">
                <div className="h-full bg-[#3B82F6] w-[70%] rounded-full shadow-[0_0_8px_rgba(59,130,246,0.3)]"></div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-span-8 flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-lg text-white tracking-tight">Files Queue ({files.length})</h3>
            <button onClick={() => setFiles([])} className="text-[11px] font-black text-[#EF4444] hover:text-red-400 transition-colors uppercase tracking-widest">Clear All</button>
          </div>

          <div className="space-y-4">
            {files.length === 0 ? (
              <div className="bg-[#0D121F]/30 border border-[#1E293B] rounded-3xl p-12 text-center">
                <p className="text-slate-500 font-medium italic">No files in queue. Upload above to begin.</p>
              </div>
            ) : (
              files.map((f) => (
                <div key={f.id} className="bg-[#0D121F] border border-[#1E293B] rounded-[24px] p-5 flex items-center gap-5 relative overflow-hidden group min-h-[90px]">
                  <div className={`size-14 rounded-2xl flex items-center justify-center shrink-0 ${
                    f.status === 'Processing' ? 'bg-primary/10 text-primary' : f.status === 'Completed' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-slate-800 text-slate-500'
                  }`}>
                    <span className="material-symbols-outlined text-2xl">
                      {f.status === 'Processing' ? 'settings_voice' : f.status === 'Completed' ? 'check_circle' : 'audiotrack'}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-white text-[15px] truncate mb-1">{f.file.name}</h4>
                    <div className="flex items-center gap-3 text-xs font-bold text-slate-500">
                      <span className={`px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider border ${
                        f.status === 'Processing' ? 'bg-primary/10 text-primary border-primary/20' : 
                        f.status === 'Completed' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 
                        'bg-slate-800 text-slate-500 border-slate-700'
                      }`}>
                        {f.status === 'Processing' ? `Uploading ${f.progress}%` : f.status}
                      </span>
                      <span className="size-1 bg-slate-700 rounded-full"></span>
                      <span>{(f.file.size / (1024 * 1024)).toFixed(1)} MB</span>
                      {f.status === 'Completed' && (
                        <>
                          <span className="size-1 bg-slate-700 rounded-full"></span>
                          <span className="text-slate-400">English (US)</span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <button onClick={() => setFiles(prev => prev.filter(item => item.id !== f.id))} className="text-slate-500 hover:text-white transition-colors p-2">
                      <span className="material-symbols-outlined text-xl">{f.status === 'Processing' ? 'close' : 'delete'}</span>
                    </button>
                  </div>
                  {f.status === 'Processing' && (
                    <div className="absolute bottom-0 left-0 w-full h-1 bg-[#1E293B]">
                      <div className="h-full bg-primary transition-all duration-300" style={{ width: `${f.progress}%` }}></div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          <div className="mt-4 pt-8 border-t border-[#1E293B] flex items-center justify-between">
            <p className="text-sm font-bold text-slate-400">Total cost: <span className="text-white">~{files.length * 16} credits</span></p>
            <button 
              onClick={startProcessing}
              disabled={isProcessing || files.length === 0}
              className="bg-white text-[#0B0F1A] px-10 py-4 rounded-2xl font-black flex items-center gap-3 hover:bg-slate-200 transition-all disabled:opacity-30 shadow-xl shadow-white/5"
            >
              Start Processing
              <span className="material-symbols-outlined font-black text-xl">arrow_forward</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
