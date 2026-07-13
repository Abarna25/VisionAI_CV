import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useToast } from '../hooks/useToast';
import { 
  Scan, 
  Trash2, 
  Calendar, 
  Clock, 
  BookOpen,
  Eye
} from 'lucide-react';

export const HistoryPage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const response = await api.get('/history');
      setHistory(response.data.history || []);
    } catch (error) {
      console.error(error);
      showToast("Failed to load study history list.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm("Are you sure you want to permanently delete this study guide?")) return;

    try {
      await api.delete(`/history/${id}`);
      showToast("Study record deleted.", "success");
      fetchHistory();
    } catch (error) {
      showToast("Failed to delete record.", "error");
    }
  };

  return (
    <div className="flex flex-col gap-8 max-w-4xl mx-auto w-full">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Study History Library</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Access all your previously scanned study materials and quiz packages.</p>
      </div>

      {loading ? (
        <div className="flex flex-col gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-20 w-full animate-pulse bg-gray-200/50 dark:bg-gray-800/30 rounded-2xl"></div>
          ))}
        </div>
      ) : history.length === 0 ? (
        <div className="glass-panel text-center py-16 border rounded-3xl flex flex-col items-center gap-4">
          <BookOpen className="w-14 h-14 text-gray-300 dark:text-gray-700" />
          <div>
            <h3 className="font-bold text-lg">No scanned notes found</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 max-w-md">Once you upload text pages, mathematical formulations, or labs, they will appear here as reference decks.</p>
          </div>
          <button
            onClick={() => navigate('/dashboard/upload')}
            className="px-6 py-3 bg-primary text-white hover:bg-primary-dark rounded-xl font-bold transition-all duration-200 shadow-md shadow-primary/10 mt-2"
          >
            Scan First Topic
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {history.map((item) => (
            <div
              key={item.id}
              onClick={() => navigate(`/dashboard/results/${item.id}`)}
              className="group p-5 bg-white/40 hover:bg-white/80 dark:bg-gray-900/10 dark:hover:bg-gray-900/40 border border-gray-200/50 dark:border-gray-800/60 rounded-3xl flex items-center justify-between cursor-pointer transition-all duration-200 shadow-sm"
            >
              <div className="flex items-center gap-4 overflow-hidden">
                <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform duration-200">
                  <Scan className="w-6 h-6" />
                </div>
                <div className="overflow-hidden">
                  <h4 className="font-bold text-sm sm:text-base text-gray-800 dark:text-gray-100 truncate max-w-xs md:max-w-xl">
                    {item.filename}
                  </h4>
                  <p className="text-xs text-gray-400 mt-1.5 flex items-center gap-4">
                    <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> {new Date(item.upload_time).toLocaleDateString()}</span>
                    <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {new Date(item.upload_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => navigate(`/dashboard/results/${item.id}`)}
                  className="p-2.5 text-gray-400 hover:text-primary hover:bg-primary/10 rounded-xl transition-all duration-200"
                  title="Open Study Guide"
                >
                  <Eye className="w-4.5 h-4.5" />
                </button>
                <button
                  onClick={(e) => handleDelete(item.id, e)}
                  className="p-2.5 text-gray-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-xl transition-all duration-200"
                  title="Delete Study Guide"
                >
                  <Trash2 className="w-4.5 h-4.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
