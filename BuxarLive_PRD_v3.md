# 📋 BuxarLive — Product Requirements Document (PRD)
> Version 3.1 | Full Production App | Bihar ke Buxar ka #1 News Platform
> **📐 Design System → Read `design.md` for all UI/UX specs (colors, typography, components, layouts, animations)**

---

## 📌 Table of Contents
1. [Product Overview](#1-product-overview)
2. [Tech Stack](#2-tech-stack)
3. [Authentication — Google Login](#3-authentication--google-login)
4. [Database Design](#4-database-design)
5. [Backend API Structure](#5-backend-api-structure)
6. [Mobile App Screens](#6-mobile-app-screens)
7. [Badges System](#7-badges-system)
8. [Refer & Earn System](#8-refer--earn-system)
9. [AI Features](#9-ai-features)
10. [Admin Panel](#10-admin-panel)
11. [Notifications](#11-notifications)
12. [Monetization](#12-monetization)
13. [Offline Mode & Performance](#13-offline-mode--performance)
14. [Social & Community Features](#14-social--community-features)
15. [Reporter / Citizen Journalism](#15-reporter--citizen-journalism)
16. [Analytics & Tracking](#16-analytics--tracking)
17. [Security](#17-security)
18. [Error Monitoring](#18-error-monitoring)
19. [Deployment](#19-deployment)
20. [Timeline](#20-timeline)
21. [Environment Variables](#21-environment-variables)
22. [Design Reference](#22-design-reference)

---

## 1. 🎯 Product Overview

### Product Name
**BuxarLive** — *Buxar ki Dhadkan, Har Khabar Apna*

### Vision
Buxar zile ka pehla AI-powered local news platform jahan log news padhne ke saath rewards bhi kamayein aur apni community ki awaaz bane.

### Platforms
| Platform | Tech | Status |
|----------|------|--------|
| Android App | React Native + Expo | Primary |
| iOS App | React Native + Expo | Secondary |
| Web App (PWA) | React Native Web | Future |
| Admin Panel | React.js + Vite | Internal |

### Key Differentiators
- ✅ Google se 1-click login
- ✅ Badges system — padho aur badge kamao
- ✅ Refer & Earn — dosto ko bulao, paise kamao
- ✅ AI-powered Hindi news summary + TTS audio
- ✅ Hyperlocal — Buxar, Chausa, Dumraon, Brahmpur
- ✅ Citizen Journalism — apni khabar bhejo
- ✅ Offline reading — internet nahi toh bhi padhein
- ✅ WhatsApp-first sharing — viral growth engine
- ✅ Live blog — breaking events real-time

### Success Metrics (6-month targets)
| Metric | Target |
|--------|--------|
| Monthly Active Users | 25,000 |
| Daily Active Users | 8,000 |
| Avg. Session Duration | 4 min |
| D7 Retention | 35% |
| Referrals per User | 2.5 |
| News Published/Day | 30+ |
---

## 2. 🏗️ Tech Stack

> 🎨 **All design tokens, component specs, screen layouts, and animations are defined in [`design.md`](./design.md).**
> Every UI decision below must be implemented using the design system from `design.md` — do not invent colors, spacing, shadows, or component styles.

### Mobile App
```
React Native + Expo SDK 56
├── expo-router              → Navigation
├── nativewind + tailwindcss → TailwindCSS styling (v4)
├── zustand                  → State management
├── @tanstack/react-query    → Server state + caching
├── axios                    → HTTP client
├── @react-native-google-signin/google-signin → Google OAuth
├── expo-notifications       → Push notifications
├── expo-image               → Optimized images
├── @shopify/flash-list      → Fast lists
├── expo secure storage        → Local storage
├── moti                     → Animations
├── expo-av                  → Audio playback (TTS news)
├── expo-speech              → Text-to-speech
├── expo-sharing             → Native share sheet
├── expo-clipboard           → Copy referral code
├── expo-linear-gradient     → UI gradients
├── react-native-reanimated  → Gesture animations
├── @gorhom/bottom-sheet     → Bottom sheet modals
└── socket.io-client         → Real-time (live blog)
```

### Mobile App — Module Architecture
```
src/
├── app/                      ← Expo Router pages
├── modules/
│   ├── auth/                 ← Auth module
│   │   ├── components/       → Reusable UI pieces
│   │   ├── form/             → Form components & validation
│   │   ├── screens/          → Screen-level components
│   │   ├── hooks/            → Custom hooks
│   │   ├── styles/           → Module-specific styles
│   │   └── utils/            → Helpers & types
│   ├── news/                 ← News module
│   │   ├── components/       → News card, banner, etc.
│   │   ├── form/             → Search form, filters
│   │   ├── screens/          → Feed, detail, search screens
│   │   ├── hooks/            → useNews, useFeed, etc.
│   │   ├── styles/           → News-specific styles
│   │   └── utils/            → Formatters, helpers
│   ├── wallet/               ← Wallet / coins module
│   ├── badges/               ← Badges module
│   ├── referral/             ← Refer & Earn module
│   ├── comments/             ← Comments module
│   ├── citizen/              ← Citizen journalism module
│   ├── polls/                ← Polls module
│   └── notifications/        ← Notifications module
├── components/               ← Shared UI components
├── config/                   ← App config
├── constants/                ← Constants, theme
├── lib/                      ← API client, utilities
└── utils/                    ← Global helpers
```

### Backend
```
Node.js + Express.js (Bun runtime)
├── passport                 → Auth middleware
├── passport-google-oauth20  → Google strategy
├── jsonwebtoken             → JWT tokens
├── mongoose                 → MongoDB ODM
├── ioredis (Upstash)        → Caching + sessions
├── socket.io                → Real-time (live blog, comments)
├── node-cron                → Scheduled jobs
├── multer + cloudinary      → Media upload
├── sharp                    → Image compression
├── helmet + cors            → Security
├── winston                  → Logging
├── express-rate-limit       → Rate limiting
├── joi / zod                → Request validation
├── node-cache               → In-memory cache (L1)
├── firebase-admin           → FCM push notifications
├── @sentry/node             → Error monitoring
└── zod                      → Env validation
```

### Backend — Module Architecture
```
src/
├── app.ts                    ← Express app setup
├── server.ts                 ← Entry point
├── configs/                  ← Env, DB, Redis configs
├── constants/                ← App constants
├── types/                    ← Shared TypeScript types
├── lib/                      ← Shared utilities
├── middlewares/              ← Auth, error handler, rate-limit
├── routes/                   ← Top-level route aggregator
├── modules/
│   ├── auth/                 ← Auth module
│   │   ├── auth.router.ts    → Route definitions
│   │   ├── auth.controller.ts→ Request handlers
│   │   ├── auth.service.ts   → Business logic
│   │   └── auth.dao.ts       → Data access (DB queries)
│   ├── news/                 ← News module
│   │   ├── news.router.ts
│   │   ├── news.controller.ts
│   │   ├── news.service.ts
│   │   └── news.dao.ts
│   ├── user/                 ← User module
│   ├── wallet/               ← Wallet / coins
│   ├── badges/               ← Badges system
│   ├── referral/             ← Refer & Earn
│   ├── comments/             ← Comments
│   ├── polls/                ← Polls
│   ├── citizen/              ← Citizen journalism
│   ├── notifications/        ← FCM push
│   ├── search/               ← Search
│   ├── reporters/            ← Reporter profiles
│   └── analytics/            ← Admin analytics
└── jobs/                     ← Cron jobs (scheduler)
```

### Database
```
MongoDB Atlas (Free 512MB → Upgrade M10 at scale)
Redis Upstash  (Free 10k req/day → Pro at scale)
```

### AI
```
Claude API (Anthropic)
├── claude-sonnet-4-20250514  → News summarization
├── claude-sonnet-4-20250514  → Auto-categorization
├── claude-sonnet-4-20250514  → Hindi content generation
└── claude-sonnet-4-20250514  → Fake news detection score
```

### Admin Panel
```
React.js + Vite + TailwindCSS + Recharts + React Table
```

### Third-Party Services
```
Cloudinary      → Image/video CDN + optimization
Firebase        → Push notifications (FCM)
Razorpay        → UPI withdrawal payouts
Google AdMob    → In-app advertising
Sentry          → Error tracking
Mixpanel        → User analytics
```

---

## 3. 🔐 Authentication — Google Login (Passport.js)

### Strategy: Google OAuth 2.0 via Passport.js

#### Why Only Google?
- Simple 1-tap login — no password yaad rakhna
- Buxar users mostly Gmail use karte hain
- Secure aur trusted
- No OTP/SMS cost

---

### Backend Setup

#### Install
```bash
npm install passport passport-google-oauth20 jsonwebtoken express-session
```

#### Passport Configuration
```javascript
// src/config/passport.js
const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const User = require('../models/User');

passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: process.env.GOOGLE_CALLBACK_URL
  },
  async (accessToken, refreshToken, profile, done) => {
    try {
      let user = await User.findOne({ googleId: profile.id });
      
      if (user) {
        user.lastLogin = new Date();
        await user.save();
        return done(null, user);
      }
      
      user = await User.create({
        googleId:   profile.id,
        name:       profile.displayName,
        email:      profile.emails[0].value,
        avatar:     profile.photos[0].value,
        isVerified: true,
        joinedAt:   new Date()
      });

      await awardBadge(user._id, 'WELCOME');

      if (profile._json.referralCode) {
        await processReferral(profile._json.referralCode, user._id);
      }
      
      return done(null, user);
    } catch (err) {
      return done(err, null);
    }
  }
));

passport.serializeUser((user, done) => done(null, user.id));
passport.deserializeUser(async (id, done) => {
  const user = await User.findById(id);
  done(null, user);
});
```

#### Auth Routes
```javascript
// src/routes/auth.routes.js
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));

router.get('/google/callback',
  passport.authenticate('google', { session: false }),
  async (req, res) => {
    const token = jwt.sign(
      { userId: req.user._id, email: req.user.email, role: req.user.role },
      process.env.JWT_SECRET,
      { expiresIn: '30d' }
    );
    const refreshToken = jwt.sign(
      { userId: req.user._id },
      process.env.JWT_REFRESH_SECRET,
      { expiresIn: '90d' }
    );
    res.redirect(`buxarlive://auth/callback?token=${token}&refreshToken=${refreshToken}`);
  }
);

router.post('/refresh', async (req, res) => {
  const { refreshToken } = req.body;
  const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
  const newToken = jwt.sign({ userId: decoded.userId }, process.env.JWT_SECRET, { expiresIn: '30d' });
  res.json({ success: true, token: newToken });
});

router.get('/me', authMiddleware, async (req, res) => {
  const user = await User.findById(req.user.userId).populate('badges.badgeId').select('-googleId');
  res.json({ success: true, data: user });
});

router.post('/logout', authMiddleware, (req, res) => {
  res.json({ success: true, message: 'Logged out' });
});
```

#### Mobile App — Google Auth Flow
```javascript
// mobile/services/auth.service.ts
import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';

WebBrowser.maybeCompleteAuthSession();

export function useGoogleAuth() {
  const [request, response, promptAsync] = Google.useAuthRequest({
    androidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID,
    iosClientId:     process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
    webClientId:     process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
  });

  const signInWithGoogle = async () => {
    const result = await promptAsync();
    if (result.type === 'success') {
      const response = await axios.post('/api/auth/google/mobile', {
        accessToken: result.authentication.accessToken
      });
      await storage.set('token', response.data.token);
      await storage.set('refreshToken', response.data.refreshToken);
      return response.data.user;
    }
  };

  return { signInWithGoogle, loading: !request };
}
```

#### Auth Middleware
```javascript
// src/middleware/auth.middleware.js
const authMiddleware = async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ success: false, message: 'Login karein' });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Token expired' });
  }
};

// Optional auth — works for both guests and logged-in users
const optionalAuth = async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (token) {
    try { req.user = jwt.verify(token, process.env.JWT_SECRET); } catch {}
  }
  next();
};
```

---

## 4. 🗄️ Database Design

### User Model
```javascript
const UserSchema = new mongoose.Schema({
  googleId:     { type: String, unique: true, required: true },
  email:        { type: String, unique: true },
  name:         { type: String, required: true },
  avatar:       { type: String },
  isVerified:   { type: Boolean, default: true },
  
  username:     { type: String, unique: true, sparse: true },
  bio:          { type: String, maxLength: 150 },
  phone:        { type: String },
  
  location: {
    district: { type: String, default: 'Buxar' },
    area:     String,
  },
  
  preferredCategories: [String],
  preferredLanguage:   { type: String, default: 'hindi', enum: ['hindi', 'english'] },
  
  role: { type: String, enum: ['user', 'reporter', 'admin'], default: 'user' },
  
  savedNews:   [{ type: ObjectId, ref: 'News' }],
  likedNews:   [{ type: ObjectId, ref: 'News' }],
  readHistory: [{
    news:   { type: ObjectId, ref: 'News' },
    readAt: { type: Date, default: Date.now }
  }],
  
  badges: [{
    badgeId:  { type: ObjectId, ref: 'Badge' },
    earnedAt: { type: Date, default: Date.now },
    progress: { type: Number, default: 100 }
  }],
  points: { type: Number, default: 0 },
  level:  { type: Number, default: 1 },
  streak: {
    current:   { type: Number, default: 0 },
    longest:   { type: Number, default: 0 },
    lastVisit: { type: Date }
  },
  
  stats: {
    totalNewsRead:  { type: Number, default: 0 },
    totalShares:    { type: Number, default: 0 },
    totalComments:  { type: Number, default: 0 },
    totalLikes:     { type: Number, default: 0 },
    categoriesRead: [String],
    daysActive:     { type: Number, default: 0 }
  },
  
  referral: {
    code:           { type: String, unique: true },
    referredBy:     { type: ObjectId, ref: 'User' },
    referredUsers:  [{ type: ObjectId, ref: 'User' }],
    totalReferrals: { type: Number, default: 0 },
    totalEarned:    { type: Number, default: 0 }
  },
  
  wallet: {
    coins:     { type: Number, default: 0 },
    withdrawn: { type: Number, default: 0 },
    pending:   { type: Number, default: 0 }
  },
  
  fcmToken: String,
  notificationPreferences: {
    breaking:      { type: Boolean, default: true },
    local:         { type: Boolean, default: true },
    dailyDigest:   { type: Boolean, default: true },
    weeklyRecap:   { type: Boolean, default: true },
    badgeEarned:   { type: Boolean, default: true },
    referralBonus: { type: Boolean, default: true }
  },
  
  isActive: { type: Boolean, default: true },
  isBanned: { type: Boolean, default: false },
  banReason: String,
  lastLogin: { type: Date },
  joinedAt:  { type: Date, default: Date.now }
}, { timestamps: true });

UserSchema.pre('save', function(next) {
  if (!this.referral.code) {
    this.referral.code = 'BUX' + this._id.toString().slice(-6).toUpperCase();
  }
  next();
});

UserSchema.index({ 'referral.code': 1 });
UserSchema.index({ email: 1 });
UserSchema.index({ points: -1 }); // leaderboard
```

### News Model
```javascript
const NewsSchema = new mongoose.Schema({
  title:        { type: String, required: true, maxLength: 200 },
  titleHindi:   { type: String },
  slug:         { type: String, unique: true },
  
  summary:      { type: String, maxLength: 500 },
  summaryHindi: { type: String },
  content:      { type: String, required: true },
  contentHindi: { type: String },
  
  featuredImage: {
    url: String, publicId: String, caption: String, width: Number, height: Number
  },
  images: [{ url: String, caption: String }],
  video:  { url: String, thumbnail: String, duration: Number },
  
  // Audio (TTS)
  audio: {
    url:      String,       // Pre-generated TTS audio URL
    duration: Number,       // Seconds
    language: String        // 'hindi' | 'english'
  },
  
  category: {
    type: String,
    enum: ['local', 'crime', 'politics', 'education', 'sports',
           'health', 'employment', 'weather', 'accident',
           'development', 'religion', 'entertainment'],
    required: true
  },
  subcategory: String,
  tags: [String],
  
  location: {
    district:    { type: String, default: 'Buxar' },
    area:        String,
    coordinates: { lat: Number, lng: Number }
  },
  
  reporter:     { type: ObjectId, ref: 'Reporter' },
  reporterName: String,
  submittedBy:  { type: ObjectId, ref: 'User' }, // Citizen journalism
  
  isBreaking:   { type: Boolean, default: false },
  isFeatured:   { type: Boolean, default: false },
  isPublished:  { type: Boolean, default: false },
  isVerified:   { type: Boolean, default: false },
  isTrending:   { type: Boolean, default: false },
  isSponsored:  { type: Boolean, default: false },
  isLiveBlog:   { type: Boolean, default: false }, // Live blog flag
  
  views:       { type: Number, default: 0 },
  uniqueViews: { type: Number, default: 0 },
  shares:      { type: Number, default: 0 },
  likes:       { type: Number, default: 0 },
  saves:       { type: Number, default: 0 },
  comments:    { type: Number, default: 0 },
  readTime:    Number,
  trendScore:  { type: Number, default: 0 }, // Auto-calculated
  
  coinsOnRead:  { type: Number, default: 2 },
  
  metaTitle:       String,
  metaDescription: String,
  
  aiSummary:   String,
  aiCategory:  String,
  aiTags:      [String],
  aiScore:     Number,
  fakeScore:   { type: Number, min: 0, max: 100 }, // AI fake-news probability
  
  publishedAt: Date,
  scheduledAt: Date,
  expiresAt:   Date,
  
  // For live blog
  liveBlogUpdates: [{
    content:   String,
    addedAt:   { type: Date, default: Date.now },
    addedBy:   { type: ObjectId, ref: 'User' }
  }]
}, { timestamps: true });

NewsSchema.index({ category: 1, publishedAt: -1 });
NewsSchema.index({ 'location.district': 1 });
NewsSchema.index({ isBreaking: 1 });
NewsSchema.index({ isTrending: 1, trendScore: -1 });
NewsSchema.index({ title: 'text', content: 'text', tags: 'text' });
NewsSchema.index({ publishedAt: -1 });
```

### Comment Model
```javascript
const CommentSchema = new mongoose.Schema({
  newsId:   { type: ObjectId, ref: 'News', required: true, index: true },
  userId:   { type: ObjectId, ref: 'User', required: true },
  parentId: { type: ObjectId, ref: 'Comment' }, // For replies
  
  text:     { type: String, required: true, maxLength: 500 },
  likes:    { type: Number, default: 0 },
  likedBy:  [{ type: ObjectId, ref: 'User' }],
  
  isEdited:  { type: Boolean, default: false },
  isDeleted: { type: Boolean, default: false },
  isHidden:  { type: Boolean, default: false },  // Admin hidden
  
  reports: [{
    userId: { type: ObjectId, ref: 'User' },
    reason: String,
    at:     Date
  }],
  
  createdAt: { type: Date, default: Date.now }
}, { timestamps: true });
```

### Reporter Model *(was missing)*
```javascript
const ReporterSchema = new mongoose.Schema({
  userId:      { type: ObjectId, ref: 'User', required: true, unique: true },
  name:        { type: String, required: true },
  nameHindi:   String,
  bio:         String,
  avatar:      String,
  phone:       String,
  email:       String,
  
  beat:        [String],     // ['crime', 'politics', 'sports']
  coverageArea: [String],    // ['Buxar', 'Chausa', 'Dumraon']
  
  isVerified:  { type: Boolean, default: false },
  isActive:    { type: Boolean, default: true },
  
  stats: {
    totalNews:    { type: Number, default: 0 },
    totalViews:   { type: Number, default: 0 },
    totalShares:  { type: Number, default: 0 }
  },
  
  socialLinks: {
    twitter:   String,
    facebook:  String,
    instagram: String
  },
  
  joinedAt: { type: Date, default: Date.now }
}, { timestamps: true });
```

### Withdrawal Model *(was missing)*
```javascript
const WithdrawalSchema = new mongoose.Schema({
  userId:  { type: ObjectId, ref: 'User', required: true },
  amount:  { type: Number, required: true },         // INR amount
  coins:   { type: Number, required: true },         // Coins deducted
  
  upi:     { type: String, required: true },         // User UPI ID
  name:    { type: String, required: true },
  
  status: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'rejected'],
    default: 'pending'
  },
  
  razorpayPayoutId: String,
  rejectionReason:  String,
  
  requestedAt:  { type: Date, default: Date.now },
  processedAt:  Date,
  completedAt:  Date
}, { timestamps: true });
```

### Poll Model *(new — engagement feature)*
```javascript
const PollSchema = new mongoose.Schema({
  question:      { type: String, required: true },
  questionHindi: String,
  
  options: [{
    text:      String,
    textHindi: String,
    votes:     { type: Number, default: 0 },
    voters:    [{ type: ObjectId, ref: 'User' }]
  }],
  
  newsId:    { type: ObjectId, ref: 'News' },     // Attached to news (optional)
  createdBy: { type: ObjectId, ref: 'User' },
  
  totalVotes:  { type: Number, default: 0 },
  expiresAt:   Date,
  isActive:    { type: Boolean, default: true },
  
  createdAt: { type: Date, default: Date.now }
});
```

### Live Blog Update Model *(new)*
```javascript
const LiveBlogSchema = new mongoose.Schema({
  newsId:    { type: ObjectId, ref: 'News', required: true },
  content:   { type: String, required: true },
  image:     String,
  addedBy:   { type: ObjectId, ref: 'User' },
  isPinned:  { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});
```

### Badge Model
```javascript
const BadgeSchema = new mongoose.Schema({
  code:        { type: String, unique: true, required: true },
  name:        { type: String, required: true },
  nameHindi:   String,
  description: String,
  icon:        String,
  color:       String,
  
  category: {
    type: String,
    enum: ['reading', 'sharing', 'streak', 'referral',
           'commenting', 'level', 'special', 'location']
  },
  rarity: {
    type: String,
    enum: ['common', 'rare', 'epic', 'legendary'],
    default: 'common'
  },
  
  requirement: {
    type:  String,
    count: Number,
    extra: Object
  },
  
  pointsReward: { type: Number, default: 0 },
  coinsReward:  { type: Number, default: 0 },
  
  isActive:  { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now }
});
```

### Referral & Coin Transaction Models
```javascript
const ReferralTransactionSchema = new mongoose.Schema({
  referrer:       { type: ObjectId, ref: 'User', required: true },
  referred:       { type: ObjectId, ref: 'User', required: true },
  referralCode:   String,
  referrerCoins:  { type: Number, default: 50 },
  referredCoins:  { type: Number, default: 20 },
  milestoneBonus: { type: Number, default: 0 },
  status: { type: String, enum: ['pending', 'completed', 'invalid'], default: 'pending' },
  completedAt: Date,
  createdAt:   { type: Date, default: Date.now }
});

const CoinTransactionSchema = new mongoose.Schema({
  userId:      { type: ObjectId, ref: 'User', required: true },
  type:        { type: String, enum: ['earned', 'spent', 'withdrawn', 'bonus', 'referral'] },
  amount:      { type: Number, required: true },
  description: String,
  reference:   String,
  balance:     Number,
  createdAt:   { type: Date, default: Date.now }
});
```

### Citizen News Submission Model *(new)*
```javascript
const CitizenSubmissionSchema = new mongoose.Schema({
  userId:      { type: ObjectId, ref: 'User', required: true },
  title:       { type: String, required: true },
  description: { type: String, required: true },
  images:      [String],
  video:       String,
  location:    { district: String, area: String },
  category:    String,
  
  status: {
    type: String,
    enum: ['pending', 'reviewing', 'approved', 'rejected', 'published'],
    default: 'pending'
  },
  
  reviewedBy:   { type: ObjectId, ref: 'User' },
  reviewNote:   String,
  publishedNews:{ type: ObjectId, ref: 'News' }, // If converted to full news
  
  // Reward for approved submission
  coinsAwarded: { type: Number, default: 0 },
  
  submittedAt:  { type: Date, default: Date.now }
});
```

---

## 5. 🔌 Backend API Structure

### Auth APIs
```
GET  /api/auth/google                → Google login redirect
GET  /api/auth/google/callback       → Google OAuth callback
POST /api/auth/google/mobile         → Mobile token verify
POST /api/auth/refresh               → Refresh JWT
GET  /api/auth/me                    → Current user
POST /api/auth/logout                → Logout
DELETE /api/auth/account             → Delete account (GDPR)
```

### News APIs
```
GET  /api/news                       → All news (paginated, filterable)
GET  /api/news/breaking              → Breaking news
GET  /api/news/trending              → Trending news
GET  /api/news/featured              → Featured news
GET  /api/news/for-you               → Personalized feed (logged-in)
GET  /api/news/:id                   → News detail
GET  /api/news/:id/related           → Related news
GET  /api/news/category/:slug        → By category
GET  /api/news/location/:area        → By location
GET  /api/news/tag/:tag              → By tag
POST /api/news/:id/view              → Track view + award coins
POST /api/news/:id/like              → Like/unlike
POST /api/news/:id/share             → Track share + award coins
POST /api/news/:id/save              → Save/unsave
GET  /api/news/:id/live              → Live blog updates (SSE)
```

### User APIs
```
GET  /api/user/profile               → Get my profile
PUT  /api/user/profile               → Update profile
GET  /api/user/:id/profile           → Get other user's public profile
GET  /api/user/saved                 → Saved news
GET  /api/user/history               → Read history
GET  /api/user/stats                 → User stats
PUT  /api/user/preferences           → Update preferences
PUT  /api/user/fcm-token             → Update FCM token
PUT  /api/user/location              → Update location
DELETE /api/user/history             → Clear read history
```

### Badge APIs
```
GET  /api/badges                     → All badges list
GET  /api/badges/my                  → My earned badges
GET  /api/badges/:id                 → Badge detail
GET  /api/badges/leaderboard         → Top users by points
GET  /api/badges/progress            → My badge progress (% to next)
POST /api/badges/check               → Check & award new badges (internal)
```

### Referral APIs
```
GET  /api/referral/my-code           → Get my referral code
GET  /api/referral/stats             → My referral stats
GET  /api/referral/history           → Referral history
POST /api/referral/apply             → Apply referral code (after signup)
GET  /api/referral/leaderboard       → Top referrers
```

### Wallet APIs
```
GET  /api/wallet/balance             → Current coins balance
GET  /api/wallet/transactions        → Transaction history
POST /api/wallet/withdraw            → Withdraw request (UPI)
GET  /api/wallet/withdrawal-history  → Past withdrawals
GET  /api/wallet/rates               → Coin → INR conversion rates
```

### Comment APIs
```
GET    /api/comments/:newsId         → Get comments (paginated)
POST   /api/comments/:newsId         → Add comment + award coins
PUT    /api/comments/:id             → Edit comment
DELETE /api/comments/:id             → Delete own comment
POST   /api/comments/:id/like        → Like comment
POST   /api/comments/:id/report      → Report comment
GET    /api/comments/:id/replies     → Get replies
```

### Search APIs
```
GET  /api/search?q=query             → Search news
GET  /api/search/suggestions?q=      → Autocomplete
GET  /api/search/trending            → Trending searches
```

### Poll APIs *(new)*
```
GET  /api/polls/active               → Active polls
POST /api/polls/:id/vote             → Vote on poll
GET  /api/polls/:id/results          → Poll results
```

### Citizen Journalism APIs *(new)*
```
POST /api/citizen/submit             → Submit news tip + media
GET  /api/citizen/my-submissions     → My submissions & status
GET  /api/citizen/submission/:id     → Submission detail
```

### Reporter APIs *(new)*
```
GET  /api/reporters                  → All reporters list
GET  /api/reporters/:id              → Reporter profile + their news
```

### Admin APIs
```
# News Management
POST   /api/admin/news               → Create news
PUT    /api/admin/news/:id           → Update news
DELETE /api/admin/news/:id           → Delete news
PUT    /api/admin/news/:id/publish   → Publish/unpublish toggle
PUT    /api/admin/news/:id/breaking  → Set breaking news
POST   /api/admin/news/:id/ai        → AI enhance (summary, tags)
POST   /api/admin/news/:id/live      → Add live blog update

# User Management
GET    /api/admin/users              → All users (search, filter)
GET    /api/admin/users/:id          → User detail
PUT    /api/admin/users/:id/ban      → Ban/unban user
PUT    /api/admin/users/:id/role     → Change role
GET    /api/admin/users/:id/coins    → User coin history

# Badge Management
POST   /api/admin/badge              → Create badge
PUT    /api/admin/badge/:id          → Update badge
DELETE /api/admin/badge/:id          → Delete badge

# Analytics
GET    /api/admin/analytics/overview    → Dashboard stats
GET    /api/admin/analytics/news        → News performance
GET    /api/admin/analytics/users       → User growth
GET    /api/admin/analytics/revenue     → Revenue metrics

# Notifications
POST   /api/admin/notifications/send    → Send push notification
POST   /api/admin/notifications/topic   → Send to topic (breaking, local)

# Withdrawals
GET    /api/admin/withdrawals           → Pending withdrawals list
PUT    /api/admin/withdrawal/:id        → Approve/reject

# Citizen Submissions
GET    /api/admin/submissions           → Pending citizen submissions
PUT    /api/admin/submissions/:id       → Review (approve/reject)

# Poll Management
POST   /api/admin/polls                 → Create poll
PUT    /api/admin/polls/:id             → Update poll
DELETE /api/admin/polls/:id             → Delete poll
```

---

## 6. 📱 Mobile App Screens

> 🎨 **Every screen below has a detailed spec in [`design.md`](./design.md) (Section 9 — Screen Layouts).**
> This includes pixel-level layouts, component placement, spacing, colors, and behavior. Implement exactly as specced — do not improvise layouts.

### Auth Flow
```
Splash Screen (2 sec — logo animation)
      ↓
Onboarding (3 slides — first time only)
  → Slide 1: "Buxar ki Taza Khabar" — local news USP
  → Slide 2: "Padho aur Kamao" — coins + badges
  → Slide 3: "Dosto ko Bulao" — refer & earn
      ↓
Login Screen
  [G] Continue with Google  ← single CTA button
      ↓
Referral Code Screen (optional — skip allowed)
  "Kisi ne bheja code? Enter karein"
      ↓
Location Setup
  Select: Buxar / Chausa / Dumraon / Brahmpur / Sadar
      ↓
Interest Selection (5 categories from list)
      ↓
Home Feed  ✓
```

### Bottom Tab Navigation
```
🏠 Home     📰 Categories     🔔 Notifications     👤 Profile
```

### Screen List (Complete)

#### Home Tab
| Screen | Components |
|--------|-----------|
| Home Feed | Breaking news banner, Trending strip, For You feed, Live poll widget, Category filter chips |
| News Detail | Full article, AI summary card, Audio player (TTS), Image gallery, Related news, Like/Save/Share bar, Comments section |
| Live Blog | Real-time updates stream, Pinned update, Socket.io live feed |
| Category Browse | Grid view of categories |
| Tag Page | All news by tag |
| Location Page | News by area (Chausa / Dumraon etc.) |
| Search Screen | Search bar, Suggestions, Trending searches, Results |
| Poll Screen | Active poll, Vote UI, Results chart |

#### Notifications Tab
| Screen | Components |
|--------|-----------|
| Notifications List | Breaking, Badge earned, Referral bonus, Daily digest |
| Notification Detail | Deep-link to relevant screen |

#### Profile Tab
| Screen | Components |
|--------|-----------|
| My Profile | Avatar, Name, Level bar, Points, Badges shelf |
| Edit Profile | Name, Bio, Phone, Location, Categories |
| My Badges | All earned badges grid, Progress to next badges |
| Leaderboard | Top readers by points (weekly / all-time) |
| Saved News | Saved articles list |
| Read History | Past articles with dates |
| My Stats | Reading chart, Streak calendar, Category breakdown |
| Refer & Earn | My code, Share button, Referral count, Coin earned, Leaderboard |
| Wallet | Coin balance, Transaction history, Withdraw button |
| Withdraw Screen | UPI entry, Amount, Confirm |
| Citizen Submit | "Khabar Bhejo" form — title, description, photo/video, location |
| My Submissions | Status of submitted tips |
| Settings | Notifications, Language, Dark mode, Account |
| Help & FAQ | Common questions |

### Key Screen Specs

#### Home Feed Screen
```
┌─────────────────────────────────┐
│  [🔴 BREAKING] Buxar mein...   │  ← Scrolling ticker
├─────────────────────────────────┤
│  [  FEATURED IMAGE  ]           │  ← Hero card (big)
│  Politics • 5 min ago           │
│  Buxar mein badi khabar...      │
│  👁 12k  ❤ 340  🔖              │
├─────────────────────────────────┤
│  🔥 Trending Today              │
│  [card][card][card] →           │  ← Horizontal scroll
├─────────────────────────────────┤
│  All | Local | Crime | Sports   │  ← Category chips
├─────────────────────────────────┤
│  [News Card]                    │  ← Vertical feed
│  [News Card]                    │
│  [AD BANNER]                    │  ← AdMob
│  [News Card]                    │
│  [POLL CARD] "Aapka kya...")    │  ← Embedded poll
│  [News Card]                    │
└─────────────────────────────────┘
```

#### News Detail Screen
```
┌─────────────────────────────────┐
│  ← Back        🔖  ⋮           │
│  [FEATURED IMAGE]               │
│  🔴 Breaking  •  Crime          │
│  Buxar mein badi durghatna...   │
│                                 │
│  ╔═══════════════════════╗      │
│  ║ 🤖 AI Summary          ║      │  ← Claude AI
│  ║ "Is khabar ka saransh" ║      │
│  ╚═══════════════════════╝      │
│                                 │
│  [▶ 2:30] Audio sunein         │  ← TTS Player
│                                 │
│  Full article text...           │
│  ...                            │
│  ...                            │
│                                 │
│  🏷 Tags: #buxar #crime         │
│  📰 By Ramesh Kumar             │
│                                 │
│  ─────── Related News ──────    │
│  [card][card]                   │
│                                 │
│  ─── 48 Comments ───            │
│  [comment list]                 │
│                                 │
├─────────────────────────────────┤
│  ❤️ Like  💬 Comment  📤 Share  │  ← Sticky bar
└─────────────────────────────────┘
```

### Deep Linking Setup
```javascript
// app.json (Expo)
{
  "expo": {
    "scheme": "buxarlive",
    "intentFilters": [
      {
        "action": "VIEW",
        "data": [{ "scheme": "https", "host": "buxarlive.in" }],
        "category": ["BROWSABLE", "DEFAULT"]
      }
    ]
  }
}

// Deep link routes:
// buxarlive://auth/callback        → After Google login
// buxarlive://news/:id             → News detail
// buxarlive://refer/:code          → Referral link
// buxarlive://category/:slug       → Category page
// https://buxarlive.in/news/:slug  → Web share URL
```

---

## 7. 🏆 Badges System

### Badge Tiers & Visual
| Rarity | Color | Frame |
|--------|-------|-------|
| Common | Gray `#9E9E9E` | Bronze ring |
| Rare | Blue `#2196F3` | Silver ring + glow |
| Epic | Purple `#9C27B0` | Gold ring + particles |
| Legendary | Orange `#FF6F00` | Rainbow + animation |

### Complete Badge Catalog

#### 📖 Reading Badges
| Code | Name | Hindi | Requirement | Reward |
|------|------|-------|-------------|--------|
| `FIRST_READ` | First Step | पहला कदम | Read 1 news | 5 coins, Common |
| `READER_10` | Khabar Dost | ख़बर दोस्त | Read 10 news | 10 coins, Common |
| `READER_50` | Khabar Prem | ख़बर प्रेमी | Read 50 news | 25 coins, Rare |
| `READER_100` | Khabar Guru | ख़बर गुरु | Read 100 news | 50 coins, Rare |
| `READER_500` | Khabar Pandit | ख़बर पंडित | Read 500 news | 150 coins, Epic |
| `READER_1000` | Khabar Samrat | ख़बर सम्राट | Read 1000 news | 500 coins, Legendary |

#### 🔥 Streak Badges
| Code | Name | Hindi | Requirement | Reward |
|------|------|-------|-------------|--------|
| `STREAK_3` | Niyamit | नियमित | 3-day streak | 15 coins, Common |
| `STREAK_7` | Saptivaari | सप्ताहिक | 7-day streak | 30 coins, Rare |
| `STREAK_30` | Mahaniyamit | महानियमित | 30-day streak | 100 coins, Epic |
| `STREAK_100` | Anant Pathaak | अनंत पाठक | 100-day streak | 500 coins, Legendary |

#### 📤 Sharing Badges
| Code | Name | Hindi | Requirement | Reward |
|------|------|-------|-------------|--------|
| `SHARER_1` | Prachar Sevak | प्रचार सेवक | Share 1 news | 5 coins, Common |
| `SHARER_25` | Sandesh Vahak | संदेश वाहक | Share 25 news | 40 coins, Rare |
| `SHARER_100` | Viral Veer | वायरल वीर | Share 100 news | 150 coins, Epic |

#### 💬 Comment Badges
| Code | Name | Hindi | Requirement | Reward |
|------|------|-------|-------------|--------|
| `COMMENTER_1` | Pehli Awaaz | पहली आवाज़ | First comment | 5 coins, Common |
| `COMMENTER_50` | Charcha Mantri | चर्चा मंत्री | 50 comments | 75 coins, Rare |

#### 👥 Referral Badges
| Code | Name | Hindi | Requirement | Reward |
|------|------|-------|-------------|--------|
| `REFER_1` | Dost Laao | दोस्त लाओ | 1 referral | 50 coins, Common |
| `REFER_5` | Mandal Nirmataa | मंडल निर्माता | 5 referrals | 200 coins, Rare |
| `REFER_25` | Samudaay Netaa | समुदाय नेता | 25 referrals | 750 coins, Epic |
| `REFER_100` | Viral Mastermind | — | 100 referrals | 2000 coins, Legendary |

#### 🌍 Location Badges
| Code | Name | Hindi | Requirement | Reward |
|------|------|-------|-------------|--------|
| `BUXAR_BORN` | Buxar Wala | बक्सर वाला | Set location Buxar | 10 coins, Common |
| `EXPLORER` | Sthaniya Khoji | स्थानीय खोजी | Read from 4 areas | 30 coins, Rare |

#### ⭐ Special Badges
| Code | Name | Hindi | Requirement | Reward |
|------|------|-------|-------------|--------|
| `WELCOME` | Swagat | स्वागत | First login | 20 coins, Common |
| `EARLY_BIRD` | Pratham Pathaak | प्रथम पाठक | Join in first 1000 users | 100 coins, Rare |
| `CITIZEN_REPORTER` | Naagrik Samvaddataa | नागरिक संवाददाता | First approved tip | 75 coins, Rare |
| `POLL_VOTER` | Matdata | मतदाता | First poll vote | 5 coins, Common |

### Badge Award Logic
```javascript
// src/services/badge.service.js
const checkAndAwardBadges = async (userId, event, data = {}) => {
  const user = await User.findById(userId).populate('badges.badgeId');
  const earned = user.badges.map(b => b.badgeId?.code);
  const toAward = [];

  switch (event) {
    case 'NEWS_READ':
      const readCount = user.stats.totalNewsRead;
      if (readCount >= 1    && !earned.includes('FIRST_READ'))  toAward.push('FIRST_READ');
      if (readCount >= 10   && !earned.includes('READER_10'))   toAward.push('READER_10');
      if (readCount >= 50   && !earned.includes('READER_50'))   toAward.push('READER_50');
      if (readCount >= 100  && !earned.includes('READER_100'))  toAward.push('READER_100');
      if (readCount >= 500  && !earned.includes('READER_500'))  toAward.push('READER_500');
      if (readCount >= 1000 && !earned.includes('READER_1000')) toAward.push('READER_1000');
      break;

    case 'STREAK_UPDATED':
      const streak = user.streak.current;
      if (streak >= 3   && !earned.includes('STREAK_3'))   toAward.push('STREAK_3');
      if (streak >= 7   && !earned.includes('STREAK_7'))   toAward.push('STREAK_7');
      if (streak >= 30  && !earned.includes('STREAK_30'))  toAward.push('STREAK_30');
      if (streak >= 100 && !earned.includes('STREAK_100')) toAward.push('STREAK_100');
      break;

    case 'REFERRAL_COMPLETED':
      const refs = user.referral.totalReferrals;
      if (refs >= 1   && !earned.includes('REFER_1'))   toAward.push('REFER_1');
      if (refs >= 5   && !earned.includes('REFER_5'))   toAward.push('REFER_5');
      if (refs >= 25  && !earned.includes('REFER_25'))  toAward.push('REFER_25');
      if (refs >= 100 && !earned.includes('REFER_100')) toAward.push('REFER_100');
      break;
  }

  for (const code of toAward) {
    await awardBadge(userId, code);
  }
};

const awardBadge = async (userId, code) => {
  const badge = await Badge.findOne({ code });
  if (!badge) return;

  await User.findByIdAndUpdate(userId, {
    $push: { badges: { badgeId: badge._id } },
    $inc: { points: badge.pointsReward, 'wallet.coins': badge.coinsReward }
  });

  // Send push notification
  await sendNotification(userId, {
    title: `🏆 Badge mila! ${badge.name}`,
    body:  `${badge.nameHindi} — ${badge.description}`,
    data:  { type: 'BADGE', badgeId: badge._id }
  });

  // Record coin transaction
  await CoinTransaction.create({
    userId, type: 'bonus',
    amount: badge.coinsReward,
    description: `Badge: ${badge.name}`,
    reference: badge._id.toString()
  });
};
```

### Level System
```
Level 1: 0–99 points        → "Naaya Paathak" (नया पाठक)
Level 2: 100–299 points     → "Niyamit Paathak" (नियमित पाठक)
Level 3: 300–699 points     → "Khabar Prem" (ख़बर प्रेम)
Level 4: 700–1499 points    → "Khabar Guru" (ख़बर गुरु)
Level 5: 1500–2999 points   → "Sthaniya Hero" (स्थानीय हीरो)
Level 6: 3000+ points       → "Buxar ka Sitara" (बक्सर का सितारा)
```

---

## 8. 💰 Refer & Earn System

### Coin Economics
| Action | Coins Earned |
|--------|-------------|
| Read a news article | 2 coins |
| Read for > 60 seconds | +1 bonus coin |
| Share a news | 5 coins |
| First comment on news | 3 coins |
| Daily login streak bonus | streak_days × 1 coin |
| Refer a new user | 50 coins |
| New user joins via your link | 20 coins (to them) |
| Citizen tip approved | 75 coins |
| Vote on poll | 1 coin |
| Watch ad voluntarily | 10 coins |

### Coin → INR Conversion
```
Minimum withdrawal: 500 coins = ₹50
1000 coins = ₹100
Conversion rate: 10 coins = ₹1

Maximum withdrawal per month: ₹500
```

### Referral Flow
```
1. User A opens app → gets unique code "BUX3F9A2B"
2. User A shares WhatsApp message:
   "Buxar ki sab khabar ek jagah! BuxarLive download karo
    aur mere code BUX3F9A2B se join karo — 20 free coins milenge! 
    👉 https://buxarlive.in/r/BUX3F9A2B"

3. User B clicks link → App Store redirect
4. User B downloads & opens app
5. Deep link → Referral code auto-filled on signup
6. User B completes Google login
7. System:
   a. Validates code — is referrer real & active?
   b. Is User B truly new? (email check)
   c. Awards User B: 20 coins + "Swagat" badge
   d. Awards User A: 50 coins
   e. Checks User A milestone (every 10 referrals: +200 bonus coins)
8. Both get push notification
```

### Milestone Bonuses
| Referrals | Bonus Coins | Badge |
|-----------|-------------|-------|
| 1st | — | REFER_1 badge |
| 5th | +100 | REFER_5 badge |
| 10th | +200 | — |
| 25th | +500 | REFER_25 badge |
| 50th | +1000 | — |
| 100th | +2000 | REFER_100 badge |

### Anti-Fraud Rules
```javascript
const validateReferral = async (referralCode, newUserId) => {
  // 1. Code must exist
  const referrer = await User.findOne({ 'referral.code': referralCode });
  if (!referrer) throw new Error('Invalid code');
  
  // 2. Can't refer yourself
  if (referrer._id.equals(newUserId)) throw new Error('Self-referral');
  
  // 3. New user must not have referred before
  const newUser = await User.findById(newUserId);
  if (newUser.referral.referredBy) throw new Error('Already referred');
  
  // 4. Device fingerprint check (prevent multi-account abuse)
  // 5. IP rate limiting — max 3 referrals from same IP per day
  
  return referrer;
};
```

### Withdrawal Process
```
1. User taps "Withdraw" (min 500 coins)
2. Enters UPI ID + confirms amount
3. System:
   a. Deducts coins (marks as "pending")
   b. Creates Withdrawal record
   c. Admin gets notification
4. Admin reviews in panel → Approves → Razorpay payout API
5. User gets SMS + push notification on completion
6. If rejected: coins returned + reason shown
```

---

## 9. 🤖 AI Features

### 9.1 News AI Summary (Claude API)
```javascript
// src/services/ai.service.js
const Anthropic = require('@anthropic-ai/sdk');
const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const generateHindiSummary = async (newsContent, newsTitle) => {
  const message = await client.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 300,
    messages: [{
      role: "user",
      content: `Tum ek news editor ho. Neeche di gayi English/Hindi news ka 3-4 line mein saral Hindi summary likho.
      
      Headline: ${newsTitle}
      Content: ${newsContent}
      
      Rules:
      - Seedha Buxar/Bihar ke readers ke liye likho
      - Simple Hinglish use kar sakte ho
      - Maximum 4 sentences
      - Most important facts pehle
      - No markdown, just plain text`
    }]
  });
  return message.content[0].text;
};
```

### 9.2 Auto-Categorization
```javascript
const autoCategorizNews = async (title, content) => {
  const message = await client.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 50,
    messages: [{
      role: "user",
      content: `Classify this news into exactly ONE category.
      
      Categories: local, crime, politics, education, sports, health, 
                  employment, weather, accident, development, religion, entertainment
      
      Title: ${title}
      
      Reply with ONLY the category word, nothing else.`
    }]
  });
  return message.content[0].text.trim().toLowerCase();
};
```

### 9.3 Fake News Probability Score
```javascript
const getFakeNewsScore = async (title, content) => {
  const message = await client.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 100,
    messages: [{
      role: "user",
      content: `You are a fact-checking assistant. Analyze this news for potential misinformation indicators.
      
      Title: ${title}
      Content: ${content.substring(0, 1000)}
      
      Reply with JSON only: {"score": 0-100, "reason": "one line explanation"}
      where 0 = very credible, 100 = very likely fake.`
    }]
  });
  try {
    return JSON.parse(message.content[0].text);
  } catch {
    return { score: 50, reason: "Unable to analyze" };
  }
};
```

### 9.4 Auto-Tag Generation
```javascript
const generateTags = async (title, content) => {
  const message = await client.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 100,
    messages: [{
      role: "user",
      content: `Generate 5 relevant hashtags for this news article about Buxar, Bihar.
      Title: ${title}
      
      Reply with JSON array only: ["tag1", "tag2", "tag3", "tag4", "tag5"]
      Use lowercase Hindi/English words, no # symbol.`
    }]
  });
  try {
    return JSON.parse(message.content[0].text);
  } catch {
    return [];
  }
};
```

### 9.5 Text-to-Speech Audio
```javascript
// Pre-generate audio for published news (cron job)
const generateNewsAudio = async (news) => {
  // Use Expo Speech API on client side (free)
  // OR use Google Cloud TTS on backend for pre-generated audio
  // Strategy: generate on-demand, cache to Cloudinary

  const textToRead = `${news.titleHindi || news.title}. 
    ${news.summaryHindi || news.summary}. 
    ${news.contentHindi?.substring(0, 500) || news.content.substring(0, 500)}`;
  
  // Client-side (Expo Speech — free, no server needed):
  // expo-speech speaks the text natively on device
  
  return { text: textToRead, language: 'hi-IN' };
};
```

### 9.6 Personalized Feed Algorithm
```javascript
// src/services/feed.service.js
const getPersonalizedFeed = async (userId, page = 1, limit = 20) => {
  const user = await User.findById(userId);
  
  // Scoring factors:
  // 1. Preferred categories (weight: 0.4)
  // 2. Location match (weight: 0.3)
  // 3. Trending score (weight: 0.2)
  // 4. Recency (weight: 0.1)
  
  const pipeline = [
    { $match: { isPublished: true, expiresAt: { $gt: new Date() } } },
    { $addFields: {
      personalScore: {
        $add: [
          { $multiply: [
            { $cond: [{ $in: ['$category', user.preferredCategories] }, 1, 0] },
            40
          ]},
          { $multiply: [
            { $cond: [{ $eq: ['$location.area', user.location.area] }, 1, 0] },
            30
          ]},
          { $multiply: ['$trendScore', 0.2] },
          { $multiply: [
            { $divide: [1, { $add: [1, { $divide: [
              { $subtract: [new Date(), '$publishedAt'] },
              3600000  // hours since published
            ]}]}] },
            10
          ]}
        ]
      }
    }},
    { $sort: { personalScore: -1, publishedAt: -1 } },
    { $skip: (page - 1) * limit },
    { $limit: limit }
  ];
  
  return News.aggregate(pipeline);
};
```

---

## 10. 🖥️ Admin Panel

### Dashboard Overview
```
┌───────────────────────────────────────────────────┐
│  BuxarLive Admin         [Reporter] [Admin]  Logout│
├────────────┬──────────────────────────────────────┤
│            │  📊 Dashboard Overview                │
│  📰 News   │  ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐│
│  👤 Users  │  │ 892  │ │12.4k │ │ 348  │ │ ₹920 │ │
│  🏆 Badges │  │News  │ │Users │ │Today │ │Pend. │ │
│  💰 Wallet │  │Pub.  │ │Total │ │Views │ │W/D   │ │
│  📣 Notif. │  └──────┘ └──────┘ └──────┘ └──────┘ │
│  📊 Stats  │                                       │
│  ⚙️ Settings│  [Views Chart — 7 days]              │
│            │                                       │
│            │  [Top News Today]  [New Users Today]  │
└────────────┴──────────────────────────────────────┘
```

### News Editor
```
Fields:
├── Title (English)
├── Title (Hindi)
├── Category (dropdown)
├── Location (district + area)
├── Content (Rich text editor — Quill.js)
├── Content Hindi
├── Featured Image (Cloudinary upload)
├── Additional Images
├── Video URL
├── Tags (auto-suggest from AI)
├── Reporter (dropdown)
├── Breaking? Toggle
├── Featured? Toggle
├── Sponsored? Toggle
├── Coins on Read (default: 2)
├── Schedule Publish (datetime picker)
├── Expiry Date
└── [AI Enhance] button → auto-fills summary, tags, category
```

### Citizen Submission Review
```
List view with filters: All / Pending / Approved / Rejected
Each card shows:
  - User info (name, avatar, submission count)
  - Title + description preview
  - Submitted images/video
  - Location
  - Category suggestion
  - [Approve + Convert to News] [Reject + Reason] buttons
```

### Analytics Dashboard
```javascript
// Key metrics tracked:
{
  overview: {
    totalUsers, activeToday, newToday,
    totalNews, publishedToday,
    totalViews, viewsToday,
    totalCoinsAwarded, totalWithdrawals
  },
  newsPerformance: {
    topNewsByViews: [],      // Top 10
    topNewsByShares: [],
    categoryBreakdown: {},   // Pie chart
    viewsByHour: []          // Line chart
  },
  userMetrics: {
    dailyActiveUsers: [],    // 30-day graph
    retentionD1D7D30: {},
    topReferrers: [],
    badgeDistribution: {}
  }
}
```

---

## 11. 🔔 Notifications

### Notification Types
| Type | Trigger | Title Example |
|------|---------|---------------|
| `BREAKING` | Admin marks news breaking | "🔴 Breaking: Buxar mein..." |
| `BADGE_EARNED` | User earns badge | "🏆 Naya badge mila: Khabar Guru!" |
| `REFERRAL_SUCCESS` | Referral completes | "🎉 Ramesh ne join kiya! +50 coins" |
| `DAILY_DIGEST` | 8 AM every day | "☀️ Aaj ki top 5 khabar" |
| `WEEKLY_RECAP` | Sunday 6 PM | "📊 Is hafte aapne 42 khabar padhi" |
| `STREAK_REMINDER` | User inactive 22h | "🔥 Streak tutne wali hai! 2 ghante bache" |
| `WITHDRAWAL_STATUS` | Withdrawal processed | "✅ ₹100 aapke UPI pe bhej diya" |
| `COIN_EARNED` | Coin transaction | "💰 +5 coins — Share karne ke liye" |
| `LIVE_UPDATE` | Live blog updated | "📡 LIVE: Buxar mein naya update" |

### FCM Implementation
```javascript
// src/services/notification.service.js
const admin = require('firebase-admin');

const sendToUser = async (userId, { title, body, data = {} }) => {
  const user = await User.findById(userId).select('fcmToken notificationPreferences');
  if (!user?.fcmToken) return;
  
  const type = data.type;
  const prefKey = {
    BREAKING: 'breaking', BADGE_EARNED: 'badgeEarned',
    REFERRAL_SUCCESS: 'referralBonus', DAILY_DIGEST: 'dailyDigest'
  }[type];
  
  if (prefKey && !user.notificationPreferences[prefKey]) return;

  await admin.messaging().send({
    token: user.fcmToken,
    notification: { title, body },
    data: { ...data, click_action: 'FLUTTER_NOTIFICATION_CLICK' },
    android: { priority: 'high', notification: { icon: 'ic_notification', color: '#E53935' } },
    apns: { payload: { aps: { badge: 1, sound: 'default' } } }
  });
};

const sendToTopic = async (topic, { title, body, data = {} }) => {
  // Topics: 'breaking', 'buxar', 'chausa', 'dumraon', 'brahmpur'
  await admin.messaging().send({
    topic,
    notification: { title, body },
    data
  });
};
```

### Scheduled Jobs (node-cron)
```javascript
// src/jobs/scheduler.js
const cron = require('node-cron');

// Daily digest — 8 AM IST
cron.schedule('0 8 * * *', async () => {
  const top5 = await News.find({ isPublished: true })
    .sort({ views: -1 }).limit(5).select('title slug');
  
  await sendToTopic('all', {
    title: '☀️ Aaj ki Top 5 Khabar',
    body: top5.map((n, i) => `${i+1}. ${n.title.substring(0, 40)}...`).join('\n')
  });
}, { timezone: 'Asia/Kolkata' });

// Streak reminder — 9 PM IST
cron.schedule('0 21 * * *', async () => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const atRisk = await User.find({
    'streak.current': { $gt: 0 },
    'streak.lastVisit': { $lt: today }
  });
  for (const user of atRisk) {
    await sendToUser(user._id, {
      title: `🔥 ${user.streak.current}-day streak tutne wali hai!`,
      body: 'Abhi ek khabar padho aur streak bachao',
      data: { type: 'STREAK_REMINDER' }
    });
  }
}, { timezone: 'Asia/Kolkata' });

// Trend score update — every 2 hours
cron.schedule('0 */2 * * *', async () => {
  // trendScore = views(last 6h)*0.5 + shares(last 6h)*2 + comments(last 6h)*1.5
  await updateTrendScores();
});

// Weekly recap — Sunday 6 PM IST
cron.schedule('0 18 * * 0', sendWeeklyRecaps, { timezone: 'Asia/Kolkata' });
```

---

## 12. 💵 Monetization

### Revenue Streams
| Stream | Description | Est. Monthly |
|--------|-------------|-------------|
| Google AdMob | Banner + interstitial ads | ₹15,000+ |
| Sponsored News | Local businesses paying for coverage | ₹25,000+ |
| Premium Badge | Special cosmetic badges (paid) | ₹5,000+ |
| Ad-Free Subscription | ₹29/month — no ads | ₹10,000+ |
| Citizen Reporter Fee | Verified reporter badge | ₹99 one-time |

### AdMob Integration
```javascript
// mobile/components/AdBanner.tsx
import { BannerAd, BannerAdSize, TestIds } from 'react-native-google-mobile-ads';

const AD_UNIT_ID = __DEV__
  ? TestIds.BANNER
  : 'ca-app-pub-XXXXXXXXXXXXXXXX/YYYYYYYYYY';

// Insert ad every 5 news cards in feed
// Interstitial: after 10 minutes of reading
// Rewarded: user can watch ad to earn 10 coins
```

### Sponsored News Badge
```javascript
// In news model: isSponsored: true
// Shows "[Sponsored]" label on card
// Admin sets sponsorship duration and billing
```

### Premium Subscription (future)
```javascript
const PremiumSchema = new mongoose.Schema({
  userId:    { type: ObjectId, ref: 'User' },
  plan:      { type: String, enum: ['monthly', 'yearly'] },
  price:     Number,
  startDate: Date,
  endDate:   Date,
  isActive:  { type: Boolean, default: true },
  razorpaySubId: String
});

// Premium benefits:
// - No ads
// - Exclusive "Premium" badge
// - Early access to breaking news
// - Download articles offline (unlimited)
```

---

## 13. 📶 Offline Mode & Performance

### Offline Strategy
```javascript
// Cache last 50 articles for offline reading
// Uses expo-secure-store

// mobile/services/offline.service.ts
import { storage } from '@/lib/storage';

export const cacheNewsForOffline = async (newsList: News[]) => {
  await storage.set('offline_news', JSON.stringify(newsList.slice(0, 50)));
  await storage.set('offline_cached_at', Date.now().toString());
};

export const getOfflineNews = async (): Promise<News[]> => {
  const data = await storage.getString('offline_news');
  return data ? JSON.parse(data) : [];
};

// react-query offline config:
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,       // 5 minutes
      cacheTime: 30 * 60 * 1000,      // 30 minutes
      retry: 2,
      networkMode: 'offlineFirst'     // Use cache when offline
    }
  }
});
```

### Image Optimization
```javascript
// Cloudinary transformations:
// Thumbnail: w_400,h_250,c_fill,f_webp,q_auto
// Full: w_800,f_webp,q_auto
// Blur placeholder: w_20,e_blur:1000
```

### Server-Side Caching
```javascript
// Redis cache strategy:
// GET /api/news → cache 5 minutes
// GET /api/news/breaking → cache 1 minute (fresh)
// GET /api/news/:id → cache 15 minutes
// GET /api/news/trending → cache 10 minutes

const cacheMiddleware = (ttl) => async (req, res, next) => {
  const key = `cache:${req.originalUrl}`;
  const cached = await redis.get(key);
  if (cached) return res.json(JSON.parse(cached));
  
  res.sendResponse = res.json;
  res.json = (data) => {
    redis.setex(key, ttl, JSON.stringify(data));
    res.sendResponse(data);
  };
  next();
};
```

---

## 14. 🤝 Social & Community Features

### WhatsApp-First Sharing
```javascript
// mobile/utils/share.ts
import * as Sharing from 'expo-sharing';

export const shareNewsToWhatsApp = async (news: News) => {
  const text = `🔴 *${news.title}*\n\n${news.summary}\n\n📰 Padhein: https://buxarlive.in/news/${news.slug}\n\n_BuxarLive — Buxar ki Dhadkan_`;
  
  // Track share
  await api.post(`/news/${news._id}/share`, { platform: 'whatsapp' });
  
  await Sharing.shareAsync(`whatsapp://send?text=${encodeURIComponent(text)}`);
};

// Share earns 5 coins (once per article per day)
```

### Comments System
```javascript
// Features:
// - Flat comments with 1 level of replies
// - Like comments
// - Report comments (3 reports → auto-hide)
// - @mention support
// - First comment = +3 coins
// - Profanity filter (basic word list)
// - Admin can hide/delete any comment
```

### Polls & Engagement
```javascript
// Polls appear:
// 1. Embedded in news article (related to topic)
// 2. As standalone cards in Home feed
// 3. In notifications ("Aapki kya rai hai?")

// Each vote = 1 coin
// Results visible after voting
// Auto-expires after 7 days
```

---

## 15. 📸 Reporter / Citizen Journalism

### Reporter Workflow
```
Reporter (role: 'reporter') → Admin Panel access (news creation only)
Uploads photo/video → Cloudinary
Writes article → AI enhance → Submit for review OR self-publish
```

### Citizen Journalism ("Khabar Bhejo")
```
1. User taps "Khabar Bhejo" in Profile tab
2. Fills form:
   - Title (max 100 chars)
   - Description (max 1000 chars)
   - Photos (up to 5, Cloudinary upload)
   - Video (optional, max 60 sec)
   - Location (auto-detect or manual)
   - Category
3. Submits → CitizenSubmission record created
4. Admin reviews in panel:
   - If approved: converts to full news, awards 75 coins
   - If rejected: sends reason to user
5. User can track status in "My Submissions"
```

---

## 16. 📊 Analytics & Tracking

### Mixpanel Events
```javascript
// Key events to track:
const EVENTS = {
  // Auth
  USER_SIGNED_IN:        'User Signed In',
  USER_SIGNED_UP:        'User Signed Up',
  
  // News
  NEWS_VIEWED:           'News Viewed',          // + category, readTime, area
  NEWS_COMPLETED:        'News Completed',        // read > 80% of content
  NEWS_SHARED:           'News Shared',           // + platform
  NEWS_LIKED:            'News Liked',
  NEWS_SAVED:            'News Saved',
  NEWS_SEARCHED:         'News Searched',         // + query
  AUDIO_PLAYED:          'Audio Played',
  
  // Engagement
  COMMENT_ADDED:         'Comment Added',
  BADGE_EARNED:          'Badge Earned',          // + badge_code, rarity
  POLL_VOTED:            'Poll Voted',
  
  // Referral
  REFERRAL_SHARED:       'Referral Shared',       // + platform
  REFERRAL_APPLIED:      'Referral Applied',
  
  // Monetization
  AD_VIEWED:             'Ad Viewed',
  WITHDRAWAL_REQUESTED:  'Withdrawal Requested',  // + amount
  
  // Citizen
  CITIZEN_SUBMITTED:     'Citizen News Submitted'
};
```

### Server-Side Analytics (Admin)
```javascript
// Trend score calculation (every 2 hours):
news.trendScore = (
  viewsLast6h * 0.5 +
  sharesLast6h * 2.0 +
  commentsLast6h * 1.5 +
  likesLast6h * 0.3
);
```

---

## 17. 🔒 Security

### Rate Limiting
```javascript
const rateLimit = require('express-rate-limit');

// Auth endpoints
const authLimiter = rateLimit({ windowMs: 15*60*1000, max: 10 });
app.use('/api/auth', authLimiter);

// General API
const apiLimiter = rateLimit({ windowMs: 15*60*1000, max: 100 });
app.use('/api/', apiLimiter);

// View tracking (prevent coin farming)
const viewLimiter = rateLimit({ windowMs: 60*60*1000, max: 30 });
app.use('/api/news/:id/view', viewLimiter);
```

### Input Validation (Joi)
```javascript
const Joi = require('joi');

const commentSchema = Joi.object({
  text: Joi.string().min(1).max(500).required().trim()
    .pattern(/^[^<>{}$]*$/)  // No HTML/JS injection
});

const profileSchema = Joi.object({
  name: Joi.string().min(2).max(50).required(),
  bio:  Joi.string().max(150).optional(),
  phone: Joi.string().pattern(/^[6-9]\d{9}$/).optional()
});
```

### Security Headers
```javascript
const helmet = require('helmet');
app.use(helmet());
app.use(helmet.contentSecurityPolicy({
  directives: {
    defaultSrc: ["'self'"],
    imgSrc:     ["'self'", "res.cloudinary.com", "lh3.googleusercontent.com"],
    scriptSrc:  ["'self'"]
  }
}));
```

### Anti-Fraud Measures
```
1. Coin earning limits per day:
   - Max 50 coins from reading/day
   - Max 15 coins from sharing/day
   - Max 20 coins from comments/day

2. IP-based duplicate detection for referrals

3. JWT token rotation on suspicious activity

4. Admin can freeze wallet pending review

5. Device fingerprinting for multi-account detection (future)
```

### GDPR / Data Privacy
```
- "Delete My Account" option in Settings
- Deletes: user data, read history, comments (soft delete)
- Coins forfeited on deletion
- Data export option (future)
```

---

## 18. 🐛 Error Monitoring

### Sentry Setup
```javascript
// Backend
const Sentry = require('@sentry/node');
Sentry.init({
  dsn: process.env.SENTRY_DSN,
  tracesSampleRate: 0.2,
  environment: process.env.NODE_ENV
});

// Mobile (Expo)
import * as Sentry from '@sentry/react-native';
Sentry.init({
  dsn: process.env.EXPO_PUBLIC_SENTRY_DSN,
  tracesSampleRate: 0.2
});
```

### Logging Strategy
```javascript
// winston config:
// info  → all requests
// warn  → auth failures, rate limit hits
// error → unhandled exceptions, DB errors
// 
// Logs rotate daily, kept 14 days
// Production: stream to Papertrail
```

---

## 19. 🚀 Deployment

### Backend (Railway / Render)
```bash
# Environment: Node.js 20
# Build command: npm install
# Start command: npm start
# Health check: GET /health

# Production setup:
app.get('/health', (req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() });
});
```

### Database (MongoDB Atlas)
```
Cluster: M0 Free (dev) → M10 (production at scale)
Region: Mumbai (ap-south-1) ← Closest to Bihar
Connection pooling: 10 connections
Backups: Daily snapshots (Atlas feature)
```

### Redis (Upstash)
```
Region: ap-south-1 (Mumbai)
Plan: Free (10k req/day) → Pay-as-you-go at scale
Use: API caching, session storage, rate limiting
```

### Mobile App (EAS Build)
```bash
# Install EAS CLI
npm install -g eas-cli
eas login

# Configure builds
eas build:configure

# Android APK (for testing)
eas build --platform android --profile preview

# Android AAB (for Play Store)
eas build --platform android --profile production

# iOS (requires Apple Developer Account)
eas build --platform ios --profile production

# Submit to stores
eas submit --platform android
eas submit --platform ios
```

### CI/CD Pipeline
```yaml
# .github/workflows/deploy.yml
name: Deploy Backend
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Run tests
        run: npm test
      - name: Deploy to Railway
        run: railway up
        env:
          RAILWAY_TOKEN: ${{ secrets.RAILWAY_TOKEN }}
```

### CDN & Media
```
Cloudinary:
  - Auto-compress images on upload
  - WebP conversion for Android/iOS
  - Responsive sizes: 400w, 800w, 1200w
  - Video transcoding for citizen uploads
```

---

## 20. 📅 Timeline

### Phase 1 — Foundation (Weeks 1–3)
```
Week 1:
  ✓ Project setup (Expo, Express, MongoDB)
  ✓ Google Auth (Passport.js)
  ✓ Basic User model
  ✓ Home feed API + screen

Week 2:
  ✓ News CRUD + Admin panel
  ✓ News detail screen
  ✓ Image upload (Cloudinary)
  ✓ Category + location filters

Week 3:
  ✓ Breaking news banner
  ✓ Trending algorithm
  ✓ Push notifications (FCM)
  ✓ Search API
```

### Phase 2 — Engagement (Weeks 4–6)
```
Week 4:
  ✓ Badges system (all tiers)
  ✓ Coins earning on read/share
  ✓ Streak system + daily cron

Week 5:
  ✓ Comments system
  ✓ Refer & Earn (full flow)
  ✓ Wallet + withdrawal flow
  ✓ Referral deep links

Week 6:
  ✓ AI features (Claude API)
  ✓ TTS audio player
  ✓ Personalized feed
```

### Phase 3 — Growth (Weeks 7–9)
```
Week 7:
  ✓ Citizen journalism ("Khabar Bhejo")
  ✓ Polls system
  ✓ Live blog

Week 8:
  ✓ AdMob integration
  ✓ Offline mode
  ✓ Analytics (Mixpanel)
  ✓ Leaderboard

Week 9:
  ✓ Performance optimization
  ✓ Security audit
  ✓ Beta testing (50 users in Buxar)
  ✓ Bug fixes
```

### Phase 4 — Launch (Week 10)
```
  ✓ Play Store submission
  ✓ iOS TestFlight
  ✓ WhatsApp marketing in Buxar groups
  ✓ Local reporter onboarding
  ✓ Production monitoring setup
```

---

## 21. 🔑 Environment Variables

### Backend (.env)
```bash
# Server
NODE_ENV=production
PORT=5000
BASE_URL=https://api.buxarlive.in

# MongoDB
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/buxarlive

# Redis (Upstash)
REDIS_URL=rediss://default:TOKEN@endpoint.upstash.io:6379

# JWT
JWT_SECRET=your-super-secret-jwt-key-min-32-chars
JWT_REFRESH_SECRET=your-refresh-secret-key-min-32-chars

# Google OAuth
GOOGLE_CLIENT_ID=xxxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-xxxxxxxxxxxx
GOOGLE_CALLBACK_URL=https://api.buxarlive.in/api/auth/google/callback

# Cloudinary
CLOUDINARY_CLOUD_NAME=buxarlive
CLOUDINARY_API_KEY=123456789012345
CLOUDINARY_API_SECRET=xxxxxxxxxxxxxxxxxxxxxxxxxx

# Firebase (FCM)
FIREBASE_PROJECT_ID=buxarlive-app
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk@buxarlive-app.iam.gserviceaccount.com

# AI (Anthropic Claude)
ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxxxxxxxx

# Razorpay (payouts)
RAZORPAY_KEY_ID=rzp_live_xxxxxxxxxxxx
RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxxxxxxxxxx
RAZORPAY_ACCOUNT_NUMBER=1234567890       # For payouts

# Sentry
SENTRY_DSN=https://xxx@xxx.ingest.sentry.io/xxx

# App
COIN_READ_REWARD=2
COIN_SHARE_REWARD=5
COIN_COMMENT_REWARD=3
COIN_REFERRER_REWARD=50
COIN_REFERRED_REWARD=20
COIN_DAILY_READ_LIMIT=50
MIN_WITHDRAWAL_COINS=500
COINS_TO_INR_RATE=10        # 10 coins = ₹1
```

### Mobile App (.env — Expo)
```bash
EXPO_PUBLIC_API_URL=https://api.buxarlive.in
EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID=xxxx.apps.googleusercontent.com
EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID=xxxx.apps.googleusercontent.com
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=xxxx.apps.googleusercontent.com
EXPO_PUBLIC_ADMOB_ANDROID_ID=ca-app-pub-xxxxxxxxxxxxxxxx~xxxxxxxxxx
EXPO_PUBLIC_ADMOB_IOS_ID=ca-app-pub-xxxxxxxxxxxxxxxx~xxxxxxxxxx
EXPO_PUBLIC_SENTRY_DSN=https://xxx@xxx.ingest.sentry.io/xxx
EXPO_PUBLIC_MIXPANEL_TOKEN=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

---

## 📎 Appendix: Quick Reference

### Coin Earning Summary
```
Read article:              +2 coins
Read > 60 seconds:         +1 bonus
Share article (1/day):     +5 coins
First comment on news:     +3 coins
Daily streak bonus:        +N coins (N = streak days)
Refer a user:              +50 coins
Vote on poll:              +1 coin
Watch rewarded ad:         +10 coins
Citizen tip approved:      +75 coins
```

### API Response Format
```javascript
// Success
{ success: true, data: {}, message: "optional" }

// Error
{ success: false, message: "Human-readable error", code: "ERROR_CODE" }

// Paginated
{
  success: true,
  data: [],
  pagination: { page: 1, limit: 20, total: 500, pages: 25 }
}
```

### Buxar Coverage Areas
```
Primary:   Buxar Sadar, Itarhi, Brahmpur
Secondary: Chausa, Dumraon, Rajpur, Simri, Nawanagar
District:  Buxar, Bihar, India (PIN: 802101)
```

---

---

## 22. 📐 Design Reference

> **⚠️ CRITICAL: This PRD must be read together with [`design.md`](./design.md).**
> The PRD defines *what* to build; `design.md` defines *how it looks and behaves*.

### What `design.md` Contains

| Section | Content |
|---------|---------|
| 1. Brand Identity | Logo, taglines, tone of voice |
| 2. Color Palette | All color tokens — primary, neutral, semantic, badge rarity, dark mode |
| 3. Typography | Font stack, type scale (H1–Caption), NativeWind classes |
| 4. Spacing & Grid | 4px base unit, padding tokens, grid system |
| 5. Shadows & Elevation | 4-level shadow system with Tailwind classes |
| 6. Border Radius | 6px–full pill radius tokens |
| 7. Iconography | Icon set, style guide, key icon map |
| 8. Component Library | **12 components** with exact specs (buttons, cards, banners, inputs, sheets, loaders, etc.) |
| 9. Screen Layouts | **8 screens** with pixel-level wireframes (Home, Detail, Profile, Wallet, Refer, etc.) |
| 10. Navigation Architecture | Full stack navigator tree + deep link routes |
| 11. Micro-interactions | 9 animations (like, coin toast, badge modal, shimmer, streak fire, etc.) |
| 12. Dark Mode | Complete color mapping, image dimming |
| 13. Design Assets | Asset checklist + Cloudinary transform presets |

### Implementation Rules

1. **All colors must use tokens from `design.md` Section 2** — never hardcode raw hex values
2. **All components must match `design.md` Section 8 specs** — spacing, radius, shadow, typography
3. **All screen layouts must match `design.md` Section 9 wireframes** — do not rearrange or improvise
4. **All animations must match `design.md` Section 11** — durations, easings, haptics
5. **Dark mode must use `design.md` Section 12 mapping** — every screen must support it
6. **When in doubt, consult `design.md` first** — it is the single source of truth for UI/UX

---

*BuxarLive PRD v3.1 — Last updated May 2026*
*"Buxar ki Dhadkan, Har Khabar Apna"*

**Companion document: [`design.md`](./design.md)**
