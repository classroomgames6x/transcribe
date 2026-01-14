
import React from 'react';
import { Link } from 'react-router-dom';

export const Landing: React.FC = () => {
  return (
    <div className="relative flex flex-col min-h-screen w-full dark:bg-background-dark">
      {/* Navigation */}
      <div className="fixed top-0 left-0 right-0 z-50 w-full border-b border-border-dark glass-header">
        <div className="max-w-[1200px] mx-auto px-4 md:px-10 py-3">
          <header className="flex items-center justify-between">
            <div className="flex items-center gap-3 text-white">
              <div className="size-8 text-primary">
                <svg className="w-full h-full" fill="none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                  <path d="M44 11.2727C44 14.0109 39.8386 16.3957 33.69 17.6364C39.8386 18.877 44 21.2618 44 24C44 26.7382 39.8386 29.123 33.69 30.3636C39.8386 31.6043 44 33.9891 44 36.7273C44 40.7439 35.0457 44 24 44C12.9543 44 4 40.7439 4 36.7273C4 33.9891 8.16144 31.6043 14.31 30.3636C8.16144 29.123 4 26.7382 4 24C4 21.2618 8.16144 18.877 14.31 17.6364C8.16144 16.3957 4 14.0109 4 11.2727C4 7.25611 12.9543 4 24 4C35.0457 4 44 7.25611 44 11.2727Z" fill="currentColor"></path>
                </svg>
              </div>
              <h2 className="text-white text-xl font-bold font-display">TranscribeAI</h2>
            </div>
            <div className="hidden md:flex flex-1 justify-end gap-8 items-center">
              <div className="flex items-center gap-6 text-sm font-medium">
                <a className="text-gray-300 hover:text-white" href="#features">Features</a>
                <a className="text-gray-300 hover:text-white" href="#">Pricing</a>
                <a className="text-gray-300 hover:text-white" href="#">Login</a>
              </div>
              <Link to="/upload" className="flex cursor-pointer items-center justify-center rounded-lg h-10 px-6 bg-primary hover:bg-primary/90 text-white text-sm font-bold shadow-[0_0_15px_rgba(19,91,236,0.5)]">
                Get Started
              </Link>
            </div>
          </header>
        </div>
      </div>

      <main className="flex-grow pt-16">
        {/* Hero */}
        <section className="relative w-full px-4 md:px-10 py-12 md:py-24 flex justify-center">
          <div className="max-w-[1100px] w-full flex flex-col-reverse md:flex-row gap-12 items-center">
            <div className="flex flex-col gap-6 md:w-1/2 items-start text-left z-10">
              <div className="inline-flex items-center rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                <span className="mr-1 h-1.5 w-1.5 rounded-full bg-primary"></span>
                New: AI Summary V2.0
              </div>
              <h1 className="text-white text-5xl md:text-6xl lg:text-7xl font-bold leading-[1.1] font-display">
                Turn Audio into <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-400">Actionable Intelligence</span>
              </h1>
              <p className="text-gray-400 text-lg md:text-xl max-w-[540px]">
                Premium transcription, instant summaries, and AI chat. Stop listening to hours of recordings—get the insights you need in seconds.
              </p>
              <div className="flex gap-4 w-full">
                <Link to="/upload" className="flex-1 sm:flex-none flex items-center justify-center rounded-lg h-12 px-8 bg-primary hover:bg-blue-600 text-white font-bold shadow-lg transition-all">
                  Upload Audio File
                </Link>
                <button className="flex-1 sm:flex-none flex items-center justify-center rounded-lg h-12 px-8 bg-[#111722] border border-border-dark hover:border-primary/50 text-white font-medium transition-all">
                  View Demo
                </button>
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <span className="material-symbols-outlined text-sm">lock</span>
                <span>Secure & Private. No credit card required.</span>
              </div>
            </div>
            <div className="w-full md:w-1/2 relative h-[300px] md:h-[500px]">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[120%] bg-primary/20 blur-[100px] rounded-full z-0"></div>
              <div className="relative z-10 w-full h-full rounded-2xl overflow-hidden border border-border-dark shadow-2xl bg-[#111722]">
                <img src="https://picsum.photos/800/600?grayscale" className="w-full h-full object-cover opacity-50" alt="Waveform" />
                <div className="absolute bottom-6 left-6 right-6 p-4 bg-[#111722]/90 backdrop-blur-md border border-border-dark rounded-xl">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="size-2 rounded-full bg-green-500"></div>
                    <span className="text-xs font-mono text-green-400 uppercase">Processing Complete</span>
                  </div>
                  <div className="h-2 w-3/4 bg-gray-700 rounded-full mb-2"></div>
                  <div className="h-2 w-1/2 bg-gray-700 rounded-full"></div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section id="features" className="w-full px-4 md:px-10 py-20 flex justify-center bg-[#0a0a0a]">
          <div className="max-w-[1100px] w-full flex flex-col gap-12">
            <div>
              <h2 className="text-white text-3xl md:text-4xl font-bold font-display">Unlock the Power of Speech</h2>
              <p className="text-gray-400 text-lg mt-4 max-w-[720px]">
                Everything you need to analyze your audio files in seconds. Our AI engine is trained on thousands of hours of diverse conversations.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <FeatureCard icon="graphic_eq" title="99% Accuracy" desc="Industry-leading transcription accuracy using advanced neural networks." colSpan="lg:col-span-2" />
              <FeatureCard icon="chat_bubble" title="AI Chat Assistant" desc="Ask questions directly to your audio. 'What were the action items?'" />
              <FeatureCard icon="language" title="30+ Languages" desc="Instantly translate transcripts into multiple languages." />
              <FeatureCard icon="check_circle" title="Smart Summaries" desc="Get bullet points and key takeaways generated automatically." />
              <div className="lg:col-span-3 flex flex-col md:flex-row gap-6 rounded-xl border border-border-dark bg-[#111722] p-6 items-center">
                <div className="flex-1">
                  <div className="size-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary mb-4">
                    <span className="material-symbols-outlined text-3xl">bolt</span>
                  </div>
                  <h3 className="text-white text-xl font-bold mb-2">Instant Speaker Diarization</h3>
                  <p className="text-gray-400 text-sm">Our system automatically identifies and labels different speakers in your audio.</p>
                </div>
                <div className="flex-1 w-full bg-[#0a0a0a] rounded-lg border border-border-dark p-4 flex flex-col gap-2">
                   {[1, 2, 1].map((s, i) => (
                     <div key={i} className="flex gap-2 items-center">
                        <div className={`w-6 h-6 rounded-full ${s === 1 ? 'bg-primary' : 'bg-purple-500'} text-[10px] flex items-center justify-center text-white`}>S{s}</div>
                        <div className={`h-2 rounded-full bg-gray-700`} style={{ width: `${Math.random() * 50 + 30}%` }}></div>
                     </div>
                   ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border-dark bg-[#05080c] py-12 px-4 md:px-10">
        <div className="max-w-[1100px] mx-auto text-center md:text-left">
          <p className="text-gray-600 text-xs">© 2024 TranscribeAI Inc. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

const FeatureCard: React.FC<{ icon: string; title: string; desc: string; colSpan?: string }> = ({ icon, title, desc, colSpan = "" }) => (
  <div className={`flex flex-col gap-4 rounded-xl border border-border-dark bg-[#111722] p-6 hover:border-primary/40 transition-all ${colSpan}`}>
    <div className="size-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
      <span className="material-symbols-outlined text-3xl">{icon}</span>
    </div>
    <h3 className="text-white text-lg font-bold">{title}</h3>
    <p className="text-gray-400 text-sm leading-relaxed">{desc}</p>
  </div>
);
