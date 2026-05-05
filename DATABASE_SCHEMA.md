# FixMyCity - Database Schema & Gamification Guide

## Firestore Database Collections

### 1. **issues** Collection

Stores all reported issues by citizens.

**Document Structure:**
```javascript
{
  id: "auto-generated",
  userId: "firebase_auth_uid",
  userEmail: "reporter@example.com",
  displayName: "John Doe",
  category: "road" | "water" | "garbage" | "electricity" | "other",
  description: "Detailed description of the issue",
  photoURL: "https://storage.googleapis.com/...",
  location: {
    latitude: 37.7749,
    longitude: -122.4194
  },
  upvotes: 5,
  status: "reported" | "in_progress" | "resolved",
  createdAt: timestamp,
  updatedAt: timestamp
}
```

**Indexes Needed:**
- `status` (Ascending)
- `upvotes` (Descending)
- `createdAt` (Descending)

---

### 2. **users** Collection

Stores user profiles and gamification data.

**Document Structure:**
```javascript
{
  uid: "firebase_auth_uid", // Document ID
  email: "user@example.com",
  displayName: "John Doe",
  photoURL: "https://lh3.googleusercontent.com/...", // From Google Sign-In (optional)
  points: 45,
  badges: ["First Report", "10 Reports"],
  totalReports: 12,
  createdAt: timestamp,
  updatedAt: timestamp
}
```

**Indexes Needed:**
- `points` (Descending) - for leaderboards
- `totalReports` (Descending) - for top reporters

---

### 3. **issues/{issueId}/upvotes** Subcollection

Tracks who upvoted each issue (prevents double voting).

**Document Structure:**
```javascript
{
  userId: "firebase_auth_uid", // Document ID
  createdAt: timestamp
}
```

---

### 4. **authorities** Collection

Stores authority/admin user information.

**Document Structure:**
```javascript
{
  uid: "firebase_auth_uid", // Document ID
  email: "authority@fixmycity.com",
  name: "City Council",
  area: "San Francisco Downtown",
  role: "authority",
  createdAt: timestamp
}
```

---

## Gamification System

### Points System

Users earn points for their contributions:

| Action | Points | Implemented |
|--------|--------|-------------|
| Report an Issue | 10 | ✅ Yes (awarded on issue creation) |
| Receive an Upvote | 1 | ⚠️ Cloud Function Needed |
| Issue Gets Resolved | 5 | ⚠️ Cloud Function Needed |

### How to Implement Points Rewards:

#### Option 1: Manual Update (Simple)
In `ReportIssue.jsx`, after issue is created:
```javascript
// Update user points (already implemented)
await updateDoc(doc(db, 'users', auth.currentUser.uid), {
  points: increment(10),
  totalReports: increment(1),
  badges: arrayUnion(shouldAwardBadge ? 'First Report' : [])
});
```

#### Option 2: Cloud Functions (Recommended for Production)

Create Cloud Functions to automate rewards:

**1. Award points on upvote** (`functions/index.js`):
```javascript
const functions = require('firebase-functions');
const admin = require('firebase-admin');

exports.awardUpvotePoints = functions.firestore
  .document('issues/{issueId}/upvotes/{upvoteId}')
  .onCreate(async (snap, context) => {
    const issueId = context.params.issueId;
    const upvoteData = snap.data();

    try {
      // Get issue to find reporter
      const issueDoc = await admin.firestore()
        .collection('issues')
        .doc(issueId)
        .get();

      const issueData = issueDoc.data();
      if (issueData && issueData.userId) {
        // Award 1 point to reporter
        await admin.firestore()
          .collection('users')
          .doc(issueData.userId)
          .update({
            points: admin.firestore.FieldValue.increment(1)
          });
      }
    } catch (error) {
      console.error('Error awarding upvote points:', error);
    }
  });
```

**2. Award badge when issue resolved**:
```javascript
exports.awardResolutionBadge = functions.firestore
  .document('issues/{issueId}')
  .onUpdate(async (change, context) => {
    const newData = change.after.data();
    const oldData = change.before.data();

    // Only trigger if status changed to 'resolved'
    if (oldData.status !== 'resolved' && newData.status === 'resolved') {
      try {
        const userRef = admin.firestore()
          .collection('users')
          .doc(newData.userId);

        await userRef.update({
          badges: admin.firestore.FieldValue.arrayUnion('Problem Solver'),
          points: admin.firestore.FieldValue.increment(5)
        });
      } catch (error) {
        console.error('Error awarding badge:', error);
      }
    }
  });
```

**3. Deploy Cloud Functions**:
```bash
# Install Firebase CLI
npm install -g firebase-tools

# Deploy
firebase deploy --only functions
```

---

### Badges System

Users can earn these badges:

| Badge | Emoji | Condition | How to Award |
|-------|-------|-----------|-------------|
| First Report | 🎖️ | First issue reported | Manually or Cloud Function |
| 10 Reports | ⭐ | Reported 10+ issues | Cloud Function monitoring `totalReports` |
| Problem Solver | 🏆 | Issue resolved by authority | Cloud Function on status change |
| Community Star | ✨ | Received 50+ upvotes | Cloud Function on upvote count |

### Implementing Badge Awards

**In ReportIssue.jsx** (on first report):
```javascript
const userRef = doc(db, 'users', auth.currentUser.uid);
const userDoc = await getDoc(userRef);

if (!userDoc.exists() || userDoc.data().totalReports === 0) {
  await updateDoc(userRef, {
    badges: arrayUnion('First Report')
  });
}
```

