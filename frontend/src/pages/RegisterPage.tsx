import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { User, Mail, Lock, Eye, EyeOff, Brain, UserPlus } from 'lucide-react';

export const RegisterPage: React.FC = () => {
  const { register: registerUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      name: '',
      email: '',
      password: ''
    }
  });

  const onSubmit = async (data: any) => {
    setLoading(true);
    try {
      await registerUser(data.name, data.email, data.password);
      showToast("Account created successfully! Please log in.", "success");
      navigate('/login');
    } catch (err: any) {
      console.error(err);
      const msg = err.response?.data?.detail || "Registration failed. Email might already be taken.";
      showToast(msg, "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center px-6 relative py-12">
      {/* Decorative Orbs */}
      <div className="absolute top-1/4 right-1/3 w-72 h-72 bg-primary/10 rounded-full blur-[80px] -z-10 animate-pulse"></div>
      <div className="absolute bottom-1/4 left-1/3 w-72 h-72 bg-accent/10 rounded-full blur-[80px] -z-10"></div>

      <div className="w-full max-w-md glass-card p-8 rounded-3xl border shadow-xl flex flex-col gap-6 relative overflow-hidden">
        
        {/* Header */}
        <div className="flex flex-col items-center gap-2 text-center">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-primary to-accent flex items-center justify-center text-white shadow-md">
            <Brain className="w-7 h-7" />
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight mt-2">Create your account</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">Scan and explain your studies with generative AI</p>
        </div>

        {/* Register Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          
          {/* Name input */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider pl-1">Full Name</label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="John Doe"
                className={`w-full pl-11 pr-4 py-3 rounded-xl border bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm outline-none transition-all duration-200 text-sm ${
                  errors.name 
                    ? 'border-rose-500 focus:border-rose-500 focus:ring-1 focus:ring-rose-500' 
                    : 'border-gray-200 dark:border-gray-800 focus:border-primary focus:ring-1 focus:ring-primary'
                }`}
                {...register('name', { 
                  required: 'Full name is required',
                  minLength: { value: 2, message: 'Name must be at least 2 characters' }
                })}
              />
            </div>
            {errors.name && (
              <span className="text-xs text-rose-500 pl-1">{errors.name.message}</span>
            )}
          </div>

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
            <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider pl-1">Password</label>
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

          {/* Register Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 mt-2 bg-primary hover:bg-primary-dark text-white rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-primary/20 transition-all duration-200 disabled:opacity-50"
          >
            {loading ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <>
                <UserPlus className="w-4 h-4" /> Register
              </>
            )}
          </button>
        </form>

        {/* Footer info */}
        <div className="text-center text-sm border-t border-gray-100 dark:border-gray-800/80 pt-4 mt-2">
          <span className="text-gray-500 dark:text-gray-400">Already have an account? </span>
          <Link to="/login" className="text-primary hover:underline font-semibold">Sign in</Link>
        </div>

      </div>
    </div>
  );
};
