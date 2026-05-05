# FixMyCity - Setup & Installation Guide

## 🚀 Quick Start

This guide will help you set up and run the FixMyCity web app.

### Prerequisites
- Node.js (v14 or higher)
- npm (v6 or higher)
- Git

### Step 1: Install Dependencies

Run the following commands in the project root:

```bash
# Install base dependencies
npm install

# Install required packages for the app
npm install react-router-dom
npm install leaflet react-leaflet
npm install -g tailwindcss postcss autoprefixer
```

### Step 2: Configure Tailwind CSS

If you haven't set up Tailwind CSS already:

```bash
# Initialize Tailwind (if not already done)
npx tailwindcss init -p
```

Update `tailwind.config.js`:

```javascript
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

### Step 3: Environment Variables

The `.env.local` file has been created with your Firebase configuration. Verify it contains:

```
REACT_APP_FIREBASE_API_KEY=AIzaSyCcNd8G7amiuJ-fnZI4xNqH6FR7ngt8Pcg
REACT_APP_FIREBASE_AUTH_DOMAIN=fixmycity-7433a.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=fixmycity-7433a
REACT_APP_FIREBASE_STORAGE_BUCKET=fixmycity-7433a.firebasestorage.app
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=1068087763266
REACT_APP_FIREBASE_APP_ID=1:1068087763266:web:e4b4ff6cc0ba45c09428db
REACT_APP_FIREBASE_MEASUREMENT_ID=G-F0FTGJTMHC
```

⚠️ **Security Note**: Never commit `.env.local` to version control. Add it to `.gitignore`.

### Step 4: Firebase Configuration

#### Enable Authentication Methods:
1. Go to Firebase Console → FixMyCity project
2. Navigate to **Authentication** → **Sign-in method**
3. Enable **Email/Password**
4. Enable **Google** (add your app's OAuth redirect URI)

#### Create Firestore Collections:
The app will auto-create collections on first use. You can pre-create these for better organization:

1. Go to **Firestore Database**
2. Create collections:
   - `issues` - stores reported issues
   - `users` - stores user profiles
   - `authorities` - stores authority/admin users (optional)

#### Firebase Storage:
1. Go to **Storage**
2. Create a bucket for your project
3. Update security rules (see Security Rules section below)

#### Custom Claims (Optional - for Authority Access):
For production, set custom claims on authority users:
```javascript
// In Firebase Console → Users → Custom Claims
{
  "role": "authority"
}
```

For MVP, the app checks if user email is `admin@fixmycity.com` (can be modified in AuthorityDashboard.jsx).

### Step 5: Firestore Security Rules

Go to **Firestore Database** → **Rules** and set:

```firestore
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow authenticated users to read all issues
    match /issues/{document=**} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow update: if resource.data.userId == request.auth.uid || 
                       get(/databases/$(database)/documents/authorities/$(request.auth.uid)).data.role == 'authority';
      allow delete: if resource.data.userId == request.auth.uid;
    }
    
    // User profiles - only user can write their own
    match /users/{uid} {
      allow read: if request.auth != null;
      allow write: if request.auth.uid == uid;
    }
    
    // Authorities - only admins can write
    match /authorities/{uid} {
      allow read: if request.auth != null;
      allow write: if request.auth.uid == uid && get(/databases/$(database)/documents/authorities/$(request.auth.uid)).data.role == 'authority';
    }
    
    // Upvotes subcollection
    match /issues/{issueId}/upvotes/{voteId} {
      allow read: if request.auth != null;
      allow create, delete: if request.auth != null;
    }
  }
}
```

### Step 6: Firebase Storage Security Rules

Go to **Storage** → **Rules** and set:

```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /issues/{userId}/{allPaths=**} {
      allow read: if request.auth != null;
      allow write: if request.auth.uid == userId;
    }
  }
}
```

### Step 7: Run the App

```bash
npm start
```

The app will open at `http://localhost:3000`

---

## 📋 Features Overview

### 🗺️ Map View
- Interactive map showing all reported issues
- Color-coded markers:
  - 🔴 Red = Reported
  - 🟠 Orange = In Progress
  - 🟢 Green = Resolved
- Click any marker to view issue details

### 📝 Report Issue
- **Category Selection**: Road, Water Leak, Garbage, Streetlight, Other
- **Photo Upload**: Upload images to Firebase Storage
- **Location Picker**: Click map or use browser geolocation
- **Description**: Detailed issue description
- **Automatic Metadata**: User info, timestamp, points award

### 👍 Upvoting System
- Users can upvote issues they care about
- Prevents double-voting with subcollection tracking
- Upvotes drive authority prioritization

### 👤 User Profile
- **Points System**: 10 points per report, 1 point per upvote received
- **Badges**:
  - First Report
  - 10 Reports
  - Problem Solver (issue resolved)
  - Community Star (50 upvotes)
- **Issue History**: All user's reported issues with stats

### 👨‍💼 Authority Dashboard
- **Access Control**: Only authorized users (custom claim or hardcoded email)
- **Issue Management**: View all issues sorted by upvotes or date
- **Status Updates**: Change issue status (Reported → In Progress → Resolved)
- **Statistics**: Overview of issues by status
- **Contact Users**: Email link to reach reporters

