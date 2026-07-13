import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { LogIn, Mail, Lock, Eye, EyeOff, Brain } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      email: '',
      password: ''
    }
  });

  const onSubmit = async (data: any) => {
    setLoading(true);
    try {
      await login(data.email, data.password);
      showToast("Welcome back! Login successful.", "success");
      navigate('/dashboard');
    } catch (err: any) {
      console.error(err);
      const msg = err.response?.data?.detail || "Invalid login credentials. Please check your email/password.";
      showToast(msg, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center px-6 relative py-12">
      {/* Decorative Orbs */}
      <div className="absolute top-1/4 left-1/3 w-72 h-72 bg-primary/10 rounded-full blur-[80px] -z-10 animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/3 w-72 h-72 bg-accent/10 rounded-full blur-[80px] -z-10"></div>

      <div className="w-full max-w-md glass-card p-8 rounded-3xl border shadow-xl flex flex-col gap-6 relative overflow-hidden">
        
        {/* Header logo/tagline */}
        <div className="flex flex-col items-center gap-2 text-center">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-primary to-accent flex items-center justify-center text-white shadow-md">
            <Brain className="w-7 h-7" />
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight mt-2">Log in to ConceptVision</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">Access your smart visual learning dashboard</p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          
          {/* Email input */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider pl-1">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="email"
                placeholder="you@example.com"
                className={`w-full pl-11 pr-4 py-3 rounded-xl border bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm outline-none transition-all duration-200 text-sm ${
                  errors.email 
                    ? 'border-rose-500 focus:border-rose-500 focus:ring-1 focus:ring-rose-500' 
                    : 'border-gray-200 dark:border-gray-800 focus:border-primary focus:ring-1 focus:ring-primary'
                }`}
                {...register('email', { 
                  required: 'Email address is required',
                  pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Invalid email address' }
                })}
              />
            </div>
            {errors.email && (
              <span className="text-xs text-rose-500 pl-1">{errors.email.message}</span>
            )}
          </div>

          {/* Password Input */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between px-1">
              <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Password</label>
            </div>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                className={`w-full pl-11 pr-11 py-3 rounded-xl border bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm outline-none transition-all duration-200 text-sm ${
                  errors.password 
                    ? 'border-rose-500 focus:border-rose-500 focus:ring-1 focus:ring-rose-500' 
                    : 'border-gray-200 dark:border-gray-800 focus:border-primary focus:ring-1 focus:ring-primary'
                }`}
                {...register('password', { 
                  required: 'Password is required',
                  minLength: { value: 6, message: 'Password must be at least 6 characters' }
                })}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.password && (
              <span className="text-xs text-rose-500 pl-1">{errors.password.message}</span>
            )}
          </div>

          {/* Login Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 mt-2 bg-primary hover:bg-primary-dark text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-primary/20 transition-all duration-200 disabled:opacity-50"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <>
                <LogIn className="w-4 h-4" /> Sign In
              </>
            )}
          </button>
        </form>

        {/* Footer info */}
        <div className="text-center text-sm border-t border-gray-100 dark:border-gray-800/80 pt-4 mt-2">
          <span className="text-gray-500 dark:text-gray-400">Don't have an account? </span>
          <Link to="/register" className="text-primary hover:underline font-semibold">Sign up free</Link>
        </div>

      </div>
    </div>
  );
};