**Cloud Function for 10 Reports**:
```javascript
exports.check10ReportsBadge = functions.firestore
  .document('users/{userId}')
  .onUpdate(async (change) => {
    const newData = change.after.data();
    
    if (newData.totalReports === 10 && 
        !newData.badges.includes('10 Reports')) {
      await admin.firestore()
        .collection('users')
        .doc(change.after.id)
        .update({
          badges: admin.firestore.FieldValue.arrayUnion('10 Reports')
        });
    }
  });
```

---

## Data Relationships

```
User (users collection)
  ├── hasMany Issues (userId field in issues)
  ├── hasMany Badges (badges array)
  └── hasMany Upvotes (userId in issues/{id}/upvotes)

Issue (issues collection)
  ├── belongsTo User (userId field)
  ├── hasMany Upvotes (issues/{id}/upvotes subcollection)
  └── hasOne Status (reported, in_progress, resolved)

Authority (authorities collection)
  ├── canManage Issues (update status)
  ├── canContact Users (via email)
  └── hasArea (geographic area of responsibility)
```

---

## Advanced Features (Future)

### 1. Leaderboard (Top Reporters)
```javascript
// Query to get top reporters
const topReporters = await getDocs(
  query(
    collection(db, 'users'),
    orderBy('points', 'desc'),
    limit(10)
  )
);
```

### 2. Email Notifications

**Cloud Function - Notify on Status Change**:
```javascript
const nodemailer = require('nodemailer');

exports.notifyOnStatusChange = functions.firestore
  .document('issues/{issueId}')
  .onUpdate(async (change) => {
    const oldStatus = change.before.data().status;
    const newStatus = change.after.data().status;

    if (oldStatus !== newStatus) {
      const issueData = change.after.data();
      
      // Send email to reporter
      // (requires Gmail or SendGrid setup)
    }
  });
```

### 3. Real-time Notifications (via Cloud Messaging)

```javascript
exports.sendNotificationOnUpvote = functions.firestore
  .document('issues/{issueId}/upvotes/{upvoteId}')
  .onCreate(async (snap, context) => {
    const issueId = context.params.issueId;
    const issueDoc = await admin.firestore()
      .collection('issues')
      .doc(issueId)
      .get();

    // Send push notification to reporter's device
    // (requires Firebase Cloud Messaging setup)
  });
```

---

## Database Security Rules

See [SETUP_GUIDE.md](./SETUP_GUIDE.md) for complete security rules.

### Key Rules:
- ✅ Users can read all issues and upvotes
- ✅ Users can only create/edit their own issues
- ✅ Authorities can update any issue status
- ✅ Upvote is prevented by checking subcollection
- ✅ User profile is protected from unauthorized edits

---

## Performance Tips

### Indexes to Create (Firebase Auto-suggests)
1. `issues`: `status` + `upvotes` (for sorting)
2. `issues`: `createdAt` + `status` (for filtering)
3. `users`: `points` (for leaderboards)

### Query Optimization
```javascript
// Good - indexed query
const q = query(
  collection(db, 'issues'),
  where('status', '==', 'reported'),
  orderBy('upvotes', 'desc'),
  limit(20)
);

// Avoid - no index (will be slow)
const badQ = query(
  collection(db, 'issues'),
  where('category', '==', 'road'),
  where('status', '==', 'reported'),
  where('upvotes', '>', 5),
  orderBy('createdAt', 'desc')
);
```

---

## Sample Data for Testing

### Test User:
```javascript
{
  uid: "test-user-123",
  email: "test@example.com",
  displayName: "Test User",
  points: 45,
  badges: ["First Report", "10 Reports"],
  totalReports: 12,
  createdAt: timestamp,
  updatedAt: timestamp
}
```

### Test Issue:
```javascript
{
  userId: "test-user-123",
  userEmail: "test@example.com",
  displayName: "Test User",
  category: "road",
  description: "Pothole on Main Street near intersection",
  photoURL: "https://...",
  location: {
    latitude: 37.7749,
    longitude: -122.4194
  },
  upvotes: 3,
  status: "in_progress",
  createdAt: timestamp,
  updatedAt: timestamp
}
```

---

## Monitoring & Analytics

### Custom Analytics Events (Firebase)

Track user actions for insights:

```javascript
import { logEvent } from 'firebase/analytics';
import { analytics } from './services/firebase';

// When issue reported
logEvent(analytics, 'issue_reported', {
  category: 'road',
  has_photo: true
});

// When upvote clicked
logEvent(analytics, 'issue_upvoted', {
  issue_id: issueId,
  current_upvotes: issue.upvotes
});

// When authority updates status
logEvent(analytics, 'status_updated', {
  new_status: 'resolved',
  old_status: 'in_progress'
});
```

---

## Troubleshooting Gamification

### Points not updating?
- Check user document exists in Firestore
- Verify security rules allow updates
- Check Cloud Function logs for errors

### Badges not awarded?
- Verify badge name matches exactly
- Check if Cloud Function is deployed
- Monitor function execution logs

### Upvotes not incrementing?
- Ensure user can read/write to subcollection
- Check subcollection path (`issues/{id}/upvotes`)
- Verify increment is working in IssueDetail.jsx

---

## Resources

- [Firestore Data Structure Best Practices](https://firebase.google.com/docs/firestore/best-practices)
- [Cloud Functions for Firestore](https://firebase.google.com/docs/functions/firestore-events)
- [Firestore Security Rules](https://firebase.google.com/docs/firestore/security/start)
- [Firebase Admin SDK](https://firebase.google.com/docs/database/admin/start)
