import React from 'react';

const Footer = () => {
  return (
    <footer className="w-full border-t border-slate-800 bg-slate-950/50 py-6 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-400">
        <div>
          &copy; {new Date().getFullYear()} LeadDesk Mini. All rights reserved.
        </div>
        
        <div className="flex items-center gap-6">
          <a href="#" className="hover:text-violet-400 transition-colors">Privacy Policy</a>
          <a href="#" className="hover:text-violet-400 transition-colors">Terms of Service</a>
        </div>

        <div className="text-slate-500 text-xs sm:text-sm font-medium">
          Built for Digital Heroes Training Task -{' '}
          <a 
            href="https://digitalheroesco.com" 
            target="_blank" 
            rel="noopener noreferrer" 
            className="text-violet-400 hover:text-violet-300 underline transition-colors font-semibold"
          >
            digitalheroesco.com
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