### 🔐 Authentication
- **Email/Password**: Standard email registration
- **Google Sign-In**: Quick OAuth login
- **User Profiles**: Auto-created on first login

---

## 🔧 Project Structure

```
src/
├── services/
│   └── firebase.js          # Firebase configuration & exports
├── components/
│   ├── Map.jsx              # Interactive map with issue markers
│   ├── ReportIssue.jsx      # Issue reporting form
│   ├── IssueDetail.jsx      # Issue details & upvoting
│   ├── Auth.jsx             # Login/signup component
│   ├── UserProfile.jsx      # User profile & badges
│   └── AuthorityDashboard.jsx # Admin issue management
├── App.js                   # Main router component
├── App.css                  # App-wide styles
├── index.css                # Global styles + Tailwind directives
└── index.js                 # React entry point
```

---

## 🛠️ Development Tips

### Adding a New Feature
1. Create component in `src/components/`
2. Import in `App.js`
3. Add route if needed
4. Use existing Firebase hooks (onSnapshot, updateDoc, etc.)

### Debugging Firestore
- Use Firebase Console to inspect data
- Check browser console for errors
- Verify security rules aren't blocking requests

### Testing with Hardcoded Authority
To test authority features without custom claims:
1. Change `admin@fixmycity.com` in `AuthorityDashboard.jsx` to your test email
2. Login with that email
3. Access `/admin` route

### Adding Gamification
The points system is implemented. To add more badges:
1. Update `BADGE_INFO` in `UserProfile.jsx`
2. Create trigger functions in Firebase Cloud Functions:
   - Monitor issue status changes
   - Award badges when conditions met
   - Update user points

Example Cloud Function (add to Firebase):
```javascript
const functions = require('firebase-functions');
const admin = require('firebase-admin');

// Award badge when issue resolved
exports.awardBadges = functions.firestore
  .document('issues/{issueId}')
  .onUpdate((change) => {
    const newData = change.after.data();
    if (newData.status === 'resolved') {
      return admin.firestore()
        .collection('users')
        .doc(newData.userId)
        .update({
          badges: admin.firestore.FieldValue.arrayUnion('Problem Solver')
        });
    }
    return null;
  });
```

---

## 📱 Responsive Design

The app is fully responsive with Tailwind CSS:
- **Mobile**: Stack-based layout
- **Tablet**: 2-column grid for some sections
- **Desktop**: 3-4 column layouts

Test with Chrome DevTools device emulation.

---

## 🚀 Deployment

### Deploy to Firebase Hosting:

```bash
# Build the app
npm run build

# Install Firebase CLI
npm install -g firebase-tools

# Login to Firebase
firebase login

# Initialize Firebase project
firebase init

# Deploy
firebase deploy
```

### Deploy to Netlify:
1. Push repo to GitHub
2. Connect to Netlify
3. Build command: `npm run build`
4. Publish directory: `build/`

---

## 📝 Environment Checklist

- [ ] Node.js installed
- [ ] Firebase project created
- [ ] Firebase keys added to `.env.local`
- [ ] Tailwind CSS configured
- [ ] Dependencies installed (`npm install`)
- [ ] Firebase Auth methods enabled (Email, Google)
- [ ] Firestore collections created
- [ ] Storage bucket configured
- [ ] Security rules set
- [ ] Authority email/custom claims configured

---

## 🤝 Troubleshooting

### "Firebase is not configured" error
- Check `.env.local` exists and has correct keys
- Verify `src/services/firebase.js` is imported correctly

### Map not showing
- Ensure Leaflet is installed: `npm install leaflet react-leaflet`
- Check browser console for CSS import errors
- Verify OpenStreetMap is accessible in your region

### Authentication failing
- Check Firebase Console → Authentication → Settings
- Verify domain is whitelisted (if local testing, should auto-allow localhost)
- Check browser console for specific error messages

### Firestore write errors
- Review security rules in Firebase Console
- Verify user is authenticated (`auth.currentUser` exists)
- Check network tab in DevTools for request details

### Photos not uploading
- Verify Storage bucket exists and is configured
- Check Storage security rules
- Ensure file size < 5MB (adjust limits in code if needed)

---

## 📚 Resources

- [Firebase Documentation](https://firebase.google.com/docs)
- [React Router v6](https://reactrouter.com/)
- [React-Leaflet](https://react-leaflet.js.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Leaflet.js](https://leafletjs.com/)

---

## 📄 License

This project is open source and available under the MIT License.

---

## 🎯 Future Enhancements

- [ ] Email notifications to authorities
- [ ] Push notifications for upvoted issues
- [ ] Real-time comments section
- [ ] Issue categories with icons
- [ ] Mobile app (React Native)
- [ ] Leaderboard/top reporters
- [ ] Automated email triggers
- [ ] Admin approve before posting (optional moderation)
- [ ] Multi-language support
- [ ] Export reports to CSV/PDF
- [ ] Social media sharing
- [ ] Advanced filtering and search

---

Happy fixing! 🏗️ If you encounter any issues, check the troubleshooting section or review the Firebase/React documentation.
