import React, { useState } from 'react';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { FiUser, FiMail, FiDollarSign, FiMessageSquare, FiSend } from 'react-icons/fi';

const LeadForm = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    budget: '',
    message: ''
  });
  
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const budgetOptions = [
    { value: 'Under $5k', label: 'Under $5k' },
    { value: '$5k - $10k', label: '$5k - $10k' },
    { value: '$10k - $25k', label: '$10k - $25k' },
    { value: '$25k+', label: '$25k+' }
  ];

  const validateForm = () => {
    const tempErrors = {};
    if (!formData.name.trim()) {
      tempErrors.name = 'Full Name is required';
    } else if (formData.name.trim().length < 2) {
      tempErrors.name = 'Name must be at least 2 characters';
    } else if (formData.name.trim().length > 100) {
      tempErrors.name = 'Name must be under 100 characters';
    }

    const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
    if (!formData.email.trim()) {
      tempErrors.email = 'Email is required';
    } else if (!emailRegex.test(formData.email.trim())) {
      tempErrors.email = 'Please enter a valid email address';
    }

    if (!formData.budget) {
      tempErrors.budget = 'Please select a budget range';
    }

    if (!formData.message.trim()) {
      tempErrors.message = 'Message is required';
    } else if (formData.message.trim().length < 10) {
      tempErrors.message = 'Message must be at least 10 characters';
    } else if (formData.message.trim().length > 1000) {
      tempErrors.message = 'Message must not exceed 1000 characters';
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      toast.error('Please correct the errors in the form.');
      return;
    }

    setLoading(true);
    try {
      const response = await api.post('/leads', formData);
      if (response.data && response.data.success) {
        toast.success(response.data.message || 'Lead submitted successfully!');
        setFormData({ name: '', email: '', budget: '', message: '' });
        setErrors({});
      } else {
        toast.error(response.data.message || 'Failed to submit lead.');
      }
    } catch (error) {
      const errMsg = error.response?.data?.message || 'Server error. Please try again later.';
      toast.error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-lg mx-auto bg-slate-900/60 backdrop-blur-md rounded-2xl border border-slate-800 p-6 md:p-8 shadow-2xl">
      <h3 className="text-2xl font-bold text-white mb-2 text-center">Capture Your Lead</h3>
      <p className="text-slate-400 text-sm mb-6 text-center">Enter your project requirements, and we'll get back to you within 24 hours.</p>
      
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Name */}
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-slate-300 mb-1.5">
            Full Name
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
              <FiUser className="w-5 h-5" />
            </div>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              disabled={loading}
              placeholder="John Doe"
              className={`w-full pl-10 pr-4 py-2.5 bg-slate-950/50 border rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20 transition-all ${
                errors.name ? 'border-rose-500 focus:border-rose-500' : 'border-slate-800 focus:border-violet-500'
              }`}
            />
          </div>
          {errors.name && <p className="mt-1 text-xs text-rose-400">{errors.name}</p>}
        </div>

        {/* Email */}
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-slate-300 mb-1.5">
            Email Address
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
              <FiMail className="w-5 h-5" />
            </div>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              disabled={loading}
              placeholder="john@example.com"
              className={`w-full pl-10 pr-4 py-2.5 bg-slate-950/50 border rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20 transition-all ${
                errors.email ? 'border-rose-500 focus:border-rose-500' : 'border-slate-800 focus:border-violet-500'
              }`}
            />
          </div>
          {errors.email && <p className="mt-1 text-xs text-rose-400">{errors.email}</p>}
        </div>

        {/* Budget */}
        <div>
          <label htmlFor="budget" className="block text-sm font-medium text-slate-300 mb-1.5">
            Project Budget Range
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
              <FiDollarSign className="w-5 h-5" />
            </div>
            <select
              id="budget"
              name="budget"
              value={formData.budget}
              onChange={handleChange}
              disabled={loading}
              className={`w-full pl-10 pr-4 py-2.5 bg-slate-950/50 border rounded-xl text-slate-100 appearance-none focus:outline-none focus:ring-2 focus:ring-violet-500/20 transition-all ${
                errors.budget ? 'border-rose-500 focus:border-rose-500' : 'border-slate-800 focus:border-violet-500'
              }`}
            >
              <option value="" disabled>Select Budget Range</option>
              {budgetOptions.map((opt) => (
                <option key={opt.value} value={opt.value} className="bg-slate-950 text-slate-200">
                  {opt.label}
                </option>
              ))}
            </select>
            <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-400">
              <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                <path d="M5.516 7.548c0.436-0.446 1.043-0.481 1.576 0l3.908 3.747 3.908-3.747c0.533-0.481 1.141-0.446 1.576 0 0.436 0.445 0.408 1.197 0 1.615l-4.695 4.502c-0.213 0.204-0.513 0.306-0.789 0.306s-0.576-0.102-0.789-0.306l-4.695-4.502c-0.408-0.418-0.436-1.17 0-1.615z" />
              </svg>
            </div>
          </div>
          {errors.budget && <p className="mt-1 text-xs text-rose-400">{errors.budget}</p>}
        </div>

        {/* Message */}
        <div>
          <label htmlFor="message" className="block text-sm font-medium text-slate-300 mb-1.5">
            Project Description
          </label>
          <div className="relative">
            <div className="absolute top-3 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
              <FiMessageSquare className="w-5 h-5" />
            </div>
            <textarea
              id="message"
              name="message"
              value={formData.message}
              onChange={handleChange}
              disabled={loading}
              rows={4}
              placeholder="Tell us details about your project or requests..."
              className={`w-full pl-10 pr-4 py-2.5 bg-slate-950/50 border rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/20 transition-all resize-none ${
                errors.message ? 'border-rose-500 focus:border-rose-500' : 'border-slate-800 focus:border-violet-500'
              }`}
            />
          </div>
          {errors.message && <p className="mt-1 text-xs text-rose-400">{errors.message}</p>}
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold py-3 px-6 rounded-xl shadow-lg hover:shadow-violet-500/20 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 focus:ring-offset-slate-950 transition-all active:scale-98 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <span>Submitting...</span>
            </>
          ) : (
            <>
              <FiSend className="w-4 h-4" />
              <span>Submit Request</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default LeadForm;
