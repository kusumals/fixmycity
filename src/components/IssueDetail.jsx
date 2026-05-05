import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  doc,
  getDoc,
  updateDoc,
  increment,
  collection,
  query,
  where,
  getDocs,
  deleteDoc,
  runTransaction,
} from 'firebase/firestore';
import { db, auth } from '../services/firebase';
// import { sendUpvoteThresholdEmail } from '../services/emailService'; // DISABLED

const CATEGORY_EMOJIS = {
  road: '🛣️',
  water: '💧',
  garbage: '🗑️',
  electricity: '💡',
  other: '📍',
};

const STATUS_COLORS = {
  reported: 'bg-winter-light text-winter-deep border border-winter-secondary',
  in_progress: 'bg-yellow-100 text-yellow-800 border border-yellow-200',
  resolved: 'bg-green-100 text-green-800 border border-green-200',
};

export default function IssueDetail() {
  const { issueId } = useParams();
  const navigate = useNavigate();
  const [issue, setIssue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hasUpvoted, setHasUpvoted] = useState(false);
  const [isAuthor, setIsAuthor] = useState(false);

  useEffect(() => {
    const fetchIssue = async () => {
      try {
        const issueRef = doc(db, 'issues', issueId);
        const issueDoc = await getDoc(issueRef);
        if (issueDoc.exists()) {
          const issueData = { id: issueDoc.id, ...issueDoc.data() };
          setIssue(issueData);
          setIsAuthor(issueData.userId === auth.currentUser?.uid);

          if (auth.currentUser) {
            const upvotesQuery = query(
              collection(db, 'issues', issueId, 'upvotes'),
              where('userId', '==', auth.currentUser.uid)
            );
            const upvotesSnapshot = await getDocs(upvotesQuery);
            setHasUpvoted(!upvotesSnapshot.empty);
          }
        }
      } catch (error) {
        console.error('Error fetching issue:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchIssue();
  }, [issueId]);

  const handleUpvote = async () => {
    if (!auth.currentUser) {
      navigate('/login');
      return;
    }

    try {
      const issueRef = doc(db, 'issues', issueId);
      const upvotesRef = collection(db, 'issues', issueId, 'upvotes');
      const upvoteQuery = query(upvotesRef, where('userId', '==', auth.currentUser.uid));
      const existingUpvotes = await getDocs(upvoteQuery);
      const isRemoving = !existingUpvotes.empty;

      if (isRemoving) {
        const batchRemoval = existingUpvotes.docs.map((upvoteDoc) => deleteDoc(upvoteDoc.ref));
        await Promise.all(batchRemoval);
        await updateDoc(issueRef, { upvotes: increment(-1) });
        setHasUpvoted(false);
        setIssue((prev) => ({ ...prev, upvotes: Math.max((prev.upvotes || 1) - 1, 0) }));
        return;
      }

      const newIssueState = await runTransaction(db, async (transaction) => {
        const snapshot = await transaction.get(issueRef);
        if (!snapshot.exists()) {
          throw new Error('Issue does not exist');
        }

        const currentUpvotes = snapshot.data().upvotes || 0;
        const nextUpvotes = currentUpvotes + 1;

        transaction.set(doc(upvotesRef), {
          userId: auth.currentUser.uid,
          createdAt: new Date(),
        });
        transaction.update(issueRef, {
          upvotes: increment(1),
        });

        return {
          ...snapshot.data(),
          id: snapshot.id,
          upvotes: nextUpvotes,
        };
      });

      setHasUpvoted(true);
      setIssue(newIssueState);

      // Upvote threshold email DISABLED
      // if (newIssueState.upvotes === 10 && !issue?.emailSentForUpvote) {
      //   await sendUpvoteThresholdEmail({ id: issueId, ...newIssueState });
      // }
    } catch (error) {
      console.error('Error updating upvote:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-winter-light">
        <div className="text-center">
          <p className="text-winter-primary text-lg">Loading issue details...</p>
        </div>
      </div>
    );
  }

  if (!issue) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-winter-light">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md border border-winter-secondary">
          <h2 className="text-2xl font-bold text-winter-deep mb-4">Issue Not Found</h2>
          <button
            onClick={() => navigate('/')}
            className="w-full bg-winter-primary hover:bg-winter-deep text-white font-bold py-2 rounded-lg transition"
          >
            Back to Feed
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-winter-light py-8 px-4">
      <div className="max-w-3xl mx-auto">
        <button
          onClick={() => navigate('/')}
          className="mb-6 px-4 py-2 bg-winter-secondary hover:bg-winter-primary text-winter-deep hover:text-white rounded-lg font-medium transition"
        >
          ← Back to Feed
        </button>

        <div className="bg-white rounded-lg shadow-lg overflow-hidden border border-winter-secondary">
          {issue.photoURL && (
            <img src={issue.photoURL} alt="Issue" className="w-full h-96 object-cover" />
          )}

          <div className="p-8">
            <div className="flex flex-col md:flex-row items-start justify-between gap-4 mb-6">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-4xl">{CATEGORY_EMOJIS[issue.category] || '📍'}</span>
                  <h1 className="text-3xl font-bold text-winter-deep capitalize">
                    {issue.category.replace('_', ' ')}
                  </h1>
                </div>
                <p className="text-winter-primary">Reported by <strong>{issue.displayName}</strong></p>
              </div>
              <span
                className={`px-4 py-2 rounded-full font-semibold capitalize ${STATUS_COLORS[issue.status]}`}
              >
                {issue.status.replace('_', ' ')}
              </span>
            </div>

            <div className="mb-6">
              <h2 className="text-xl font-semibold text-winter-deep mb-2">Description</h2>
              <p className="text-winter-primary leading-relaxed">{issue.description}</p>
            </div>

            <div className="mb-6">
              <h2 className="text-xl font-semibold text-winter-deep mb-2">Location</h2>
              <p className="text-winter-primary">
                📍 {issue.location_name || 'Bangalore'} • Latitude: {issue.location.latitude.toFixed(4)}, Longitude: {issue.location.longitude.toFixed(4)}
              </p>
              <a
                href={`https://maps.google.com/?q=${issue.location.latitude},${issue.location.longitude}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-winter-primary hover:text-winter-deep font-medium mt-2 inline-block transition"
              >
                View on Google Maps →
              </a>
            </div>

            <div className="mb-6">
              <h2 className="text-xl font-semibold text-winter-deep mb-2">Timeline</h2>
              <p className="text-winter-primary">
                📅 Reported on{' '}
                {issue.createdAt
                  ? new Date(issue.createdAt.seconds * 1000).toLocaleDateString('en-IN')
                  : 'Unknown date'}
              </p>
            </div>

            {/* Reporter Contact Info */}
            <div className="mb-6 p-4 bg-winter-light rounded-lg border border-winter-secondary">
              <h2 className="text-lg font-semibold text-winter-deep mb-2">Contact Reporter</h2>
              <p className="text-winter-primary">
                <span className="font-medium">Name:</span> {issue.displayName || 'Anonymous'}
              </p>
              {issue.userEmail && (
                <p className="text-winter-primary mt-1">
                  <span className="font-medium">📧 Email:</span>{' '}
                  <a href={`mailto:${issue.userEmail}`} className="text-winter-primary hover:text-winter-deep underline">
                    {issue.userEmail}
                  </a>
                </p>
              )}
              {issue.userPhone && (
                <p className="text-winter-primary mt-1">
                  <span className="font-medium">📞 Phone:</span>{' '}
                  <a href={`tel:${issue.userPhone}`} className="text-winter-primary hover:text-winter-deep underline">
                    {issue.userPhone}
                  </a>
                </p>
              )}
            </div>

            <div className="flex flex-col md:flex-row gap-4 mb-6">
              <button
                onClick={handleUpvote}
                className={`flex-1 py-3 rounded-lg font-bold text-lg transition ${
                  hasUpvoted
                    ? 'bg-winter-deep hover:bg-winter-primary text-white'
                    : 'bg-winter-primary hover:bg-winter-deep text-white'
                }`}
              >
                {hasUpvoted ? '✓ Upvoted' : '👍 Upvote'} ({issue.upvotes || 0})
              </button>
              {isAuthor && (
                <button className="flex-1 py-3 bg-winter-secondary text-winter-deep rounded-lg font-bold cursor-default" disabled>
                  ✓ Your Report
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-winter-light rounded-lg border border-winter-secondary">
              <div className="text-center">
                <p className="text-2xl font-bold text-winter-primary">{issue.upvotes || 0}</p>
                <p className="text-winter-deep">Upvotes</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-winter-deep">{issue.status === 'resolved' ? '✓' : '⏳'}</p>
                <p className="text-winter-deep">{issue.status === 'resolved' ? 'Resolved' : 'Pending'}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}