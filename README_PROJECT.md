# 🏗️ FixMyCity - Citizen Issue Reporting Platform

A modern React web application that empowers citizens to report local problems (broken roads, water leaks, garbage, streetlights, etc.), upvote issues they care about, and help authorities prioritize repairs.

## ✨ Features

### 🗺️ Interactive Map
- View all reported issues on an interactive Leaflet map
- Color-coded markers showing issue status
- Click any marker to view detailed information
- Real-time updates as new issues are reported

### 📝 Issue Reporting
- Report issues with photos, category, description, and location
- Auto-detect location using browser geolocation
- Or manually select location by clicking on map
- Multiple issue categories (Road, Water, Garbage, Electricity, Other)
- Upload photos directly to Firebase Cloud Storage

### 👍 Community Engagement
- Upvote issues to show support and prioritize action
- Prevent duplicate votes with intelligent tracking
- See upvote count to gauge community impact
- Help authorities identify most pressing problems

### 👤 User Profiles
- Track your reporting activity and contributions
- Earn points for each report and upvote received
- Unlock badges as you contribute to the community
  - 🎖️ First Report
  - ⭐ 10 Reports
  - 🏆 Problem Solver (issue resolved)
  - ✨ Community Star (50+ upvotes)
- View all your reported issues and their statuses

### 👨‍💼 Authority Dashboard
- Manage and prioritize all reported issues
- Update issue status (Reported → In Progress → Resolved)
- Sort issues by upvotes or date
- Filter issues by status
- View statistics and key metrics
- Contact reporters directly via email

### 🔐 Authentication
- Email/Password sign-up and login
- Google Sign-In for quick access
- Secure user profile management
- Role-based access control for authorities

## 🚀 Quick Start

### Prerequisites
- Node.js 14+
- npm 6+
- Git

### Installation

1. **Clone and setup:**
```bash
cd fixmycity
npm install
npm install react-router-dom leaflet react-leaflet -S
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

2. **Configure environment:**
- Check `.env.local` has your Firebase keys
- Update `.env.local` with your Firebase project credentials if needed

3. **Start the app:**
```bash
npm start
```

The app will open at `http://localhost:3000`

## 📋 Project Structure

```
fixmycity/
├── public/
│   ├── index.html              # Main HTML file
│   ├── manifest.json
│   └── robots.txt
├── src/
│   ├── services/
│   │   └── firebase.js         # Firebase configuration & exports
│   ├── components/
│   │   ├── Map.jsx             # Interactive map display
│   │   ├── ReportIssue.jsx     # Issue reporting form
│   │   ├── IssueDetail.jsx     # Issue details & upvoting
│   │   ├── Auth.jsx            # Login/signup
│   │   ├── UserProfile.jsx     # User profile & stats
│   │   └── AuthorityDashboard.jsx # Admin panel
│   ├── App.js                  # Main router component
│   ├── App.css                 # App styles
│   ├── index.css               # Global styles + Tailwind
│   └── index.js                # React entry point
├── .env.local                  # Firebase credentials
├── tailwind.config.js          # Tailwind configuration
├── postcss.config.js           # PostCSS configuration
├── package.json                # Dependencies
├── SETUP_GUIDE.md              # Complete setup instructions
├── DATABASE_SCHEMA.md          # Firestore structure & gamification
├── DEVELOPER_REFERENCE.md      # API & code reference
└── README.md                   # This file
```

## 🔧 Configuration

### Firebase Setup

1. **Enable Authentication:**
   - Go to Firebase Console → Authentication
   - Enable Email/Password
   - Enable Google Sign-In

2. **Create Firestore Collections:**
   - `issues` - reported problems
   - `users` - user profiles
   - `authorities` - admin users (optional)

3. **Configure Storage:**
   - Create Storage bucket
   - Set appropriate security rules

4. **Set Security Rules:**
   See [SETUP_GUIDE.md](./SETUP_GUIDE.md) for complete rules

5. **Authority Access (MVP):**
   - For testing: Login with email `admin@fixmycity.com`
   - For production: Set custom claims via Firebase

## 📚 Documentation

- **[SETUP_GUIDE.md](./SETUP_GUIDE.md)** - Complete setup, configuration, and deployment guide
- **[DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md)** - Firestore schema, gamification system, and Cloud Functions
- **[DEVELOPER_REFERENCE.md](./DEVELOPER_REFERENCE.md)** - API reference, code patterns, and developer tips

## 🎮 Gamification System

### Points Earned
- **10 points** - Report an issue
- **1 point** - Receive an upvote
- **5 points** - Have your issue resolved

