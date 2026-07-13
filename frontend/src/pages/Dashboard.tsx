import React, { useState, useEffect } from 'react';
import { useLocation, Outlet, Link, useNavigate } from 'react-router-dom';
import { Sidebar } from '../components/Sidebar';
import api from '../services/api';
import { useToast } from '../hooks/useToast';
import { 
  Scan, 
  BookOpen, 
  HelpCircle, 
  Bookmark, 
  ArrowRight,
  TrendingUp,
  Clock,
  Trash2,
  Calendar,
  Upload
} from 'lucide-react';

export const Dashboard: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const isIndex = location.pathname === '/dashboard';

  useEffect(() => {
    if (isIndex) {
      fetchHistory();
    }
  }, [isIndex]);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const response = await api.get('/history');
      setHistory(response.data.history || []);
    } catch (error) {
      console.error("Error fetching history", error);
      showToast("Could not load recent uploads.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm("Are you sure you want to delete this study record?")) return;

    try {
      await api.delete(`/history/${id}`);
      showToast("Study record deleted successfully.", "success");
      fetchHistory();
    } catch (error) {
      showToast("Failed to delete record.", "error");
    }
  };

  // Mock Stats for premium dashboard representation
  const stats = [
    { name: 'Total Study Scans', value: history.length, change: '+12% this week', icon: Scan, color: 'text-blue-500 bg-blue-500/10' },
    { name: 'Generated Quizzes', value: Math.max(0, history.length - 1) * 3 + 2, change: 'Avg Score: 85%', icon: HelpCircle, color: 'text-amber-500 bg-amber-500/10' },
    { name: 'Flashcards Mastered', value: history.length * 5, change: '100% completion', icon: BookOpen, color: 'text-emerald-500 bg-emerald-500/10' },
    { name: 'Saved Bookmarks', value: Math.max(0, Math.floor(history.length / 2)), change: 'Synced to profile', icon: Bookmark, color: 'text-purple-500 bg-purple-500/10' }
  ];

  return (
    <div className="min-h-[calc(100vh-80px)] flex bg-gray-50/30 dark:bg-gray-950/20">
      <Sidebar />

      <main className="flex-grow p-6 md:p-8 overflow-y-auto max-w-7xl">
        {isIndex ? (
          <div className="flex flex-col gap-8">
            
            {/* Header section */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h1 className="text-3xl font-extrabold tracking-tight">Dashboard Overview</h1>
                <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Review your scanned educational materials and study milestones.</p>
              </div>
              <Link to="/dashboard/upload" className="px-5 py-3 bg-primary hover:bg-primary-dark text-white rounded-xl font-bold flex items-center gap-2 shadow-md shadow-primary/20 transition-all duration-200">
                <Upload className="w-4 h-4" /> Scan New Content
              </Link>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {stats.map((stat) => {
                const Icon = stat.icon;
                return (
                  <div key={stat.name} className="glass-card p-6 rounded-2xl border flex items-center justify-between shadow-sm">
                    <div className="flex flex-col gap-2">
                      <span className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">{stat.name}</span>
                      <span className="text-3xl font-extrabold">{stat.value}</span>
                      <span className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1 mt-1">
                        <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
                        {stat.change}
                      </span>
                    </div>
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.color}`}>
                      <Icon className="w-6 h-6" />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Recent Uploads List */}
            <div className="glass-panel rounded-2xl border p-6 flex flex-col gap-6">
              <div className="flex justify-between items-center border-b border-gray-100 dark:border-gray-800/80 pb-4">
                <h3 className="text-lg font-bold">Recent Scanned Notes</h3>
                <Link to="/dashboard/history" className="text-sm text-primary hover:underline font-semibold flex items-center gap-1">
                  View all history <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {loading ? (
                <div className="flex flex-col gap-3">
                  {[1, 2, 3].map((n) => (
                    <div key={n} className="h-16 w-full animate-pulse bg-gray-200/50 dark:bg-gray-800/30 rounded-xl"></div>
                  ))}
                </div>
              ) : history.length === 0 ? (
                <div className="text-center py-12 border-2 border-dashed border-gray-200 dark:border-gray-800/80 rounded-2xl flex flex-col items-center gap-4">
                  <Scan className="w-12 h-12 text-gray-400" />
                  <div>
                    <h4 className="font-bold text-base">No scans yet</h4>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 max-w-sm">Upload an image or textbook page to generate custom quizzes, flashcards, summaries, and explanation packages.</p>
                  </div>
                  <Link to="/dashboard/upload" className="px-5 py-2.5 bg-primary/10 hover:bg-primary/20 text-primary rounded-xl font-bold transition-all duration-200 mt-2">
                    Start Scanning
                  </Link>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {history.slice(0, 5).map((item) => (
                    <div
                      key={item.id}
                      onClick={() => navigate(`/dashboard/results/${item.id}`)}
                      className="group p-4 bg-white/40 hover:bg-white/80 dark:bg-gray-900/10 dark:hover:bg-gray-900/40 border border-gray-100 dark:border-gray-800/60 hover:border-primary/20 dark:hover:border-primary/20 rounded-2xl flex items-center justify-between cursor-pointer transition-all duration-200 shadow-sm"
                    >
                      <div className="flex items-center gap-4 overflow-hidden">
                        <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-200">
                          <Scan className="w-5 h-5" />
                        </div>
                        <div className="overflow-hidden">
                          <h4 className="font-bold text-sm truncate max-w-xs md:max-w-md">{item.filename}</h4>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 flex items-center gap-3">
                            <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {new Date(item.upload_time).toLocaleDateString()}</span>
                            <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {new Date(item.upload_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <span className="hidden sm:inline-flex items-center gap-1 px-3 py-1 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 text-xs font-semibold rounded-lg">
                          Study Package Ready
                        </span>
                        <button
                          onClick={(e) => handleDelete(item.id, e)}
                          className="p-2 text-gray-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-xl transition-all duration-200"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        ) : (
          <Outlet />
        )}
      </main>
    </div>
  );
};
