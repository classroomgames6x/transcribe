
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { TranscriptionRecord } from '../types';

export const Projects: React.FC = () => {
  const [records, setRecords] = useState<TranscriptionRecord[]>([]);
  const [filter, setFilter] = useState<'All' | 'Completed' | 'Processing' | 'Drafts'>('All');

  useEffect(() => {
    const saved = localStorage.getItem('transcriptions');
    if (saved) {
      try {
        setRecords(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse transcriptions", e);
      }
    }
  }, []);

  const deleteRecord = (id: string) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this transcription?");
    if (!confirmDelete) return;

    const updated = records.filter(r => r.id !== id);
    setRecords(updated);
    localStorage.setItem('transcriptions', JSON.stringify(updated));
  };

  const filteredRecords = records.filter(r => {
    if (filter === 'All') return true;
    return r.status === filter;
  });

  return (
    <div className="flex-1 overflow-y-auto px-10 py-12 no-scrollbar bg-[#0B0F1A]">
      <div className="max-w-[1200px] mx-auto flex flex-col gap-10">
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <h2 className="text-[40px] font-bold text-white tracking-tight">My Transcriptions</h2>
            <p className="text-slate-500 font-medium">Manage, search, and chat with your audio files.</p>
          </div>
          <Link to="/upload" className="flex items-center gap-3 bg-[#0D121F] border border-[#1E293B] px-8 h-12 rounded-xl text-sm font-bold text-white hover:bg-[#111827] transition-all shadow-sm">
            <span className="material-symbols-outlined text-xl">upload</span>
            Upload New File
          </Link>
        </div>

        {/* Filters & Search */}
        <div className="flex items-center gap-4">
          <div className="flex-1 relative">
            <span className="material-symbols-outlined absolute left-5 top-1/2 -translate-y-1/2 text-slate-500">search</span>
            <input 
              type="text" 
              placeholder="Search by file name..." 
              className="w-full bg-[#0D121F]/80 border border-[#1E293B] rounded-xl pl-14 pr-6 py-4 text-sm font-medium text-white outline-none focus:border-[#3B82F6]/50 transition-colors placeholder:text-slate-600"
            />
          </div>
          <div className="relative">
            <button className="flex items-center gap-3 bg-[#0D121F]/80 border border-[#1E293B] px-8 py-4 rounded-xl text-sm font-bold text-white hover:bg-[#111827] transition-all">
              <span className="material-symbols-outlined text-slate-500">filter_list</span>
              All Statuses
              <span className="material-symbols-outlined text-slate-500">expand_more</span>
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-4 border-b border-[#1E293B] pb-px">
          <Tab active={filter === 'All'} onClick={() => setFilter('All')}>All Files</Tab>
          <Tab active={filter === 'Completed'} onClick={() => setFilter('Completed')}>Completed</Tab>
          <Tab active={filter === 'Processing'} onClick={() => setFilter('Processing')}>Processing</Tab>
          <Tab active={filter === 'Drafts'} onClick={() => setFilter('Drafts')}>Drafts</Tab>
        </div>

        {/* Table */}
        <div className="bg-[#0D121F] border border-[#1E293B] rounded-[32px] overflow-hidden shadow-lg shadow-black/20">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[900px]">
              <thead>
                <tr className="border-b border-[#1E293B]">
                  <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">File Name</th>
                  <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Duration</th>
                  <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Status</th>
                  <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">Date Added</th>
                  <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E293B]/60">
                {filteredRecords.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-8 py-24 text-center text-slate-600 font-medium italic">No transcriptions found. Start by uploading a file.</td>
                  </tr>
                ) : (
                  filteredRecords.map((r) => (
                    <tr key={r.id} className="group hover:bg-[#111827]/40 transition-colors">
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-4">
                          <div className={`size-11 rounded-xl flex items-center justify-center shrink-0 ${
                            r.status === 'Completed' ? 'bg-[#3B82F6]/10 text-[#3B82F6]' : r.status === 'Processing' ? 'bg-orange-500/10 text-orange-500' : 'bg-red-500/10 text-red-500'
                          }`}>
                            <span className="material-symbols-outlined text-2xl font-light">
                              {r.status === 'Completed' ? 'description' : r.status === 'Processing' ? 'waveform' : 'error'}
                            </span>
                          </div>
                          <div>
                            <p className="text-[15px] font-bold text-white group-hover:text-[#3B82F6] transition-colors">{r.fileName}</p>
                            <p className="text-[10px] text-slate-500 uppercase font-black tracking-widest mt-1">{r.fileSize}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-8 py-6 text-[14px] font-bold text-slate-400">{r.duration || 'N/A'}</td>
                      <td className="px-8 py-6">
                        <div className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[10px] font-black uppercase tracking-widest border ${
                          r.status === 'Completed' 
                            ? 'bg-[#10B981]/10 text-[#10B981] border-[#10B981]/20' 
                            : r.status === 'Processing' 
                              ? 'bg-[#F59E0B]/10 text-[#F59E0B] border-[#F59E0B]/20'
                              : 'bg-[#EF4444]/10 text-[#EF4444] border-[#EF4444]/20'
                        }`}>
                          <span className={`size-1.5 rounded-full ${r.status === 'Completed' ? 'bg-[#10B981]' : r.status === 'Processing' ? 'bg-[#F59E0B]' : 'bg-[#EF4444]'}`}></span>
                          {r.status}
                        </div>
                      </td>
                      <td className="px-8 py-6 text-sm font-bold text-slate-500">{r.dateAdded}</td>
                      <td className="px-8 py-6 text-right">
                        <div className="flex items-center justify-end gap-3">
                          {r.status === 'Completed' ? (
                            <Link to={`/detail/${r.id}`} className="bg-[#1D4ED8]/10 border border-[#1D4ED8]/20 rounded-xl px-4 py-2 flex items-center gap-2 group/btn hover:bg-[#1D4ED8]/20 transition-all">
                               <span className="material-symbols-outlined text-[#3B82F6] text-[18px]">chat_bubble</span>
                               <span className="text-[#3B82F6] text-[10px] font-black uppercase tracking-widest">Chat</span>
                            </Link>
                          ) : r.status === 'Processing' ? (
                            <button disabled className="bg-[#1E293B] border border-[#334155] rounded-xl px-4 py-2 flex items-center gap-2 opacity-50 cursor-not-allowed">
                               <span className="material-symbols-outlined text-slate-500 text-[18px]">hourglass_empty</span>
                               <span className="text-slate-500 text-[10px] font-black uppercase tracking-widest">Wait</span>
                            </button>
                          ) : (
                            <button className="bg-[#EF4444]/10 border border-[#EF4444]/20 rounded-xl px-4 py-2 flex items-center gap-2 text-[#EF4444] hover:bg-[#EF4444]/20 transition-all">
                               <span className="material-symbols-outlined text-[18px]">refresh</span>
                               <span className="text-[10px] font-black uppercase tracking-widest">Retry</span>
                            </button>
                          )}
                          <button 
                            onClick={() => deleteRecord(r.id)}
                            className="text-slate-500 hover:text-red-500 transition-colors p-1"
                            title="Delete transcription"
                          >
                            <span className="material-symbols-outlined">delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          
          {/* Pagination */}
          <div className="px-10 py-8 border-t border-[#1E293B] flex items-center justify-between bg-[#0D121F]/50">
            <p className="text-sm font-bold text-slate-500">Showing <span className="text-white">1-{filteredRecords.length}</span> of <span className="text-white">{filteredRecords.length}</span> results</p>
            <div className="flex items-center gap-3">
              <button className="px-6 py-3 bg-[#0B0F1A] border border-[#1E293B] rounded-xl text-[11px] font-black uppercase tracking-widest text-slate-600 cursor-not-allowed" disabled>Previous</button>
              <button className="px-6 py-3 bg-[#0B0F1A] border border-[#1E293B] rounded-xl text-[11px] font-black uppercase tracking-widest text-white hover:bg-[#1E293B] transition-all">Next</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const Tab: React.FC<{ active: boolean; onClick: () => void; children: React.ReactNode }> = ({ active, onClick, children }) => (
  <button 
    onClick={onClick}
    className={`px-8 py-4 text-sm font-bold transition-all border-b-2 relative ${
      active 
        ? 'border-white text-white' 
        : 'border-transparent text-slate-500 hover:text-slate-300'
    }`}
  >
    {children}
    {active && <div className="absolute inset-x-0 -bottom-[1px] h-[2px] bg-white"></div>}
  </button>
);
