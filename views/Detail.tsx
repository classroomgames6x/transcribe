
import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { gemini } from '../services/gemini';
import { TranscriptionRecord, ChatMessage, SpeakerTurn } from '../types';

type DetailPanel = 'chat' | 'summary' | 'translate' | 'points';

export const Detail: React.FC = () => {
  const { id } = useParams();
  const [record, setRecord] = useState<TranscriptionRecord | null>(null);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [activePanel, setActivePanel] = useState<DetailPanel>('chat');
  const [includeMeta, setIncludeMeta] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem('transcriptions');
    if (saved) {
      const all: TranscriptionRecord[] = JSON.parse(saved);
      const found = all.find(r => r.id === id);
      if (found) {
        setRecord(found);
        if (found.chat) {
          setChatHistory(found.chat);
        }
      }
    }
  }, [id]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, activePanel]);

  const saveRecordLocally = (updated: TranscriptionRecord) => {
    const saved = localStorage.getItem('transcriptions');
    if (saved) {
      const all: TranscriptionRecord[] = JSON.parse(saved);
      const idx = all.findIndex(r => r.id === id);
      if (idx > -1) {
        all[idx] = updated;
        localStorage.setItem('transcriptions', JSON.stringify(all));
      }
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const formatTranscriptText = (turn: SpeakerTurn) => {
    if (includeMeta) {
      return `${turn.timestamp} [${turn.speaker}]: ${turn.text}`;
    }
    return turn.text;
  };

  const copyFullTranscript = () => {
    if (!record) return;
    const text = record.transcript.map(t => formatTranscriptText(t)).join('\n');
    copyToClipboard(text);
  };

  const sendMessage = async () => {
    if (!inputValue.trim() || !record) return;

    const userMsg: ChatMessage = { 
      role: 'user', 
      text: inputValue, 
      timestamp: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) 
    };
    
    // Use a local variable to capture the history including the new message
    // and pass it to the service to prevent stale state issues
    const updatedHistory = [...chatHistory, userMsg];
    setChatHistory(updatedHistory);
    setInputValue("");
    setIsTyping(true);
    setActivePanel('chat');

    try {
      // Pass 'chatHistory' (the previous history) and the latest 'userMsg.text'
      // The service will append userMsg.text to the contents properly.
      const responseText = await gemini.chatWithTranscript(record.transcript, chatHistory, userMsg.text);
      const aiMsg: ChatMessage = { 
        role: 'assistant', 
        text: responseText, 
        timestamp: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) 
      };
      
      const finalHistory = [...updatedHistory, aiMsg];
      setChatHistory(finalHistory);
      
      // Persist chat memory to local storage
      const updatedRecord = { ...record, chat: finalHistory };
      setRecord(updatedRecord);
      saveRecordLocally(updatedRecord);
    } catch (e) {
      console.error(e);
    } finally {
      setIsTyping(false);
    }
  };

  const runAnalysis = async (type: DetailPanel) => {
    if (!record) return;
    setActivePanel(type);
    
    if (type === 'summary' && record.summary) return;
    if (type === 'translate' && record.translation?.en) return;
    if (type === 'points' && record.keyPoints?.length) return;

    setIsTyping(true);
    try {
      let result = "";
      let updated = { ...record };

      if (type === 'summary') {
        result = await gemini.generateSummary(record.transcript);
        updated.summary = result;
      } else if (type === 'translate') {
        result = await gemini.translateToEnglish(record.transcript);
        updated.translation = { ...record.translation, en: result };
      } else if (type === 'points') {
        result = await gemini.extractKeyPoints(record.transcript);
        updated.keyPoints = [result];
      }

      setRecord(updated);
      saveRecordLocally(updated);
    } catch (e) {
      console.error(e);
    } finally {
      setIsTyping(false);
    }
  };

  if (!record) return (
    <div className="flex-1 flex items-center justify-center bg-[#0B0F1A]">
      <div className="flex flex-col items-center gap-4">
        <div className="animate-spin size-8 border-2 border-primary border-t-transparent rounded-full"></div>
        <p className="text-slate-500 font-bold">Synchronizing Transcription...</p>
      </div>
    </div>
  );

  return (
    <div className="flex-1 flex flex-col overflow-hidden h-screen bg-[#0F172A]">
      {/* Top Navigation */}
      <header className="flex-shrink-0 z-20 glass-header px-6 py-4 flex items-center justify-between border-b border-slate-800">
        <div className="flex items-center gap-6">
          <Link to="/projects" className="size-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-400 hover:text-white transition-colors">
            <span className="material-symbols-outlined">arrow_back</span>
          </Link>
          <div className="flex flex-col">
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-bold text-white tracking-tight">{record.fileName}</h2>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 text-[10px] font-black uppercase tracking-widest border border-emerald-500/20">Verified</span>
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500 mt-1 font-medium">
              <span>{record.dateAdded}</span>
              <span className="size-1 bg-slate-800 rounded-full"></span>
              <span>{record.fileSize}</span>
              <span className="size-1 bg-slate-800 rounded-full"></span>
              <span>{record.language}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
             <label className="flex items-center gap-2 cursor-pointer select-none">
                <div className="relative">
                  <input 
                    type="checkbox" 
                    className="sr-only peer" 
                    checked={includeMeta}
                    onChange={(e) => setIncludeMeta(e.target.checked)}
                  />
                  <div className="w-9 h-5 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
                </div>
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Include Speaker Info</span>
             </label>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={copyFullTranscript}
              className="flex items-center gap-2 h-10 px-4 rounded-xl border border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-white transition-all text-xs font-bold uppercase tracking-widest"
            >
              <span className="material-symbols-outlined text-lg">content_copy</span>
              Copy Transcript
            </button>
            <button className="flex items-center gap-2 bg-white text-slate-950 px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-slate-200 transition-colors shadow-xl shadow-white/5">
              <span className="material-symbols-outlined text-lg">download</span>
              Export Results
            </button>
          </div>
        </div>
      </header>

      {/* Main Split Body */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left: Transcript Area */}
        <div className="flex-1 flex flex-col bg-slate-950/30 overflow-hidden">
           {/* Detail Tabs */}
           <div className="flex-shrink-0 px-6 py-4 flex items-center gap-2 border-b border-slate-800/50 bg-[#0F172A]/50">
             <TabButton active={activePanel === 'summary'} onClick={() => runAnalysis('summary')} icon="auto_stories" label="AI Summary" />
             <TabButton active={activePanel === 'translate'} onClick={() => runAnalysis('translate')} icon="translate" label="Translate" />
             <TabButton active={activePanel === 'points'} onClick={() => runAnalysis('points')} icon="checklist" label="Key Points" />
             <TabButton active={activePanel === 'chat'} onClick={() => setActivePanel('chat')} icon="smart_toy" label="AI Chat" />
           </div>

           <div className="flex-1 overflow-y-auto px-10 py-10 no-scrollbar space-y-2">
             <div className="max-w-3xl mx-auto space-y-6">
               {record.transcript.map((turn, i) => {
                 const isFirstOfSpeaker = i === 0 || record.transcript[i - 1].speaker !== turn.speaker;
                 return (
                   <div key={i} className={`group ${isFirstOfSpeaker ? 'pt-8' : 'pt-1'}`}>
                     {isFirstOfSpeaker && (
                       <div className="flex items-center justify-between mb-3">
                         <div className="flex items-center gap-3">
                           <div className="size-7 rounded-lg bg-primary/20 flex items-center justify-center text-primary font-bold text-[10px]">
                              {turn.speaker.split(' ')[1] || '1'}
                           </div>
                           <p className="text-xs font-black text-slate-400 uppercase tracking-widest">{turn.speaker}</p>
                           <span className="text-[10px] font-mono text-slate-600">{turn.timestamp}</span>
                         </div>
                         <button 
                           onClick={() => copyToClipboard(formatTranscriptText(turn))}
                           className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 hover:bg-slate-800 rounded-lg text-slate-500 hover:text-white"
                           title="Copy snippet"
                         >
                           <span className="material-symbols-outlined text-[18px]">content_copy</span>
                         </button>
                       </div>
                     )}
                     <div className="flex group/line relative">
                        <p className="text-slate-300 leading-[1.8] text-[15px] font-medium selection:bg-primary/30">
                          {turn.text}
                        </p>
                     </div>
                   </div>
                 );
               })}
             </div>
           </div>
        </div>

        {/* Right: AI Analysis Panel */}
        <aside className="w-[500px] border-l border-slate-800 bg-[#0B0F1A] flex flex-col relative">
          <div className="flex-shrink-0 px-6 py-5 border-b border-slate-800 flex items-center justify-between bg-[#0B0F1A]">
            <h3 className="text-sm font-black text-white uppercase tracking-widest flex items-center gap-2">
              <span className="material-symbols-outlined text-primary text-xl">sparkles</span>
              {activePanel === 'chat' ? 'Conversational AI' : 
               activePanel === 'summary' ? 'Executive Summary' :
               activePanel === 'translate' ? 'English Content' : 'Insights & Points'}
            </h3>
            <button className="text-slate-500 hover:text-white transition-colors">
              <span className="material-symbols-outlined">fullscreen</span>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-6 no-scrollbar">
            {activePanel !== 'chat' ? (
              <div className="bg-slate-900/40 rounded-2xl border border-slate-800 p-6 min-h-[200px] relative group">
                {isTyping ? (
                  <div className="space-y-4">
                    <div className="h-4 bg-slate-800 rounded-full w-3/4 animate-pulse"></div>
                    <div className="h-4 bg-slate-800 rounded-full w-5/6 animate-pulse"></div>
                    <div className="h-4 bg-slate-800 rounded-full w-1/2 animate-pulse"></div>
                    <div className="h-4 bg-slate-800 rounded-full w-2/3 animate-pulse"></div>
                  </div>
                ) : (
                  <>
                    <button 
                      onClick={() => {
                        const content = activePanel === 'summary' ? record.summary : 
                                       activePanel === 'translate' ? record.translation?.en : 
                                       record.keyPoints?.[0];
                        if (content) copyToClipboard(content);
                      }}
                      className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity p-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-400 hover:text-white"
                      title="Copy result"
                    >
                      <span className="material-symbols-outlined text-[18px]">content_copy</span>
                    </button>
                    <div className="prose-premium prose sm:prose-invert max-w-none">
                      <ReactMarkdown>
                        {activePanel === 'summary' ? record.summary || "Click **AI Summary** to generate." : 
                         activePanel === 'translate' ? record.translation?.en || "Click **Translate** to generate." : 
                         record.keyPoints?.[0] || "Click **Key Points** to generate."}
                      </ReactMarkdown>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="flex flex-col gap-6">
                <div className="bg-primary/10 border border-primary/20 rounded-2xl p-4 text-sm text-primary font-medium leading-relaxed">
                   Hello! I am your TranscribeAI assistant. I have analyzed the content for you. Ask me anything directly.
                </div>
                {chatHistory.map((msg, i) => (
                  <div key={i} className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                    <div className={`size-8 rounded-full shrink-0 flex items-center justify-center font-bold text-[10px] ${msg.role === 'user' ? 'bg-primary text-white' : 'bg-slate-800 text-slate-400'}`}>
                      {msg.role === 'user' ? 'U' : 'AI'}
                    </div>
                    <div className={`max-w-[85%] p-4 rounded-2xl text-sm leading-relaxed relative group ${
                      msg.role === 'user' 
                        ? 'bg-primary text-white shadow-lg shadow-primary/10' 
                        : 'bg-slate-900/80 border border-slate-800 text-slate-300 prose-premium'
                    }`}>
                      <button 
                        onClick={() => copyToClipboard(msg.text)}
                        className={`absolute ${msg.role === 'user' ? 'left-full ml-2' : 'right-full mr-2'} top-2 opacity-0 group-hover:opacity-100 transition-opacity p-1.5 hover:bg-slate-800 rounded-lg text-slate-500 hover:text-white`}
                        title="Copy message"
                      >
                        <span className="material-symbols-outlined text-[16px]">content_copy</span>
                      </button>
                      <ReactMarkdown>{msg.text}</ReactMarkdown>
                      <p className="text-[9px] mt-2 opacity-40 font-bold uppercase tracking-widest">{msg.timestamp}</p>
                    </div>
                  </div>
                ))}
                {isTyping && (
                  <div className="flex gap-4 animate-pulse">
                    <div className="size-8 rounded-full bg-slate-800 shrink-0"></div>
                    <div className="flex-1 bg-slate-900 h-20 rounded-2xl border border-slate-800"></div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>
            )}
          </div>

          {activePanel === 'chat' && (
            <div className="p-6 border-t border-slate-800 bg-[#0B0F1A]">
              <div className="relative flex items-center bg-slate-900/80 border border-slate-800 focus-within:border-primary/50 rounded-2xl p-2 transition-all group shadow-inner">
                <textarea 
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), sendMessage())}
                  className="w-full bg-transparent border-none text-white placeholder-slate-600 text-sm focus:ring-0 resize-none py-3 px-4 max-h-40 min-h-[50px] no-scrollbar" 
                  placeholder="Ask a specific question..." 
                  rows={1}
                />
                <button 
                  onClick={sendMessage}
                  className="size-11 bg-primary text-white rounded-xl hover:bg-primary-hover transition-all flex items-center justify-center shadow-lg shadow-primary/20"
                >
                  <span className="material-symbols-outlined text-[22px]">send</span>
                </button>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};

const TabButton: React.FC<{ active: boolean; onClick: () => void; icon: string; label: string }> = ({ active, onClick, icon, label }) => (
  <button 
    onClick={onClick}
    className={`flex items-center gap-2.5 px-5 py-2.5 rounded-xl text-xs font-black transition-all border shrink-0 tracking-wider uppercase ${
      active 
        ? 'bg-primary border-primary text-white shadow-lg shadow-primary/20' 
        : 'bg-slate-900/50 border-slate-800 text-slate-500 hover:text-white hover:bg-slate-800'
    }`}
  >
    <span className="material-symbols-outlined text-[18px]">{icon}</span>
    {label}
  </button>
);
