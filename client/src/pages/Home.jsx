import React, { useRef } from 'react';
import LeadForm from '../components/lead/LeadForm';
import { FiChevronDown, FiTarget, FiShield, FiTrendingUp } from 'react-icons/fi';

const Home = () => {
  const formRef = useRef(null);

  const scrollToForm = () => {
    formRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="relative min-h-screen bg-[#0b0f19] text-white flex flex-col justify-between">
      {/* Glow overlays */}
      <div className="absolute top-1/4 left-1/10 w-96 h-96 bg-violet-600/10 rounded-full blur-3xl animate-pulse-slow pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/10 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl animate-pulse-slow pointer-events-none" />

      {/* Main Hero */}
      <main className="flex-grow max-w-7xl mx-auto px-4 py-16 md:py-24 flex flex-col items-center justify-center relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-violet-500/10 border border-violet-500/20 text-violet-400 rounded-full text-xs font-semibold uppercase tracking-wider mb-6">
            <span>Next Generation CRM</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6 bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
            Capture Leads Effortlessly with{' '}
            <span className="bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">
              LeadDesk Mini
            </span>
          </h1>
          <p className="text-lg md:text-xl text-slate-400 mb-8 max-w-2xl mx-auto leading-relaxed">
            The lightweight, high-performance solution to capture, organize, and manage your sales pipeline in real time. Built for rapid growth and seamless administration.
          </p>

          <div className="flex flex-wrap justify-center gap-4">
            <button 
              onClick={scrollToForm}
              className="px-8 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-semibold shadow-lg hover:shadow-violet-500/25 transition-all hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
            >
              Get Started
            </button>
            <a 
              href="https://digitalheroesco.com" 
              target="_blank" 
              rel="noopener noreferrer"
              className="px-8 py-3 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 hover:border-slate-700 text-slate-300 font-semibold transition-all hover:-translate-y-0.5 active:translate-y-0"
            >
              Learn More
            </a>
          </div>
        </div>

        {/* Value Prop Columns */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto mb-20 w-full">
          <div className="bg-slate-900/40 border border-slate-800/60 rounded-2xl p-6 backdrop-blur-sm hover:border-slate-700/80 transition-all duration-300 group">
            <div className="w-12 h-12 rounded-xl bg-violet-500/10 flex items-center justify-center text-violet-400 mb-4 group-hover:scale-110 transition-transform">
              <FiTarget className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Targeted Form</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Capture customer project budget, email address, and project requirements through a clean, intuitive layout.
            </p>
          </div>

          <div className="bg-slate-900/40 border border-slate-800/60 rounded-2xl p-6 backdrop-blur-sm hover:border-slate-700/80 transition-all duration-300 group">
            <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 mb-4 group-hover:scale-110 transition-transform">
              <FiTrendingUp className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Real-time Pipeline</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Keep track of submission state changes dynamically inside our responsive administrative dashboard.
            </p>
          </div>

          <div className="bg-slate-900/40 border border-slate-800/60 rounded-2xl p-6 backdrop-blur-sm hover:border-slate-700/80 transition-all duration-300 group">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 mb-4 group-hover:scale-110 transition-transform">
              <FiShield className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Secure & Protected</h3>
            <p className="text-slate-400 text-sm leading-relaxed">
              Equipped with JWT authentication, custom guards, rate limiters, and complete server-side filters.
            </p>
          </div>
        </section>

        {/* Form Container */}
        <section ref={formRef} className="w-full py-12 scroll-mt-20">
          <div className="flex flex-col items-center justify-center mb-8">
            <FiChevronDown className="w-8 h-8 text-violet-400 animate-bounce mb-2" />
            <h2 className="text-3xl font-extrabold text-white text-center">Let's Build Something Together</h2>
          </div>
          <LeadForm />
        </section>
      </main>
    </div>
  );
};

export default Home;
