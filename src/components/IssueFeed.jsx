import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, query, onSnapshot, orderBy } from 'firebase/firestore';
import { db } from '../services/firebase';

const CATEGORY_EMOJIS = {
  road: '🛣️',
  water: '💧',
  garbage: '🗑️',
  electricity: '💡',
  other: '📍',
};

const CATEGORY_LABELS = {
  road: 'Road Damage',
  water: 'Water Leak',
  garbage: 'Garbage',
  electricity: 'Streetlight',
  other: 'Other',
};

export default function IssueFeed() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const q = query(collection(db, 'issues'), orderBy('createdAt', 'desc'));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const issuesData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setIssues(issuesData);
        setLoading(false);
      },
      (error) => {
        console.error('Error fetching issues:', error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const handleIssueClick = (issueId) => {
    navigate(`/issue/${issueId}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-winter-light py-12">
        <div className="text-center">
          <p className="text-winter-primary">Loading Bengaluru issues...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-winter-light py-8 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-4">
          <div>
            <h1 className="text-4xl font-bold text-winter-deep">Bangalore City Feed</h1>
            <p className="mt-2 text-winter-primary">
              See the latest civic issues reported across Bangalore.
            </p>
          </div>
          <button
            onClick={() => navigate('/report')}
            className="inline-flex items-center justify-center rounded-full bg-winter-primary px-6 py-3 text-white font-semibold shadow-lg hover:bg-winter-deep transition"
          >
            📣 Report New Issue
          </button>
        </div>

        {/* Issues List */}
        <div className="space-y-4">
          {issues.length === 0 ? (
            <div className="bg-white rounded-3xl shadow-lg p-10 text-center">
              <p className="text-winter-primary text-lg mb-4">No issues reported yet in Bangalore.</p>
              <button
                onClick={() => navigate('/report')}
                className="px-6 py-3 bg-winter-primary hover:bg-winter-deep text-white rounded-full font-medium transition"
              >
                Be the first to report
              </button>
            </div>
          ) : (
            issues.map((issue) => (
              <div
                key={issue.id}
                className="bg-white rounded-3xl shadow-md overflow-hidden border border-winter-secondary hover:shadow-xl transition cursor-pointer"
                onClick={() => handleIssueClick(issue.id)}
              >
                {issue.photoURL && (
                  <div className="aspect-video overflow-hidden bg-winter-light">
                    <img
                      src={issue.photoURL}
                      alt={issue.category}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                <div className="p-6">
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-3 mb-3">
                        <span className="text-3xl">{CATEGORY_EMOJIS[issue.category] || '📍'}</span>
                        <div>
                          <h2 className="text-xl font-bold text-winter-deep">
                            {CATEGORY_LABELS[issue.category] || issue.category}
                          </h2>
                          <p className="text-sm text-winter-primary">
                            {issue.location_name || 'Bangalore'} •{' '}
                            {issue.createdAt
                              ? new Date(issue.createdAt.seconds * 1000).toLocaleDateString('en-IN')
                              : 'Just now'}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-2 text-right">
                      <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
                        issue.status === 'resolved'
                          ? 'bg-green-100 text-green-800'
                          : issue.status === 'in_progress'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-winter-light text-winter-deep border border-winter-secondary'
                      }`}>
                        {issue.status === 'resolved'
                          ? '✓ Resolved'
                          : issue.status === 'in_progress'
                          ? '⚙️ In Progress'
                          : '🔴 Reported'}
                      </span>
                      <div className="text-sm text-winter-primary">
                        <p>{issue.upvotes || 0} upvotes</p>
                      </div>
                    </div>
                  </div>

                  <p className="text-winter-deep mt-4 leading-7">{issue.description}</p>

                  {/* Reporter Contact Info */}
                  <div className="mt-4 pt-3 border-t border-winter-secondary">
                    <p className="text-sm text-winter-primary">
                      <span className="font-medium">Reported by:</span> {issue.displayName || 'Anonymous'}
                    </p>
                    {issue.userEmail && (
                      <p className="text-sm text-winter-primary mt-1">
                        <span className="font-medium">📧 Contact:</span>{' '}
                        <a href={`mailto:${issue.userEmail}`} className="text-winter-primary hover:text-winter-deep underline">
                          {issue.userEmail}
                        </a>
                      </p>
                    )}
                    {issue.userPhone && (
                      <p className="text-sm text-winter-primary mt-1">
                        <span className="font-medium">📞 Phone:</span>{' '}
                        <a href={`tel:${issue.userPhone}`} className="text-winter-primary hover:text-winter-deep underline">
                          {issue.userPhone}
                        </a>
                      </p>
                    )}
                  </div>

                  <div className="mt-6 flex flex-wrap gap-3 items-center justify-between">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleIssueClick(issue.id);
                      }}
                      className="px-5 py-2 rounded-full bg-winter-primary text-white text-sm font-semibold hover:bg-winter-deep transition"
                    >
                      View & Upvote
                    </button>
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