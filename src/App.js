import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, Navigate } from 'react-router-dom';
import { auth } from './services/firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';

// Components
import IssueFeed from './components/IssueFeed';
import ReportIssue from './components/ReportIssue';
import IssueDetail from './components/IssueDetail';
import Auth from './components/Auth';
import UserProfile from './components/UserProfile';
import AuthorityDashboard from './components/AuthorityDashboard';
import VerifyCode from './components/VerifyCode';

import './App.css';

// Helper component to handle logout from within the Router context
function NavBar({ currentUser }) {
  const navigate = useNavigate();
  const [showLogout, setShowLogout] = useState(false);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/login');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const toggleLogoutMenu = () => setShowLogout(!showLogout);

  if (!currentUser) return null;

  return (
    <nav className="bg-white/90 backdrop-blur-sm shadow-md sticky top-0 z-50 border-b border-winter-secondary">
      <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 md:gap-0">
        <Link to="/" className="text-2xl font-bold">
          <span className="text-winter-primary">🏙️ FixMyCity</span>
          <span className="text-winter-deep">bangalore</span>
        </Link>

        <div className="flex flex-wrap items-center gap-3">
          <Link to="/" className="text-winter-deep hover:text-winter-primary font-medium transition">
            📰 Feed
          </Link>
          <Link to="/report" className="text-winter-deep hover:text-winter-primary font-medium transition">
            📝 Report
          </Link>
          {/* 🗺️ Map link REMOVED */}
          <Link to="/profile" className="text-winter-deep hover:text-winter-primary font-medium transition">
            👤 Profile
          </Link>
          {currentUser.email === 'fixmycity2@gmail.com' && (
            <Link to="/authority" className="text-winter-deep hover:text-winter-primary font-medium transition">
              👨‍💼 Authority
            </Link>
          )}

          {/* Avatar with logout on click */}
          <div className="relative">
            <div
              className="w-10 h-10 rounded-full bg-winter-primary text-white flex items-center justify-center cursor-pointer hover:bg-winter-deep transition"
              onClick={toggleLogoutMenu}
            >
              {currentUser.photoURL ? (
                <img src={currentUser.photoURL} alt="User" className="w-full h-full rounded-full object-cover" />
              ) : (
                <span className="font-bold">{currentUser.email?.charAt(0).toUpperCase()}</span>
              )}
            </div>
            {showLogout && (
              <div className="absolute right-0 mt-2 w-40 bg-white rounded-md shadow-lg z-10 border border-winter-secondary">
                <button
                  onClick={handleLogout}
                  className="block w-full text-left px-4 py-2 text-sm text-winter-deep hover:bg-winter-light rounded-md"
                >
                  🚪 Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-winter-light">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-winter-deep mb-4">FixMyCity</h1>
          <p className="text-winter-primary">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen bg-winter-light">
        <NavBar currentUser={currentUser} />

        <Routes>
          <Route path="/login" element={currentUser ? <IssueFeed /> : <Auth onAuthSuccess={() => {}} />} />
          <Route path="/" element={currentUser ? <IssueFeed /> : <Auth onAuthSuccess={() => {}} />} />
          <Route path="/report" element={currentUser ? <ReportIssue /> : <Auth onAuthSuccess={() => {}} />} />
          <Route path="/issue/:issueId" element={currentUser ? <IssueDetail /> : <Auth onAuthSuccess={() => {}} />} />
          <Route path="/profile" element={currentUser ? <UserProfile /> : <Auth onAuthSuccess={() => {}} />} />
          <Route path="/verify" element={<VerifyCode />} />
          <Route
            path="/authority"
            element={
              currentUser && currentUser.email === 'fixmycity2@gmail.com' ? (
                <AuthorityDashboard />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;