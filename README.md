# NIMA Power 2026 Registration Web

Full-stack event registration, QR pass generator, and exhibitor lead-scanning dashboard built with **Node.js (Express)**, **React (Vite)**, and **Firebase (Firestore)**.

## Project Structure

```text
.
├── api/
│   └── [...path].mjs           # Vercel Serverless entrypoint wrapping Express app
├── client/                     # React frontend (Vite)
│   ├── public/images/          # NIMA logo + electrical/industrial expo imagery
│   ├── src/
│   │   ├── components/         # FullscreenLayout, QrScannerPanel, RegistrationTabs
│   │   ├── config/             # Event metadata & hero images
│   │   ├── pages/              # Home, Attendee, Exhibitor, Login, Pass, Dashboard
│   │   ├── services/           # API client, registration & exhibitor/Excel services
│   │   ├── utils/              # QR code generator
│   │   ├── App.jsx
│   │   ├── firebase.js         # Firebase Web SDK initialization
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/                     # Node.js + Express backend
│   ├── src/
│   │   ├── config/firebase.js  # Firebase Admin SDK initialization
│   │   ├── middleware/         # Error handler & Firebase guard
│   │   ├── routes/             # health, registrations, exhibitor scan endpoints
│   │   ├── app.js              # Express app definition
│   │   └── index.js            # Local HTTP server entry point
│   ├── .env.example
│   └── package.json
├── .gitignore
├── package.json
├── vercel.json                 # Vercel build, outputDirectory & SPA rewrites
└── README.md
```

## Local Development

```bash
# 1. Install dependencies
npm run install:all

# 2. Configure client/.env and server/.env (see .env.example files)

# 3. Start API server (http://localhost:5000) and React client (http://localhost:5173)
npm run dev:server
npm run dev:client
```

## Push to GitHub

```powershell
git init
git branch -M main
git add .
git commit -m "Initial commit: NIMA Power 2026 registration and exhibitor dashboard"
git remote add origin https://github.com/siddhantsatote/NIMA.git
git push -u origin main
```

## Deploy to Vercel

1. Import `siddhantsatote/NIMA` in [Vercel](https://vercel.com/new). Vercel automatically reads `vercel.json` to install `client/` and `server/`, build `client/dist`, and route `/api/*` through `api/[...path].mjs`.
2. Add these **Environment Variables** in Vercel Project Settings:
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_STORAGE_BUCKET`
   - `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `VITE_FIREBASE_APP_ID`
   - `VITE_FIREBASE_MEASUREMENT_ID`
   - `FIREBASE_PROJECT_ID`
   - `FIREBASE_CLIENT_EMAIL`
   - `FIREBASE_PRIVATE_KEY` (from your Firebase service account JSON)
3. Click **Deploy**.
