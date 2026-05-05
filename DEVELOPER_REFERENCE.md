# FixMyCity - Developer Reference Guide

## Firebase Imports

```javascript
import { auth, db, storage } from './services/firebase';
```

### Auth Functions
```javascript
import { 
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  updateProfile,
  signOut,
  onAuthStateChanged
} from 'firebase/auth';
```

### Firestore Functions
```javascript
import {
  collection,
  query,
  where,
  orderBy,
  limit,
  getDocs,
  getDoc,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot, // Real-time listener
  serverTimestamp,
  increment,
  arrayUnion,
  arrayRemove
} from 'firebase/firestore';
```

### Storage Functions
```javascript
import {
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject
} from 'firebase/storage';
```

---

## Common Firebase Patterns

### 1. Get Current User
```javascript
import { useEffect, useState } from 'react';
import { auth } from './services/firebase';
import { onAuthStateChanged } from 'firebase/auth';

function MyComponent() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });

    return () => unsubscribe();
  }, []);

  if (!user) return <p>Not logged in</p>;
  return <p>Hello, {user.displayName}</p>;
}
```

### 2. Listen to Real-time Data
```javascript
useEffect(() => {
  const q = query(
    collection(db, 'issues'),
    where('status', '==', 'reported'),
    orderBy('upvotes', 'desc')
  );

  const unsubscribe = onSnapshot(q, (snapshot) => {
    const issues = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    setIssues(issues);
  });

  return () => unsubscribe();
}, []);
```

### 3. Fetch Single Document
```javascript
const issueDoc = await getDoc(doc(db, 'issues', issueId));
if (issueDoc.exists()) {
  const issue = issueDoc.data();
  console.log(issue);
}
```

### 4. Create Document
```javascript
const issueRef = await addDoc(collection(db, 'issues'), {
  userId: auth.currentUser.uid,
  description: 'Issue description',
  location: { latitude: 37.77, longitude: -122.41 },
  upvotes: 0,
  status: 'reported',
  createdAt: serverTimestamp()
});
```

### 5. Update Document
```javascript
await updateDoc(doc(db, 'issues', issueId), {
  status: 'in_progress',
  upvotes: increment(1),
  updatedAt: serverTimestamp()
});
```

### 6. Add to Array Field
```javascript
// Add badge to user
await updateDoc(doc(db, 'users', userId), {
  badges: arrayUnion('First Report')
});

// Remove item from array
await updateDoc(doc(db, 'users', userId), {
  badges: arrayRemove('First Report')
});
```

### 7. Delete Document
```javascript
await deleteDoc(doc(db, 'issues', issueId));
```

### 8. Upload File to Storage
```javascript
const storageRef = ref(storage, `issues/${userId}/${filename}`);
await uploadBytes(storageRef, file);
const downloadURL = await getDownloadURL(storageRef);
```

### 9. Complex Query
```javascript
const complexQuery = query(
  collection(db, 'issues'),
  where('status', '==', 'reported'),
  where('category', 'in', ['road', 'water']),
  orderBy('upvotes', 'desc'),
  limit(20)
);

const snapshot = await getDocs(complexQuery);
```

---

## Component API Reference

### Map.jsx
```javascript
<Map />
// Props: None
// Features:
// - Displays all issues as markers
// - Color-coded by status
// - Click marker to view details
// - Real-time updates via onSnapshot
```

### ReportIssue.jsx
```javascript
<ReportIssue />
// Props: None
// Features:
// - Form for reporting new issues
// - Photo upload to Firebase Storage
// - Location picker (geolocation + map click)
// - Category selection
// - Redirects to IssueDetail on success
```

### IssueDetail.jsx
```javascript
<IssueDetail />
// Routes: /issue/:issueId
// Features:
// - Display single issue details
// - Show reporter info, photo, location
// - Upvote button with prevention of double votes
// - Status badge
// - Link to Google Maps
// - View other user's profile link
```

### Auth.jsx
```javascript
<Auth onAuthSuccess={() => {}} />
// Props:
//   - onAuthSuccess: callback after successful login
// Features:
// - Email/Password signup and login
// - Google Sign-In
// - Error handling
// - Toggle between login/signup mode
```

### UserProfile.jsx
```javascript
<UserProfile />
// Routes: /profile
// Features:
// - User profile overview
// - Points and badges display
// - List of user's reported issues
// - Issue stats (upvotes, resolved count)
// - Logout button
```

### AuthorityDashboard.jsx
```javascript
<AuthorityDashboard />
// Routes: /admin
// Access: Only authority users
// Features:
// - View all issues
// - Sort by upvotes or date
// - Filter by status
// - Update issue status
// - Contact reporter via email
// - Statistics dashboard
```

---

## Route Mapping

| Route | Component | Auth Required | Notes |
|-------|-----------|---------------|-------|
| `/` | `Map` | Yes | Main map view |
| `/login` | `Auth` | No | Login/Signup page |
| `/report` | `ReportIssue` | Yes | Report new issue |
| `/issue/:issueId` | `IssueDetail` | Yes | View issue details |
| `/profile` | `UserProfile` | Yes | User profile page |
| `/admin` | `AuthorityDashboard` | Yes* | Authority dashboard (*authority only) |

---

## State Management Hooks

### In Map.jsx
```javascript
const [issues, setIssues] = useState([]);
const [loading, setLoading] = useState(true);
```

### In ReportIssue.jsx
```javascript
const [category, setCategory] = useState('road');
const [description, setDescription] = useState('');
const [photo, setPhoto] = useState(null);
const [position, setPosition] = useState(null);
const [loading, setLoading] = useState(false);
const [error, setError] = useState('');
const [success, setSuccess] = useState('');
```

