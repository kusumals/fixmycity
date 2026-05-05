import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  doc,
  getDoc,
  collection,
  query,
  where,
  onSnapshot,
} from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { db, auth } from '../services/firebase';

const BADGE_INFO = {
  'First Report': { emoji: '🎖️', description: 'Made your first report' },
  '10 Reports': { emoji: '⭐', description: 'Reported 10 issues' },
  'Problem Solver': { emoji: '🏆', description: 'Had an issue resolved' },
  'Community Star': { emoji: '✨', description: 'Received 50 upvotes' },
};

const CATEGORY_EMOJIS = {
  road: '🛣️',
  water: '💧',
  garbage: '🗑️',
  electricity: '💡',
  other: '📍',
};

export default function UserProfile() {
  const navigate = useNavigate();
  const [userProfile, setUserProfile] = useState(null);
  const [userIssues, setUserIssues] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth.currentUser) {
      navigate('/login');
      return;
    }

    const fetchUserProfileAndIssues = async () => {
      try {
        const userDocRef = doc(db, 'users', auth.currentUser.uid);
        const userDocSnap = await getDoc(userDocRef);

        let profileData;
        if (userDocSnap.exists()) {
          profileData = userDocSnap.data();
        } else {
          profileData = {
            displayName: auth.currentUser.displayName || auth.currentUser.email.split('@')[0],
            email: auth.currentUser.email,
            points: 0,
            totalReports: 0,
            badges: [],
            createdAt: { seconds: Date.now() / 1000 },
          };
        }
        setUserProfile(profileData);

        const q = query(
          collection(db, 'issues'),
          where('userId', '==', auth.currentUser.uid)
        );
        const unsubscribe = onSnapshot(q, (snapshot) => {
          const issues = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
          }));
          setUserIssues(issues);
          setLoading(false);
        });

        return () => unsubscribe();
      } catch (error) {
        console.error('Error fetching user profile:', error);
        setUserProfile({
          displayName: auth.currentUser.displayName || auth.currentUser.email.split('@')[0],
          email: auth.currentUser.email,
          points: 0,
          totalReports: 0,
          badges: [],
          createdAt: { seconds: Date.now() / 1000 },
        });
        setLoading(false);
      }
    };

    fetchUserProfileAndIssues();
  }, [navigate]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/login');
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  if (loading || !userProfile) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#B8E3E9' }}>
        <p className="text-gray-700">Loading profile...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8 px-4" style={{ backgroundColor: '#B8E3E9' }}>
      <div className="max-w-4xl mx-auto">
        {/* Logout button */}
        <div className="flex justify-end mb-6">
          <button
            onClick={handleLogout}
            className="px-6 py-2 rounded-lg font-medium transition hover:opacity-90"
            style={{ backgroundColor: '#4F7C82', color: 'white' }}
          >
            Logout
          </button>
        </div>

        {/* Profile Card */}
        <div className="rounded-lg shadow-lg p-8 mb-8" style={{ backgroundColor: '#93B1B5' }}>
          <div className="flex flex-col md:flex-row items-start justify-between gap-4">
            <div>
              <h2 className="text-3xl font-bold text-gray-800 mb-2">
                {userProfile.displayName || 'User'}
              </h2>
              <p className="text-gray-700 mb-2">{userProfile.email}</p>
              <p className="text-gray-600 text-sm">
                Joined on{' '}
                {userProfile.createdAt
                  ? new Date(userProfile.createdAt.seconds * 1000).toLocaleDateString()
                  : 'Unknown date'}
              </p>
            </div>
            <div className="text-right">
              <div className="text-4xl font-bold text-gray-800 mb-2">
                {userProfile.points || 0}
              </div>
              <p className="text-gray-700">Points</p>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="rounded-lg shadow-lg p-6 text-center" style={{ backgroundColor: '#93B1B5' }}>
            <div className="text-3xl mb-2">📝</div>
            <div className="text-3xl font-bold text-gray-800">
              {userIssues.length}
            </div>
            <p className="text-gray-700">Issues Reported</p>
          </div>

          <div className="rounded-lg shadow-lg p-6 text-center" style={{ backgroundColor: '#93B1B5' }}>
            <div className="text-3xl mb-2">👍</div>
            <div className="text-3xl font-bold text-gray-800">
              {userIssues.reduce((sum, issue) => sum + (issue.upvotes || 0), 0)}
            </div>
            <p className="text-gray-700">Total Upvotes</p>
          </div>

          <div className="rounded-lg shadow-lg p-6 text-center" style={{ backgroundColor: '#93B1B5' }}>
            <div className="text-3xl mb-2">✅</div>
            <div className="text-3xl font-bold text-gray-800">
              {userIssues.filter((issue) => issue.status === 'resolved').length}
            </div>
            <p className="text-gray-700">Resolved Issues</p>
          </div>
        </div>

        {/* Badges */}
        {userProfile.badges && userProfile.badges.length > 0 && (
          <div className="rounded-lg shadow-lg p-8 mb-8" style={{ backgroundColor: '#93B1B5' }}>
            <h3 className="text-2xl font-bold text-gray-800 mb-4">Badges</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {userProfile.badges.map((badge) => (
                <div
                  key={badge}
                  className="p-4 bg-white/40 backdrop-blur-sm rounded-lg text-center"
                >
                  <div className="text-4xl mb-2">
                    {BADGE_INFO[badge]?.emoji || '🏅'}
                  </div>
                  <p className="font-semibold text-gray-800 text-sm">{badge}</p>
                  <p className="text-xs text-gray-700 mt-1">
                    {BADGE_INFO[badge]?.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* My Reports */}
        <div className="rounded-lg shadow-lg p-8" style={{ backgroundColor: '#93B1B5' }}>
          <h3 className="text-2xl font-bold text-gray-800 mb-6">My Reports</h3>

          {userIssues.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-700 mb-4">You haven't reported any issues yet.</p>
              <button
                onClick={() => navigate('/report')}
                className="px-6 py-2 rounded-lg font-medium transition hover:opacity-90"
                style={{ backgroundColor: '#4F7C82', color: 'white' }}
              >
                Report an Issue
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {userIssues.map((issue) => (
                <div
                  key={issue.id}
                  onClick={() => navigate(`/issue/${issue.id}`)}
                  className="p-4 rounded-lg cursor-pointer transition hover:opacity-90"
                  style={{ backgroundColor: 'rgba(255,255,255,0.5)', backdropFilter: 'blur(2px)' }}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xl">
                          {CATEGORY_EMOJIS[issue.category] || '📍'}
                        </span>
                        <h4 className="font-semibold text-gray-800 capitalize">
                          {issue.category}
                        </h4>
                      </div>
                      <p className="text-gray-700 text-sm">{issue.description}</p>
                      <p className="text-gray-600 text-xs mt-1">
                        {issue.createdAt
                          ? new Date(issue.createdAt.seconds * 1000).toLocaleDateString()
                          : 'Unknown date'}
                      </p>
                    </div>
                    <div className="text-right ml-4">
                      <span
                        className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-gray-200 text-gray-800"
                      >
                        {issue.status.replace('_', ' ')}
                      </span>
                      <p className="text-sm font-bold text-gray-800 mt-2">
                        👍 {issue.upvotes || 0}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}