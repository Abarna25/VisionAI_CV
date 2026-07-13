import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useToast } from '../hooks/useToast';
import { Bookmark, ArrowRight } from 'lucide-react';

export const SavedNotes: React.FC = () => {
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
        <h1 className="text-3xl font-extrabold tracking-tight">Saved Study Notes</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Review your bookmarked lecture sheets and visual guides.</p>
      </div>

      {loading ? (
        <div className="flex flex-col gap-4">
          {[1, 2].map((n) => (
            <div key={n} className="h-16 w-full animate-pulse bg-gray-200/50 dark:bg-gray-800/30 rounded-2xl"></div>
          ))}
        </div>
      ) : bookmarkedList.length === 0 ? (
        <div className="glass-panel text-center py-16 border rounded-3xl flex flex-col items-center gap-4">
          <Bookmark className="w-14 h-14 text-gray-300 dark:text-gray-700" />
          <div>
            <h3 className="font-bold text-lg">No saved notes yet</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 max-w-md">Scan study sheets and click the bookmark ribbon on the results page to pin important notes here.</p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {bookmarkedList.map((item) => (
            <div
              key={item.id}
              onClick={() => navigate(`/dashboard/results/${item.id}`)}
              className="glass-card border border-gray-200/50 dark:border-gray-800/60 p-6 rounded-3xl hover:border-primary/20 dark:hover:border-primary/20 transition-all duration-200 flex flex-col justify-between gap-4 cursor-pointer hover:shadow-md"
            >
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center flex-shrink-0">
                  <Bookmark className="w-5 h-5 fill-amber-500/20" />
                </div>
                <div className="overflow-hidden">
                  <h4 className="font-bold text-sm sm:text-base text-gray-800 dark:text-gray-100 truncate">{item.filename}</h4>
                  <p className="text-xs text-gray-400 mt-1">Saved study deck</p>
                </div>
              </div>

              <div className="flex justify-between items-center border-t border-gray-100 dark:border-gray-800/80 pt-4 mt-2">
                <span className="text-xs text-gray-400">Scanned: {new Date(item.upload_time).toLocaleDateString()}</span>
                <span className="text-xs text-primary font-bold hover:underline flex items-center gap-1">
                  Open study pack <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
