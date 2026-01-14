
import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const isLanding = location.pathname === '/';
  const isUpload = location.pathname === '/upload';

  if (isLanding) return <>{children}</>;

  if (isUpload) {
    return (
      <div className="min-h-screen flex flex-col bg-[#0B0F1A] text-white font-body">
        <header className="h-[80px] border-b border-[#1E293B] px-10 flex items-center justify-between bg-[#0B0F1A]">
          <Link to="/" className="flex items-center gap-3">
            <div className="bg-[#3B82F6] size-9 rounded-lg flex items-center justify-center shadow-lg shadow-blue-500/20">
              <span className="material-symbols-outlined text-white text-xl font-bold">graphic_eq</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight">TranscriptAI</h1>
          </Link>
          <nav className="flex items-center gap-10">
            <Link to="/dashboard" className="text-sm font-medium text-slate-400 hover:text-white transition-colors">Dashboard</Link>
            <Link to="/projects" className="text-sm font-medium text-slate-400 hover:text-white transition-colors">My Transcriptions</Link>
            <Link to="/settings" className="text-sm font-medium text-slate-400 hover:text-white transition-colors">Usage & Billing</Link>
            <button className="text-slate-400 hover:text-white transition-colors">
              <span className="material-symbols-outlined">notifications</span>
            </button>
            <div className="size-10 rounded-full border border-[#1E293B] overflow-hidden cursor-pointer">
              <img src="https://ui-avatars.com/api/?name=User&background=FBBF24&color=fff" alt="User" />
            </div>
          </nav>
        </header>
        <main className="flex-1 overflow-auto">{children}</main>
        <footer className="py-8 text-center text-[11px] text-slate-500 font-medium">
          © 2024 TranscribeAI. Secure Audio Processing.
        </footer>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full font-body overflow-hidden bg-[#0B0F1A] text-white">
      <aside 
        className={`${isCollapsed ? 'w-[88px]' : 'w-[280px]'} flex-shrink-0 border-r border-[#1E293B] flex flex-col p-6 bg-[#0B0F1A] transition-all duration-300 ease-in-out relative`}
      >
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -right-3 top-20 z-30 size-6 rounded-full bg-[#1E293B] border border-[#334155] flex items-center justify-center text-slate-400 hover:text-white transition-all shadow-lg"
        >
          <span className={`material-symbols-outlined text-[16px] transition-transform duration-300 ${isCollapsed ? 'rotate-180' : ''}`}>
            chevron_left
          </span>
        </button>

        <div className="flex flex-col gap-10">
          <Link to="/" className={`flex items-center gap-3 px-1 overflow-hidden transition-all ${isCollapsed ? 'justify-center' : ''}`}>
            <div className="bg-[#3B82F6] size-10 rounded-xl flex items-center justify-center shrink-0 shadow-lg shadow-blue-500/20">
              <span className="material-symbols-outlined text-white text-2xl font-bold">graphic_eq</span>
            </div>
            {!isCollapsed && (
              <div className="flex flex-col whitespace-nowrap opacity-100 transition-opacity duration-300">
                <h1 className="text-white text-lg font-bold font-display tracking-tight">TranscriptAI</h1>
                <span className="text-slate-500 text-[10px] uppercase font-bold tracking-widest leading-none">Premium Service</span>
              </div>
            )}
          </Link>

          <nav className="flex flex-col gap-2">
            <SidebarLink to="/dashboard" icon="home" label="Home" active={location.pathname === '/dashboard'} collapsed={isCollapsed} />
            <SidebarLink to="/upload" icon="add_box" label="New Upload" active={location.pathname === '/upload'} collapsed={isCollapsed} />
            <SidebarLink to="/projects" icon="folder_open" label="My Transcriptions" active={location.pathname === '/projects'} collapsed={isCollapsed} />
            <SidebarLink to="/settings" icon="settings" label="Settings" active={location.pathname === '/settings'} collapsed={isCollapsed} />
          </nav>
        </div>

        {!isCollapsed && (
          <div className="mt-auto flex flex-col gap-4 opacity-100 transition-opacity duration-300 overflow-hidden">
            <div className="rounded-2xl bg-[#0D121F] p-4 border border-[#1E293B]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">STORAGE</span>
                <span className="text-[10px] font-bold text-[#3B82F6]">75%</span>
              </div>
              <div className="h-1.5 w-full bg-[#1E293B] rounded-full overflow-hidden">
                <div className="h-full bg-[#3B82F6] w-3/4 rounded-full"></div>
              </div>
              <p className="text-[11px] text-slate-500 mt-2 font-medium">15GB of 20GB used</p>
            </div>
            <button className="w-full bg-[#3B82F6] hover:bg-[#2563EB] py-3.5 rounded-xl text-xs font-bold transition-all shadow-lg shadow-blue-500/10">
              Upgrade Plan
            </button>
          </div>
        )}
        
        {isCollapsed && (
          <div className="mt-auto flex flex-col items-center gap-4 py-4 border-t border-[#1E293B]/50">
            <button className="size-10 bg-primary/10 text-primary rounded-xl flex items-center justify-center hover:bg-primary transition-all group">
              <span className="material-symbols-outlined text-[22px] group-hover:text-white">bolt</span>
            </button>
          </div>
        )}
      </aside>

      <main className="flex-1 flex flex-col overflow-hidden bg-[#0B0F1A]">
        {children}
      </main>
    </div>
  );
};

const SidebarLink: React.FC<{ to: string; icon: string; label: string; active: boolean; collapsed: boolean }> = ({ to, icon, label, active, collapsed }) => (
  <Link
    to={to}
    title={collapsed ? label : ""}
    className={`flex items-center gap-3 rounded-xl transition-all relative group ${
      collapsed ? 'px-0 justify-center size-10 mx-auto' : 'px-4 py-3'
    } ${
      active
        ? 'bg-[#111827] text-white border border-[#1E293B]'
        : 'text-slate-400 hover:text-white hover:bg-[#111827]/50'
    }`}
  >
    <span className={`material-symbols-outlined text-[22px] shrink-0 ${active ? 'text-primary' : ''}`}>{icon}</span>
    {!collapsed && (
      <p className="text-sm font-semibold whitespace-nowrap opacity-100 transition-opacity duration-300">{label}</p>
    )}
  </Link>
);
