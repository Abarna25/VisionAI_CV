import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import api from '../services/api';
import { useToast } from '../hooks/useToast';
import { 
  Mail, 
  Calendar, 
  Bookmark, 
  Award, 
  ArrowRight
} from 'lucide-react';

export const ProfilePage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();
  
  const [bookmarkedList, setBookmarkedList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookmarkedItems();
  }, []);

  const fetchBookmarkedItems = async () => {
    setLoading(true);
    try {
      const bookmarks = JSON.parse(localStorage.getItem('conceptvision_bookmarks') || '[]');
      if (bookmarks.length === 0) {
        setBookmarkedList([]);
        setLoading(false);
        return;
      }

      // Fetch history and filter for bookmarked ids
      const response = await api.get('/history');
      const allScans = response.data.history || [];
      const filtered = allScans.filter((item: any) => bookmarks.includes(item.id));
      setBookmarkedList(filtered);

    } catch (error) {
      console.error(error);
      showToast("Could not load bookmarked notes.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-8 max-w-4xl mx-auto w-full">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Student Profile</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Manage your academic credentials and review study logs.</p>
      </div>

      {user && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
          
          {/* User Profile Card */}
          <div className="md:col-span-1 glass-card border rounded-3xl p-6 flex flex-col items-center text-center gap-4 shadow-sm">
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-primary to-accent text-white flex items-center justify-center font-extrabold text-3xl shadow-md">
              {user.name.charAt(0).toUpperCase()}
            </div>
            
            <div>
              <h2 className="text-xl font-bold">{user.name}</h2>
              <span className="px-3 py-1 bg-primary/10 text-primary text-xs font-bold rounded-full mt-1.5 inline-block">
                ConceptVision Student
              </span>
            </div>

            <div className="w-full border-t border-gray-100 dark:border-gray-800 pt-4 flex flex-col gap-3 text-left">
              <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-300">
                <Mail className="w-4 h-4 text-gray-400" />
                <span className="truncate">{user.email}</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-300">
                <Calendar className="w-4 h-4 text-gray-400" />
                <span>Joined {new Date(user.created_at || Date.now()).toLocaleDateString()}</span>
              </div>
            </div>
          </div>

          {/* Bookmarks and saved guide cards */}
          <div className="md:col-span-2 flex flex-col gap-6">
            <div className="glass-panel border rounded-3xl p-6 shadow-sm flex flex-col gap-5">
              <h3 className="font-bold text-lg flex items-center gap-2 border-b border-gray-100 dark:border-gray-800 pb-3">
                <Bookmark className="w-5 h-5 text-amber-500 fill-amber-500" /> Bookmarked Notes & Guides
              </h3>

              {loading ? (
                <div className="flex flex-col gap-3">
                  {[1, 2].map((n) => (
                    <div key={n} className="h-16 w-full animate-pulse bg-gray-200/50 dark:bg-gray-800/30 rounded-2xl"></div>
                  ))}
                </div>
              ) : bookmarkedList.length === 0 ? (
                <div className="text-center py-8 text-gray-400 flex flex-col items-center gap-2">
                  <Bookmark className="w-8 h-8 text-gray-300 dark:text-gray-700" />
                  <p className="text-sm font-semibold">No saved notes yet</p>
                  <p className="text-xs max-w-xs">Scan notes and hit the bookmark icon in the results page to pin critical modules here.</p>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {bookmarkedList.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => navigate(`/dashboard/results/${item.id}`)}
                      className="p-4 bg-white/40 hover:bg-white/80 dark:bg-gray-900/10 dark:hover:bg-gray-900/40 border border-gray-100 dark:border-gray-800/60 rounded-2xl flex items-center justify-between cursor-pointer transition-all duration-200"
                    >
                      <div className="flex items-center gap-3 overflow-hidden">
                        <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center flex-shrink-0">
                          <Bookmark className="w-4.5 h-4.5 fill-amber-500/20" />
                        </div>
                        <h4 className="font-bold text-sm truncate max-w-sm sm:max-w-md">{item.filename}</h4>
                      </div>
                      
                      <button
                        onClick={() => navigate(`/dashboard/results/${item.id}`)}
                        className="text-primary hover:text-primary-dark p-1"
                        aria-label="View bookmark"
                      >
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Achievements/Statistics card */}
            <div className="glass-panel border rounded-3xl p-6 shadow-sm flex flex-col gap-3">
              <h3 className="font-bold text-lg flex items-center gap-2 border-b border-gray-100 dark:border-gray-800 pb-3">
                <Award className="w-5 h-5 text-primary" /> Study Milestones
              </h3>
              
              <div className="grid grid-cols-2 gap-4 mt-2">
                <div className="p-4 bg-gray-50/50 dark:bg-gray-900/10 rounded-2xl border border-gray-100 dark:border-gray-800 text-center">
                  <span className="text-3xl font-extrabold text-primary">Lv 3</span>
                  <p className="text-xs font-semibold text-gray-500 mt-1">Study Level</p>
                </div>
                <div className="p-4 bg-gray-50/50 dark:bg-gray-900/10 rounded-2xl border border-gray-100 dark:border-gray-800 text-center">
                  <span className="text-3xl font-extrabold text-emerald-500">85%</span>
                  <p className="text-xs font-semibold text-gray-500 mt-1">Quiz Mastery</p>
                </div>
              </div>
            </div>

          </div>

        </div>
      )}
    </div>
  );
};
