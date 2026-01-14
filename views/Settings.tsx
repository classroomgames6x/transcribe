
import React from 'react';

export const Settings: React.FC = () => {
  return (
    <div className="flex-1 p-8 md:p-12 overflow-y-auto">
      <div className="max-w-3xl mx-auto flex flex-col gap-8">
        <div>
          <h1 className="text-3xl font-bold text-white mb-2">Account Settings</h1>
          <p className="text-slate-400">Manage your preferences, API keys, and subscription.</p>
        </div>

        <div className="space-y-6">
          <section className="bg-surface-dark border border-border-dark rounded-xl p-6">
            <h2 className="text-xl font-bold text-white mb-4">Profile</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-slate-300">Display Name</label>
                <input className="bg-background-dark border border-border-dark rounded-lg px-4 py-2 text-white focus:ring-1 focus:ring-primary outline-none" defaultValue="AI Power User" />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-slate-300">Email Address</label>
                <input className="bg-background-dark border border-border-dark rounded-lg px-4 py-2 text-white focus:ring-1 focus:ring-primary outline-none" defaultValue="user@example.com" disabled />
              </div>
            </div>
          </section>

          <section className="bg-surface-dark border border-border-dark rounded-xl p-6">
            <h2 className="text-xl font-bold text-white mb-4">Transcription Engine</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-white">Default Model</p>
                  <p className="text-sm text-slate-400">Select the Gemini model for processing</p>
                </div>
                <select className="bg-background-dark border border-border-dark rounded-lg px-4 py-2 text-white outline-none">
                  <option>Gemini 3 Flash</option>
                  <option>Gemini 3 Pro</option>
                </select>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-white">Auto-Translate</p>
                  <p className="text-sm text-slate-400">Always translate non-English results</p>
                </div>
                <button className="relative inline-flex h-6 w-11 items-center rounded-full bg-border-dark">
                  <span className="inline-block h-4 w-4 transform rounded-full bg-white transition translate-x-1"></span>
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
