import React, { useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import toast from 'react-hot-toast';
import { FiSearch, FiRefreshCw, FiChevronLeft, FiChevronRight, FiDatabase, FiPlusCircle, FiCheckCircle, FiClock } from 'react-icons/fi';

const Dashboard = () => {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState(''); // Empty string means "All"
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [stats, setStats] = useState({ total: 0, new: 0, contacted: 0, closed: 0 });

  // Fetch stats count using the clever limit=1 trick
  const fetchStats = async () => {
    try {
      const [resAll, resNew, resContacted, resClosed] = await Promise.all([
        api.get('/leads', { params: { limit: 1 } }),
        api.get('/leads', { params: { status: 'New', limit: 1 } }),
        api.get('/leads', { params: { status: 'Contacted', limit: 1 } }),
        api.get('/leads', { params: { status: 'Closed', limit: 1 } }),
      ]);
      setStats({
        total: resAll.data.totalLeads || 0,
        new: resNew.data.totalLeads || 0,
        contacted: resContacted.data.totalLeads || 0,
        closed: resClosed.data.totalLeads || 0,
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  // Fetch leads based on search, status filter, and pagination
  const fetchLeads = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page,
        limit: 8,
        search: search.trim() || undefined,
        status: statusFilter || undefined,
      };
      const response = await api.get('/leads', { params });
      if (response.data && response.data.success) {
        setLeads(response.data.leads || []);
        setTotalPages(response.data.totalPages || 1);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error fetching leads list.');
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter]);

  // Combined refresh triggers
  const refreshData = () => {
    fetchLeads();
    fetchStats();
  };

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  useEffect(() => {
    fetchStats();
  }, [statusFilter, search]); // Re-fetch stats when filters change to keep summary accurate

  // Update lead status handler
  const handleStatusChange = async (leadId, newStatus) => {
    try {
      const response = await api.put(`/leads/${leadId}/status`, { status: newStatus });
      if (response.data && response.data.success) {
        toast.success(response.data.message || `Status updated to ${newStatus}`);
        setLeads((prevLeads) =>
          prevLeads.map((l) => (l._id === leadId ? { ...l, status: newStatus } : l))
        );
        fetchStats();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update status.');
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100 p-4 md:p-8 relative">
      {/* Background blur blobs */}
      <div className="absolute top-10 right-10 w-72 h-72 bg-violet-600/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-72 h-72 bg-indigo-600/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto space-y-8 relative z-10">
        
        {/* Dashboard Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight">Leads Dashboard</h1>
            <p className="text-slate-400 text-sm mt-1">Review, filter, and progress captured customer leads.</p>
          </div>
          <button
            onClick={refreshData}
            className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-slate-300 px-4 py-2 rounded-xl border border-slate-800 transition-all hover:border-slate-700 active:scale-95 cursor-pointer text-sm font-medium"
          >
            <FiRefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        {/* Stats Summary Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Total */}
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-5 flex items-center gap-4 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-violet-500/5 rounded-full blur-2xl group-hover:bg-violet-500/10 transition-colors" />
            <div className="w-12 h-12 rounded-xl bg-violet-500/10 flex items-center justify-center text-violet-400">
              <FiDatabase className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Total Leads</p>
              <h4 className="text-2xl font-bold text-white mt-1">{stats.total}</h4>
            </div>
          </div>

          {/* Card 2: New */}
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-5 flex items-center gap-4 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-2xl group-hover:bg-amber-500/10 transition-colors" />
            <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-400">
              <FiPlusCircle className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">New Leads</p>
              <h4 className="text-2xl font-bold text-white mt-1">{stats.new}</h4>
            </div>
          </div>

          {/* Card 3: Contacted */}
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-5 flex items-center gap-4 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-sky-500/5 rounded-full blur-2xl group-hover:bg-sky-500/10 transition-colors" />
            <div className="w-12 h-12 rounded-xl bg-sky-500/10 flex items-center justify-center text-sky-400">
              <FiClock className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Contacted</p>
              <h4 className="text-2xl font-bold text-white mt-1">{stats.contacted}</h4>
            </div>
          </div>

          {/* Card 4: Closed */}
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-5 flex items-center gap-4 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-2xl group-hover:bg-emerald-500/10 transition-colors" />
            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
              <FiCheckCircle className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Closed</p>
              <h4 className="text-2xl font-bold text-white mt-1">{stats.closed}</h4>
            </div>
          </div>
        </div>

        {/* Filter Controls & Search */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/40 p-4 rounded-2xl border border-slate-800">
          {/* Status Filters */}
          <div className="flex bg-slate-950/60 p-1.5 rounded-xl border border-slate-800/80 w-fit">
            {[
              { value: '', label: 'All Leads' },
              { value: 'New', label: 'New' },
              { value: 'Contacted', label: 'Contacted' },
              { value: 'Closed', label: 'Closed' }
            ].map((tab) => (
              <button
                key={tab.value}
                onClick={() => {
                  setStatusFilter(tab.value);
                  setPage(1);
                }}
                className={`px-4 py-2 text-xs md:text-sm font-semibold rounded-lg transition-all cursor-pointer ${
                  statusFilter === tab.value
                    ? 'bg-violet-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative max-w-md w-full">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
              <FiSearch className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search leads by name, email, description..."
              className="w-full pl-10 pr-4 py-2.5 bg-slate-950/50 border border-slate-800 rounded-xl text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all"
            />
          </div>
        </div>

        {/* Leads Content Card */}
        <div className="bg-slate-900/30 rounded-2xl border border-slate-800/60 shadow-xl overflow-hidden">
          
          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center gap-4 text-slate-400">
              <svg className="animate-spin h-10 w-10 text-violet-500" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <p className="text-sm font-medium">Fetching leads from database...</p>
            </div>
          ) : leads.length === 0 ? (
            <div className="py-20 flex flex-col items-center justify-center text-center px-4">
              <div className="w-16 h-16 rounded-full bg-slate-800/30 border border-slate-700/30 flex items-center justify-center text-slate-500 mb-4">
                <FiDatabase className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-white mb-1">No Leads Found</h3>
              <p className="text-slate-400 text-sm max-w-sm">No leads match your current search queries or filter conditions.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950/40 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    <th className="py-4 px-6">Name / Date</th>
                    <th className="py-4 px-6">Email Address</th>
                    <th className="py-4 px-6">Budget</th>
                    <th className="py-4 px-6">Message / Requirements</th>
                    <th className="py-4 px-6 text-center">Status Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {leads.map((lead) => (
                    <tr key={lead._id} className="hover:bg-slate-900/20 transition-colors">
                      
                      {/* Name & Date */}
                      <td className="py-4 px-6">
                        <div className="font-semibold text-white text-sm">{lead.name}</div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          {new Date(lead.createdAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                          })}
                        </div>
                      </td>

                      {/* Email */}
                      <td className="py-4 px-6 text-sm text-slate-300 font-medium">{lead.email}</td>

                      {/* Budget */}
                      <td className="py-4 px-6">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-violet-500/10 text-violet-300 border border-violet-500/10">
                          {lead.budget}
                        </span>
                      </td>

                      {/* Message */}
                      <td className="py-4 px-6 text-sm text-slate-400 max-w-md">
                        <div className="line-clamp-2 hover:line-clamp-none transition-all duration-300 bg-slate-950/20 p-2 rounded-lg border border-slate-800/30">
                          {lead.message}
                        </div>
                      </td>

                      {/* Status Dropdown */}
                      <td className="py-4 px-6 text-center">
                        <div className="relative inline-block">
                          <select
                            value={lead.status}
                            onChange={(e) => handleStatusChange(lead._id, e.target.value)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold border focus:outline-none focus:ring-2 focus:ring-violet-500/20 appearance-none pr-8 cursor-pointer transition-all ${
                              lead.status === 'New'
                                ? 'bg-amber-500/10 text-amber-400 border-amber-500/20 focus:border-amber-400'
                                : lead.status === 'Contacted'
                                ? 'bg-sky-500/10 text-sky-400 border-sky-500/20 focus:border-sky-400'
                                : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 focus:border-emerald-400'
                            }`}
                          >
                            <option value="New" className="bg-slate-950 text-amber-400 font-bold">New</option>
                            <option value="Contacted" className="bg-slate-950 text-sky-400 font-bold">Contacted</option>
                            <option value="Closed" className="bg-slate-950 text-emerald-400 font-bold">Closed</option>
                          </select>
                          <div className={`absolute inset-y-0 right-2 flex items-center pointer-events-none ${
                            lead.status === 'New' ? 'text-amber-400' : lead.status === 'Contacted' ? 'text-sky-400' : 'text-emerald-400'
                          }`}>
                            <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 20 20">
                              <path d="M5.516 7.548c0.436-0.446 1.043-0.481 1.576 0l3.908 3.747 3.908-3.747c0.533-0.481 1.141-0.446 1.576 0 0.436 0.445 0.408 1.197 0 1.615l-4.695 4.502c-0.213 0.204-0.513 0.306-0.789 0.306s-0.576-0.102-0.789-0.306l-4.695-4.502c-0.408-0.418-0.436-1.17 0-1.615z" />
                            </svg>
                          </div>
                        </div>
                      </td>

                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination Controls */}
          {totalPages > 1 && !loading && (
            <div className="flex items-center justify-between border-t border-slate-800 bg-slate-950/20 px-6 py-4">
              <span className="text-xs text-slate-400">
                Page <span className="text-slate-200 font-semibold">{page}</span> of{' '}
                <span className="text-slate-200 font-semibold">{totalPages}</span>
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                  disabled={page === 1}
                  className="flex items-center justify-center p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-800 transition-all cursor-pointer"
                >
                  <FiChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setPage((prev) => Math.min(prev + 1, totalPages))}
                  disabled={page === totalPages}
                  className="flex items-center justify-center p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-800 transition-all cursor-pointer"
                >
                  <FiChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};

export default Dashboard;
