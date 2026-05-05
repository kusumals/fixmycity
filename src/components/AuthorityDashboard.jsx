import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  collection,
  query,
  onSnapshot,
  updateDoc,
  doc,
} from 'firebase/firestore';
import { db, auth } from '../services/firebase';

const CATEGORY_EMOJIS = {
  road: '🛣️',
  water: '💧',
  garbage: '🗑️',
  electricity: '💡',
  other: '📍',
};

export default function AuthorityDashboard() {
  const navigate = useNavigate();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAuthority, setIsAuthority] = useState(false);
  const [sortBy, setSortBy] = useState('upvotes');
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    if (!auth.currentUser) {
      navigate('/login');
      return;
    }

    const checkAuthority = async () => {
      try {
        if (auth.currentUser.email === 'fixmycity2@gmail.com') {
          setIsAuthority(true);
          return;
        }
        navigate('/');
      } catch (error) {
        console.error('Error checking authority:', error);
        navigate('/');
      }
    };

    checkAuthority();
  }, [navigate]);

  useEffect(() => {
    if (!isAuthority) return;

    const q = query(collection(db, 'issues'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      let issuesData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      if (sortBy === 'upvotes') {
        issuesData.sort((a, b) => (b.upvotes || 0) - (a.upvotes || 0));
      } else if (sortBy === 'recent') {
        issuesData.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      }

      if (filterStatus !== 'all') {
        issuesData = issuesData.filter((issue) => issue.status === filterStatus);
      }

      setIssues(issuesData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [isAuthority, sortBy, filterStatus]);

  const handleStatusChange = async (issueId, newStatus) => {
    try {
      await updateDoc(doc(db, 'issues', issueId), {
        status: newStatus,
        updatedAt: new Date(),
      });
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#B8E3E9' }}>
        <p className="text-gray-700">Loading dashboard...</p>
      </div>
    );
  }

  if (!isAuthority) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#B8E3E9' }}>
        <div className="rounded-lg shadow-lg p-8 max-w-md" style={{ backgroundColor: '#93B1B5' }}>
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Access Denied</h2>
          <p className="text-gray-700 mb-6">You don't have access to the authority dashboard.</p>
          <button
            onClick={() => navigate('/')}
            className="w-full text-white font-bold py-2 rounded-lg transition hover:opacity-90"
            style={{ backgroundColor: '#4F7C82' }}
          >
            Go to Home
          </button>
        </div>
      </div>
    );
  }

  const statusCounts = {
    reported: issues.filter((i) => i.status === 'reported').length,
    in_progress: issues.filter((i) => i.status === 'in_progress').length,
    resolved: issues.filter((i) => i.status === 'resolved').length,
  };

  return (
    <div className="min-h-screen py-8 px-4" style={{ backgroundColor: '#B8E3E9' }}>
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-800">Authority Dashboard</h1>
            <p className="text-gray-700 mt-2">Manage reported issues and update statuses for City of Bangalore teams.</p>
          </div>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-3 rounded-full text-white font-semibold transition hover:opacity-90"
            style={{ backgroundColor: '#4F7C82' }}
          >
            Back to Feed
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="rounded-3xl shadow-lg p-6" style={{ backgroundColor: '#93B1B5' }}>
            <p className="text-3xl mb-2">📊</p>
            <p className="text-2xl font-bold text-gray-800">{issues.length}</p>
            <p className="text-gray-700">Total Issues</p>
          </div>
          <div className="rounded-3xl shadow-lg p-6" style={{ backgroundColor: '#93B1B5' }}>
            <p className="text-3xl mb-2">🔴</p>
            <p className="text-2xl font-bold text-gray-800">{statusCounts.reported}</p>
            <p className="text-gray-700">Reported</p>
          </div>
          <div className="rounded-3xl shadow-lg p-6" style={{ backgroundColor: '#93B1B5' }}>
            <p className="text-3xl mb-2">🟠</p>
            <p className="text-2xl font-bold text-gray-800">{statusCounts.in_progress}</p>
            <p className="text-gray-700">In Progress</p>
          </div>
          <div className="rounded-3xl shadow-lg p-6" style={{ backgroundColor: '#93B1B5' }}>
            <p className="text-3xl mb-2">🟢</p>
            <p className="text-2xl font-bold text-gray-800">{statusCounts.resolved}</p>
            <p className="text-gray-700">Resolved</p>
          </div>
        </div>

        <div className="rounded-3xl shadow-lg p-6 mb-8" style={{ backgroundColor: '#93B1B5' }}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-800 mb-2">Sort By</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full rounded-3xl border border-gray-400 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-gray-600"
                style={{ backgroundColor: '#B8E3E9', color: '#0B2E33' }}
              >
                <option value="upvotes">Most Upvotes</option>
                <option value="recent">Most Recent</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-800 mb-2">Filter By Status</label>
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full rounded-3xl border border-gray-400 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-gray-600"
                style={{ backgroundColor: '#B8E3E9', color: '#0B2E33' }}
              >
                <option value="all">All Issues</option>
                <option value="reported">Reported</option>
                <option value="in_progress">In Progress</option>
                <option value="resolved">Resolved</option>
              </select>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {issues.length === 0 ? (
            <div className="rounded-3xl shadow-lg p-10 text-center" style={{ backgroundColor: '#93B1B5' }}>
              <p className="text-gray-700 text-lg">No issues found.</p>
            </div>
          ) : (
            issues.map((issue) => (
              <div key={issue.id} className="rounded-3xl shadow-lg p-6" style={{ backgroundColor: '#93B1B5' }}>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-2xl">{CATEGORY_EMOJIS[issue.category] || '📍'}</span>
                      <h3 className="text-lg font-bold text-gray-800 capitalize">{issue.category}</h3>
                    </div>
                    <p className="text-gray-700 mb-2">{issue.description}</p>
                    <p className="text-sm text-gray-700">Reported by: <strong>{issue.displayName}</strong></p>
                    <p className="text-sm text-gray-700">📍 {issue.location_name || 'Bangalore'}</p>
                  </div>
                  <div className="flex flex-col justify-center gap-4">
                    <div>
                      <p className="text-sm text-gray-700">Upvotes</p>
                      <p className="text-3xl font-bold text-gray-800">{issue.upvotes || 0}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-700">Created</p>
                      <p className="text-sm text-gray-800">
                        {issue.createdAt ? new Date(issue.createdAt.seconds * 1000).toLocaleDateString('en-IN') : 'Unknown'}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col justify-between gap-4">
                    <div className="inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold bg-gray-200 text-gray-800">
                      {issue.status === 'resolved' ? '✓ Resolved' : issue.status === 'in_progress' ? '⚙️ In Progress' : '🔴 Reported'}
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        onClick={() => handleStatusChange(issue.id, 'reported')}
                        className="rounded-full px-3 py-2 text-white text-xs font-semibold transition hover:opacity-90"
                        style={{ backgroundColor: '#4F7C82' }}
                      >
                        Reported
                      </button>
                      <button
                        onClick={() => handleStatusChange(issue.id, 'in_progress')}
                        className="rounded-full px-3 py-2 text-white text-xs font-semibold transition hover:opacity-90"
                        style={{ backgroundColor: '#4F7C82' }}
                      >
                        In Progress
                      </button>
                      <button
                        onClick={() => handleStatusChange(issue.id, 'resolved')}
                        className="rounded-full px-3 py-2 text-white text-xs font-semibold transition hover:opacity-90"
                        style={{ backgroundColor: '#4F7C82' }}
                      >
                        Resolved
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}