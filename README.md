# 🛡️ SecureShield — Cyber Security Suite

A professional-grade security toolkit with password analysis, phishing detection (VirusTotal-powered), and file integrity verification.

---

## ✨ Features

| Module | Description |
|--------|-------------|
| 🔐 **Password Analyzer** | Score (0–100), entropy bits, crack time, charset analysis, password generator |
| 🌐 **Phishing Detector** | VirusTotal API (90+ engines) + 10 heuristic checks (TLDs, keywords, obfuscation) |
| 🔍 **File Hash Checker** | MD5, SHA-1, SHA-256 via native Web Crypto API, integrity verification |
| 📊 **Dashboard** | Scan history, stats, delete entries (requires account) |
| 👤 **User Accounts** | JWT auth, bcrypt passwords, MongoDB scan history |

---

## 🗂️ Project Structure

```
secureshield/
├── frontend/                    # React + Vite (deploy to Vercel)
│   ├── src/
│   │   ├── components/
│   │   │   └── Layout.jsx       # Navbar + footer
│   │   ├── context/
│   │   │   └── AuthContext.jsx  # JWT auth state
│   │   ├── pages/
│   │   │   ├── Home.jsx         # Landing page
│   │   │   ├── PasswordAnalyzer.jsx
│   │   │   ├── PhishingDetector.jsx
│   │   │   ├── FileHashChecker.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   └── AuthPage.jsx
│   │   ├── utils/
│   │   │   └── passwordUtils.js # Entropy, scoring, generator
│   │   └── App.jsx
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── vercel.json              # Vercel deployment config
│
├── backend/                     # Node.js + Express (deploy to Railway)
│   ├── models/
│   │   ├── User.js              # Mongoose user model
│   │   └── Scan.js              # Scan history model (90-day TTL)
│   ├── routes/
│   │   ├── auth.js              # Register/Login/Profile
│   │   ├── phishing.js          # VirusTotal integration
│   │   └── scans.js             # Scan history CRUD
│   ├── middleware/
│   │   └── auth.js              # JWT verification
│   ├── services/
│   │   └── virustotal.js        # VT API v3 wrapper
│   ├── server.js                # Express app entry
│   └── railway.json             # Railway deployment config
│
└── package.json                 # Monorepo root
```

---

## 🚀 Local Development

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas free tier)
- VirusTotal API key (free at virustotal.com)

### 1. Clone and Install
```bash
git clone https://github.com/yourusername/secureshield
cd secureshield
npm install
cd frontend && npm install
cd ../backend && npm install
```

### 2. Configure Environment

**Backend** (`backend/.env`):
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/secureshield
JWT_SECRET=your-secret-here-make-it-long-and-random
VIRUSTOTAL_API_KEY=your-vt-api-key
FRONTEND_URL=http://localhost:3000
```

**Frontend** (`frontend/.env.local`):
```env
# Leave empty to use Vite proxy (proxies /api → localhost:5000)
# VITE_API_URL=
```

### 3. Start Development
```bash
# From root
npm run dev

# Or separately:
cd backend && npm run dev    # Express on :5000
cd frontend && npm run dev   # Vite on :3000
```

---

## ☁️ Deployment

### Frontend → Vercel

1. Push to GitHub
2. Go to [vercel.com](https://vercel.com) → New Project → Import your repo
3. Set **Root Directory** to `frontend`
4. Add environment variable:
   - `VITE_API_URL` = `https://your-app.railway.app/api`
5. Deploy!

### Backend → Railway

1. Go to [railway.app](https://railway.app) → New Project → Deploy from GitHub
2. Select your repo, set **Root Directory** to `backend`
3. Add environment variables:
   - `MONGODB_URI` = your MongoDB Atlas connection string
   - `JWT_SECRET` = a strong random secret (run `openssl rand -base64 64`)
   - `VIRUSTOTAL_API_KEY` = your VirusTotal API key
   - `FRONTEND_URL` = your Vercel app URL (e.g. `https://secureshield.vercel.app`)
4. Deploy!

### MongoDB Atlas (Free Tier)
1. Create account at [mongodb.com/atlas](https://mongodb.com/atlas)
2. Create free M0 cluster
3. Database Access → Add user with read/write permissions
4. Network Access → Allow from anywhere (0.0.0.0/0) for Railway
5. Cluster → Connect → Drivers → copy connection string

---

## 🔑 API Reference

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | — | Register new user |
| POST | `/api/auth/login` | — | Login, get JWT |
| GET | `/api/auth/profile` | ✅ | Get current user |
| POST | `/api/phishing/scan` | optional | Scan URL via VirusTotal |
| GET | `/api/scans` | ✅ | Get scan history |
| GET | `/api/scans/stats` | ✅ | Get scan statistics |
| POST | `/api/scans` | ✅ | Save a scan manually |
| DELETE | `/api/scans/:id` | ✅ | Delete a scan |
| GET | `/api/health` | — | Health check |

---

## 🔒 Security Features

- **Helmet.js** — HTTP security headers
- **Rate limiting** — 100 req/15min globally, 10 req/min for phishing scans
- **bcrypt** — Password hashing (salt rounds: 12)
- **JWT** — Stateless auth with 7-day expiry
- **Input validation** — express-validator on all inputs
- **MongoDB TTL** — Scans auto-deleted after 90 days
- **CORS** — Whitelist only your frontend domain

---

## 🎨 Tech Stack

| Layer | Technologies |
|-------|-------------|
| Frontend | React 18, Vite, Tailwind CSS, React Router, Axios |
| Backend | Node.js, Express, Mongoose, bcryptjs, jsonwebtoken |
| Database | MongoDB Atlas |
| Security API | VirusTotal v3 API |
| Deployment | Vercel (FE) + Railway (BE) |
| Fonts | JetBrains Mono, Space Grotesk, DM Sans |

---

## 📝 Getting a Free VirusTotal API Key

1. Visit [virustotal.com/gui/join-us](https://www.virustotal.com/gui/join-us)
2. Create a free account
3. Go to your profile → API key
4. Free tier: 4 requests/minute, 500/day — enough for personal use

---

## License
MIT
