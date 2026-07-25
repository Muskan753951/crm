import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { FiLogOut, FiLayout, FiHome, FiLock } from 'react-icons/fi';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-800 bg-slate-950/80 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <span className="text-xl font-bold bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">
            LeadDesk <span className="text-slate-200">Mini</span>
          </span>
        </Link>

        <nav className="flex items-center gap-3">
          <Link 
            to="/" 
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
              location.pathname === '/' 
                ? 'text-violet-400 bg-violet-500/10 border border-violet-500/20' 
                : 'text-slate-300 hover:text-white border border-transparent hover:bg-slate-800/50'
            }`}
          >
            <FiHome className="w-4 h-4" />
            <span className="hidden sm:inline">Home</span>
          </Link>

          {user ? (
            <>
              <Link 
                to="/admin" 
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  location.pathname === '/admin' 
                    ? 'text-violet-400 bg-violet-500/10 border border-violet-500/20' 
                    : 'text-slate-300 hover:text-white border border-transparent hover:bg-slate-800/50'
                }`}
              >
                <FiLayout className="w-4 h-4" />
                <span className="hidden sm:inline">Dashboard</span>
              </Link>
              
              <div className="hidden lg:flex flex-col text-right text-xs">
                <span className="text-slate-400">Logged in as</span>
                <span className="text-slate-200 font-medium">{user.email}</span>
              </div>

              <button 
                onClick={handleLogout}
                className="flex items-center gap-1.5 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 px-3.5 py-1.5 rounded-lg text-sm font-medium border border-rose-500/20 transition-all active:scale-95 cursor-pointer"
              >
                <FiLogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <Link 
              to="/login" 
              className={`flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-lg text-sm font-medium border transition-all active:scale-95 ${
                location.pathname === '/login' 
                  ? 'text-violet-400 bg-violet-500/10 border-violet-500/20' 
                  : 'text-slate-300 border-slate-700 bg-slate-900 hover:bg-slate-800 hover:border-slate-600'
              }`}
            >
              <FiLock className="w-4 h-4" />
              <span>Login</span>
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
