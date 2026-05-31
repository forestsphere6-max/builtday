# Builtday 🔨

> **Build in public. Log every milestone.**  
> A daily journal for founders and learners who show their work.

---

## Features

- 🚀 **Two project types** — Startup founder or Notes/Learner
- 🎯 **No vanity metrics** — Startups get *Inspired* / *Common*. Notes get *Helpful* / *Simple*
- 📅 **Milestone timeline** — Chronological journey from Idea → Launch → 100 Users → Fire Sale
- 📍 **IP-based location** — Auto-detected and shown on every profile
- 📈 **Trending feed** — Sorted by positive reactions
- 🔐 **Auth** — Firebase (Google + Email/Password)
- 🗄️ **Database + Storage** — Supabase
- 📱 **Mobile-first** — Bottom nav, slide-up sheet, safe-area aware
- ☁️ **Cloudflare Pages** — SPA routing via `_redirects`

---

## Tech Stack

| Layer    | Tech                     |
|----------|--------------------------|
| Frontend | React 18 + Vite          |
| Styling  | Tailwind CSS 3           |
| Auth     | Firebase Auth            |
| Database | Supabase (Postgres)      |
| Storage  | Supabase Storage         |
| Hosting  | Cloudflare Pages         |
| Fonts    | Unbounded, Crimson Pro, JetBrains Mono |

---

## Setup

### 1. Clone and install

```bash
git clone https://github.com/yourname/builtday.git
cd builtday
npm install
```

---

### 2. Firebase

1. Go to [console.firebase.google.com](https://console.firebase.google.com)
2. Create a new project
3. **Authentication → Sign-in method** → Enable **Google** and **Email/Password**
4. **Project Settings → Your apps → Add web app**
5. Copy the `firebaseConfig` values

---

### 3. Supabase

1. Go to [supabase.com](https://supabase.com) → New project
2. **SQL Editor** → paste the entire contents of `supabase-schema.sql` → Run
3. **Storage → New Bucket**:
   - Name: `builtday`
   - Public: ✅ Yes
4. **Project Settings → API** → copy `Project URL` and `anon public` key

---

### 4. Environment variables

```bash
cp .env.example .env
```

Fill in `.env`:

```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...

VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
```

---

### 5. Run locally

```bash
npm run dev
```

---

### 6. Deploy to Cloudflare Pages

#### Option A — GitHub (recommended)

1. Push repo to GitHub
2. Go to [Cloudflare Dashboard → Pages](https://dash.cloudflare.com/?to=/:account/pages)
3. **Create a project → Connect to Git → Select repo**
4. Build settings:
   - **Framework preset**: Vite
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
5. **Environment Variables** → Add all `VITE_*` keys from `.env`
6. Deploy!

#### Option B — Direct upload

```bash
npm run build
npx wrangler pages deploy dist --project-name builtday
```

---

## Reactions reference

| Post type | Positive  | Negative |
|-----------|-----------|----------|
| Startup   | 🚀 Inspired | 😑 Common |
| Notes     | 💡 Helpful  | 😵 Simple |

---

## Milestone types

**Startup:** 💡 Idea → 🔨 MVP → 🚀 Launch → 👤 First User → ✌️ 10 Users → 💯 100 Users → 💰 Revenue → 📈 1K Users → 🔥 Fire Sale → 📰 Press → 🏆 Award → 🤝 Partnership → 🔄 Pivot → 🤑 Acquired → 💀 Shut Down

**Notes/Learner:** 📖 Started → 🏗️ First Project → 😵 Hit a Wall → ⚡ Breakthrough → ✅ Course Done → 🎓 Certificate → 👨‍🏫 Taught Someone → 📝 Published → 💼 Hired → 🌱 Mentoring → 🗓️ 30-Day Streak → 🔥 100-Day Streak

---

## Project structure

```
builtday/
├── public/
│   ├── logo.svg          # Brand logo (amber B-blocks mark)
│   ├── favicon.svg       # Favicon
│   └── _redirects        # Cloudflare Pages SPA routing
├── src/
│   ├── lib/
│   │   ├── firebase.js   # Firebase auth helpers
│   │   ├── supabase.js   # All DB + storage calls
│   │   └── constants.js  # Milestone types & reaction defs
│   ├── context/
│   │   └── AuthContext.jsx
│   ├── components/
│   │   ├── Navbar.jsx
│   │   ├── PostCard.jsx
│   │   ├── CreatePost.jsx
│   │   └── MilestoneTimeline.jsx
│   ├── pages/
│   │   ├── Landing.jsx
│   │   ├── AuthPage.jsx
│   │   ├── Onboarding.jsx
│   │   ├── Home.jsx
│   │   ├── Trending.jsx
│   │   └── Profile.jsx
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── supabase-schema.sql
├── .env.example
└── README.md
```

---

## Notes

- **IP geolocation** uses [ipapi.co](https://ipapi.co) (free, no API key needed for low volume). For higher traffic, sign up for a key and update `getIPLocation()` in `src/lib/supabase.js`.
- **RLS is disabled** by default for quick deployment. For production, implement proper Row Level Security using Firebase JWT tokens.
- **Storage bucket** must be named exactly `builtday` and set to public for image uploads to work.

---

Built with ☕ and shipped every day.
