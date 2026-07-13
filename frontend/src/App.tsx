import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './hooks/useAuth';
import { ToastProvider } from './hooks/useToast';
import { Navbar } from './components/Navbar';
import { ProtectedRoute } from './components/ProtectedRoute';

// Import Pages
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { Dashboard } from './pages/Dashboard';
import { UploadModule } from './pages/UploadModule';
import { Processing } from './pages/Processing';
import { ResultsPage } from './pages/ResultsPage';
import { HistoryPage } from './pages/HistoryPage';
import { ProfilePage } from './pages/ProfilePage';
import { SavedNotes } from './pages/SavedNotes';
import { SettingsPage } from './pages/Settings';

function App() {
  return (
    <Router>
      <AuthProvider>
        <ToastProvider>
          <div className="min-h-screen flex flex-col font-sans transition-colors duration-300">
            <Navbar />
            
            <div className="flex-grow">
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                
                {/* Protected Dashboard Layout and Sub-Routes */}
                <Route 
                  path="/dashboard" 
                  element={
                    <ProtectedRoute>
                      <Dashboard />
                    </ProtectedRoute>
                  }
                >
                  <Route path="upload" element={<UploadModule />} />
                  <Route path="processing" element={<Processing />} />
                  <Route path="results/:id" element={<ResultsPage />} />
                  <Route path="history" element={<HistoryPage />} />
                  <Route path="profile" element={<ProfilePage />} />
                  <Route path="saved-notes" element={<SavedNotes />} />
                  <Route path="settings" element={<SettingsPage />} />
                </Route>
              </Routes>
            </div>
          </div>
        </ToastProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