### In IssueDetail.jsx
```javascript
const [issue, setIssue] = useState(null);
const [loading, setLoading] = useState(true);
const [hasUpvoted, setHasUpvoted] = useState(false);
const [isAuthor, setIsAuthor] = useState(false);
```

### In UserProfile.jsx
```javascript
const [userProfile, setUserProfile] = useState(null);
const [userIssues, setUserIssues] = useState([]);
const [loading, setLoading] = useState(true);
```

---

## Key Constants

### Categories
```javascript
const CATEGORIES = [
  { value: 'road', label: '🛣️ Road Damage' },
  { value: 'water', label: '💧 Water Leak' },
  { value: 'garbage', label: '🗑️ Garbage' },
  { value: 'electricity', label: '💡 Streetlight' },
  { value: 'other', label: '📍 Other' }
];

// Access in code:
const categoryLabel = CATEGORIES.find(c => c.value === 'road').label;
```

### Status Values
```javascript
const STATUSES = ['reported', 'in_progress', 'resolved'];

// Status colors (in components):
const STATUS_COLORS = {
  reported: 'bg-red-100 text-red-800',
  in_progress: 'bg-yellow-100 text-yellow-800',
  resolved: 'bg-green-100 text-green-800'
};
```

### Badge Info
```javascript
const BADGE_INFO = {
  'First Report': { emoji: '🎖️', description: 'Made your first report' },
  '10 Reports': { emoji: '⭐', description: 'Reported 10 issues' },
  'Problem Solver': { emoji: '🏆', description: 'Had an issue resolved' },
  'Community Star': { emoji: '✨', description: 'Received 50 upvotes' }
};
```

---

## Error Handling

### Firebase Error Codes
```javascript
try {
  // Firebase operation
} catch (error) {
  if (error.code === 'auth/user-not-found') {
    console.log('User not found');
  } else if (error.code === 'auth/wrong-password') {
    console.log('Wrong password');
  } else if (error.code === 'auth/email-already-in-use') {
    console.log('Email already registered');
  } else if (error.code === 'auth/weak-password') {
    console.log('Password too weak');
  } else {
    console.log(error.message);
  }
}
```

### Common Error Messages
```javascript
// Display errors to user
{error && (
  <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-2 rounded">
    {error}
  </div>
)}

// Clear error after timeout
setTimeout(() => setError(''), 3000);
```

---

## Styling Classes (Tailwind)

### Common Patterns
```jsx
// Button
className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium"

// Card
className="bg-white rounded-lg shadow-lg p-6"

// Input
className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"

// Badge/Status
className="inline-block px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800"

// Grid
className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"

// Responsive Container
className="max-w-4xl mx-auto px-4"

// Centered Content
className="flex items-center justify-center min-h-screen"
```

---

## Testing Data

### Mock Issue
```javascript
const mockIssue = {
  id: 'issue-123',
  userId: 'user-456',
  displayName: 'John Doe',
  category: 'road',
  description: 'Large pothole on Main Street',
  photoURL: 'https://...',
  location: {
    latitude: 37.7749,
    longitude: -122.4194
  },
  upvotes: 5,
  status: 'reported',
  createdAt: { seconds: 1620000000 },
  updatedAt: { seconds: 1620000000 }
};
```

### Mock User
```javascript
const mockUser = {
  uid: 'user-456',
  email: 'test@example.com',
  displayName: 'John Doe',
  points: 45,
  badges: ['First Report', '10 Reports'],
  totalReports: 12,
  createdAt: { seconds: 1620000000 }
};
```

---

## Performance Optimizations

### Lazy Load Images
```javascript
<img 
  src={photoURL} 
  alt="Issue" 
  loading="lazy"
  className="w-full h-96 object-cover"
/>
```

### Memoize Components
```javascript
import { memo } from 'react';

const MapMarker = memo(({ issue, onClick }) => (
  // Component code
));
```

### Pagination for Large Lists
```javascript
const q = query(
  collection(db, 'issues'),
  limit(20) // Load 20 at a time
);
```

### Unsubscribe Listeners
```javascript
useEffect(() => {
  const unsubscribe = onSnapshot(q, (snapshot) => {
    // Handle data
  });

  // Important: Cleanup to prevent memory leaks
  return () => unsubscribe();
}, []);
```

---

## Useful Links & Commands

### Firebase Console
- Project: https://console.firebase.google.com/project/fixmycity-7433a

### Local Development
```bash
npm start                    # Start dev server
npm run build               # Build for production
npm test                    # Run tests
npm run eject               # Eject from create-react-app
```

### Firebase CLI
```bash
firebase login              # Login to Firebase
firebase init               # Initialize project
firebase deploy             # Deploy to Firebase Hosting
firebase functions:shell    # Test Cloud Functions locally
```

---

## Quick Debug Checklist

- [ ] Is user logged in? Check `auth.currentUser`
- [ ] Is Firestore data loading? Check browser Network tab
- [ ] Are listeners unsubscribing? Check Memory profiler
- [ ] Are images loading? Check Storage URLs and CORS
- [ ] Is location working? Check browser permissions
- [ ] Are styles applied? Check element classes in DevTools
- [ ] Is authentication working? Check Firebase Auth tab

---

## Resources

- [Firebase JavaScript SDK Docs](https://firebase.google.com/docs/web)
- [React Router Documentation](https://reactrouter.com/)
- [Tailwind CSS Classes](https://tailwindcss.com/docs)
- [Leaflet.js API](https://leafletjs.com/reference.html)
- [MDN Web Docs](https://developer.mozilla.org/)

---

Good luck building! 🚀 If you have questions, refer back to SETUP_GUIDE.md or DATABASE_SCHEMA.md.