### Badges Earned
- **First Report** 🎖️ - Report your first issue
- **10 Reports** ⭐ - Report 10+ issues
- **Problem Solver** 🏆 - Have an issue resolved
- **Community Star** ✨ - Receive 50+ upvotes

## 🌐 Tech Stack

### Frontend
- **React 19** - UI framework
- **React Router v6** - Routing
- **Tailwind CSS** - Responsive styling
- **Leaflet.js** - Interactive maps
- **React-Leaflet** - React wrapper for Leaflet

### Backend
- **Firebase Authentication** - User management
- **Firestore** - Real-time database
- **Firebase Storage** - Photo uploads
- **Cloud Functions** - Serverless backend (optional)

## 📱 Responsive Design

The app is fully responsive and works great on:
- 📱 Mobile devices (phones)
- 📱 Tablets
- 💻 Desktop browsers

Tested on Chrome, Firefox, Safari, and Edge.

## 🔒 Security

- **Authentication**: Firebase Auth with email/password and Google OAuth
- **Authorization**: Firestore security rules prevent unauthorized access
- **Data Privacy**: Only authenticated users can view/modify data
- **Storage**: Photos stored securely in Firebase Storage with access controls

See [SETUP_GUIDE.md](./SETUP_GUIDE.md) for security rules details.

## 🚀 Deployment

### Firebase Hosting

```bash
npm run build
firebase deploy
```

### Netlify

1. Push code to GitHub
2. Connect repository to Netlify
3. Set build command: `npm run build`
4. Set publish directory: `build/`

## 🐛 Troubleshooting

### Map not displaying
- Verify Leaflet is installed: `npm list leaflet`
- Check browser console for CSS errors
- Ensure OpenStreetMap is accessible

### Authentication issues
- Check Firebase Console → Authentication settings
- Verify email is enabled as sign-in method
- Check `.env.local` has correct Firebase keys

### Photos not uploading
- Verify Storage bucket exists
- Check Storage security rules allow uploads
- Ensure file size < 5MB

### Points/Badges not updating
- Check Cloud Functions are deployed (if using automation)
- Verify Firestore has user document
- Check security rules allow updates

See [SETUP_GUIDE.md](./SETUP_GUIDE.md) for comprehensive troubleshooting.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is open source and available under the MIT License. See LICENSE file for details.

## 🎯 Roadmap

### Current Features ✅
- Interactive map display
- Issue reporting with photos
- Upvoting system
- User profiles and badges
- Authority dashboard
- Real-time updates

### Planned Features 🚧
- Email notifications to authorities
- Push notifications on issue updates
- Real-time comment section on issues
- Advanced filtering and search
- Leaderboard/top reporters
- Mobile app (React Native)
- Multi-language support
- Social media sharing
- Export reports to CSV/PDF
- Automated email triggers
- Admin moderation system

## 📞 Support

For issues, questions, or suggestions:
1. Check [SETUP_GUIDE.md](./SETUP_GUIDE.md) for common issues
2. Review [DEVELOPER_REFERENCE.md](./DEVELOPER_REFERENCE.md) for code help
3. Check [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) for data structure questions

## 🏢 For Municipalities

FixMyCity can be deployed for your city/municipality to:
- Increase citizen engagement in local governance
- Identify problem areas quickly
- Track resolution progress transparently
- Build community trust through accountability
- Data-driven decision making

Contact for customization and deployment options.

## 🙏 Acknowledgments

- **Leaflet.js** - Amazing mapping library
- **Firebase** - Backend infrastructure
- **Tailwind CSS** - Beautiful styling system
- **React** - Amazing UI framework
- **OpenStreetMap** - Free map data

## 📈 Stats

- **Components**: 6 main components
- **Routes**: 6 app routes
- **Database Collections**: 3 main + subcollections
- **Security Rules**: Comprehensive rule set
- **Lines of Code**: ~2000+ LOC

---

## ⚡ Getting Started Checklist

- [ ] Install dependencies
- [ ] Configure `.env.local` with Firebase keys
- [ ] Install Tailwind CSS
- [ ] Set up Firestore collections
- [ ] Enable Firebase Authentication
- [ ] Configure Storage bucket
- [ ] Set security rules
- [ ] Run `npm start`
- [ ] Create test account
- [ ] Report test issue
- [ ] Test upvoting
- [ ] Check user profile

---

**Version**: 1.0.0
**Last Updated**: May 2026

Happy building! 🏗️ If you find value in this project, please star ⭐ and share with others.

For detailed setup and configuration, see [SETUP_GUIDE.md](./SETUP_GUIDE.md).
