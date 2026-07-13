import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Sun, Moon, Menu, X, Brain } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark' || 
      (!localStorage.getItem('theme') && window.matchMedia('(prefers-color-scheme: dark)').matches);
  });

  useEffect(() => {
    const root = window.document.documentElement;
    const body = window.document.body;
    if (darkMode) {
      root.classList.add('dark');
      body.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      root.classList.remove('dark');
      body.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  return (
    <nav className="glass-panel sticky top-0 z-40 px-6 py-4 shadow-sm border-b transition-all duration-300">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 font-bold text-xl tracking-tight">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-accent flex items-center justify-center text-white shadow-md">
            <Brain className="w-6 h-6" />
          </div>
          <span className="gradient-text font-extrabold text-2xl">ConceptVision AI</span>
        </Link>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center gap-8 font-medium">
          <Link to="/" className={`transition-colors ${isActive('/') ? 'text-primary font-semibold' : 'text-gray-600 hover:text-primary dark:text-gray-300 dark:hover:text-primary'}`}>
            Home
          </Link>
          <a href="#features" className="text-gray-600 hover:text-primary dark:text-gray-300 dark:hover:text-primary transition-colors">
            Features
          </a>
          <Link to="/dashboard" className={`transition-colors ${isActive('/dashboard') ? 'text-primary font-semibold' : 'text-gray-600 hover:text-primary dark:text-gray-300 dark:hover:text-primary'}`}>
            Dashboard
          </Link>
          <a href="#about" className="text-gray-600 hover:text-primary dark:text-gray-300 dark:hover:text-primary transition-colors">
            About
          </a>
          <a href="#contact" className="text-gray-600 hover:text-primary dark:text-gray-300 dark:hover:text-primary transition-colors">
            Contact
          </a>
        </div>

        {/* Buttons & Theme Toggle */}
        <div className="hidden md:flex items-center gap-4">
          <button
            onClick={toggleDarkMode}
            className="p-2.5 rounded-xl border border-gray-200 dark:border-gray-800 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 dark:text-gray-400 transition-all duration-200"
            aria-label="Toggle dark mode"
          >
            {darkMode ? <Sun className="w-5 h-5 text-amber-500" /> : <Moon className="w-5 h-5" />}
          </button>

          {user ? (
            <div className="flex items-center gap-4">
              <Link to="/dashboard" className="px-5 py-2.5 rounded-xl bg-primary text-white hover:bg-primary-dark transition-all duration-200 font-semibold shadow-md shadow-primary/20">
                Dashboard
              </Link>
              <button onClick={handleLogout} className="px-5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors font-medium">
                Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link to="/login" className="px-5 py-2.5 rounded-xl text-gray-700 hover:text-primary dark:text-gray-200 font-medium transition-colors">
                Login
              </Link>
              <Link to="/register" className="px-5 py-2.5 rounded-xl bg-primary text-white hover:bg-primary-dark transition-all duration-200 font-semibold shadow-md shadow-primary/20">
                Get Started
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Toggle */}
        <div className="flex md:hidden items-center gap-2">
          <button
            onClick={toggleDarkMode}
            className="p-2 rounded-xl text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            {darkMode ? <Sun className="w-5 h-5 text-amber-500" /> : <Moon className="w-5 h-5" />}
          </button>
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="p-2 rounded-xl text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {isOpen && (
        <div className="md:hidden mt-4 pt-4 border-t border-gray-100 dark:border-gray-800 flex flex-col gap-4">
          <Link to="/" onClick={() => setIsOpen(false)} className="text-gray-600 dark:text-gray-300 py-2 hover:text-primary">Home</Link>
          <a href="#features" onClick={() => setIsOpen(false)} className="text-gray-600 dark:text-gray-300 py-2 hover:text-primary">Features</a>
          <Link to="/dashboard" onClick={() => setIsOpen(false)} className="text-gray-600 dark:text-gray-300 py-2 hover:text-primary">Dashboard</Link>
          <a href="#about" onClick={() => setIsOpen(false)} className="text-gray-600 dark:text-gray-300 py-2 hover:text-primary">About</a>
          <a href="#contact" onClick={() => setIsOpen(false)} className="text-gray-600 dark:text-gray-300 py-2 hover:text-primary">Contact</a>
          
          <div className="pt-2 border-t border-gray-100 dark:border-gray-800 flex flex-col gap-2">
            {user ? (
              <>
                <Link to="/dashboard" onClick={() => setIsOpen(false)} className="w-full text-center py-3 bg-primary text-white rounded-xl font-semibold">Dashboard</Link>
                <button onClick={() => { handleLogout(); setIsOpen(false); }} className="w-full text-center py-3 border border-gray-200 dark:border-gray-800 rounded-xl font-medium">Logout</button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setIsOpen(false)} className="w-full text-center py-3 border border-gray-200 dark:border-gray-800 rounded-xl font-medium">Login</Link>
                <Link to="/register" onClick={() => setIsOpen(false)} className="w-full text-center py-3 bg-primary text-white rounded-xl font-semibold">Get Started</Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};
