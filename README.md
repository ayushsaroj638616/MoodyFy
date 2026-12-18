# Moodify — AI-Powered Emotion Detection & Mood-Based Music Recommendation System

A full-stack B.Tech Computer Science major project combining **React (Vite + Tailwind CSS + Framer Motion)**, **Node.js + Express + MongoDB**, and a **Python FastAPI + OpenCV + DeepFace/FER** microservice to estimate facial expressions, map moods to personalized soundtracks, stream music, and visualize mood analytics.

---

## 1. System Architecture

Moodify follows a decoupled **three-tier microservice architecture**:

```
┌─────────────────────────────────────────────────────────────────┐
│                    React Frontend (Vite :5173)                  │
│  Webcam Capture · Manual Mood Cards · Music Player · Recharts   │
└───────────────────────────────┬─────────────────────────────────┘
                                │ REST + JWT (Axios)
                                ▼
┌─────────────────────────────────────────────────────────────────┐
│               Node.js / Express Backend (:5000)                 │
│  Auth (JWT+bcrypt) · Recommendation Engine · Playlists · Stats  │
└───────────────┬───────────────────────────────┬─────────────────┘
                │ HTTP Multipart                │ Mongoose ODM
                ▼                               ▼
┌───────────────────────────────┐ ┌───────────────────────────────┐
│  Python Emotion AI (:8000)    │ │    MongoDB / Atlas (:27017)   │
│  FastAPI · OpenCV · DeepFace  │ │  Users · Songs · Moods · Logs │
└───────────────────────────────┘ └───────────────────────────────┘
```

### Key Architectural Highlights
- **Privacy-First AI Inference**: Webcam frames are captured only after explicit user action/permission, processed in memory inside `emotion-ai`, and immediately discarded unless the user explicitly opts into snapshot storage in Profile Settings.
- **Honest AI Framing**: The UI and API responses explicitly state that facial expression analysis provides an approximate estimate and does not determine a person's actual internal emotional state with certainty.
- **Hybrid Music Playback**: Uses the YouTube IFrame Player API for streaming embeddable tracks and seamlessly falls back to a built-in Web Audio API Harmonic Mood Synthesizer when offline or if a video restricts embedding.
- **Optional Live YouTube Data API v3**: When `YOUTUBE_API_KEY` is configured on the backend, song searches and sparse mood queries fetch live embeddable tracks from YouTube and cache them into MongoDB without ever exposing the API key to the browser. Without a key, the 42-track curated multi-language catalog works out of the box.

---

## 2. Project Structure

```
moodify/
├── frontend/                   # React + Vite + Tailwind + Framer Motion + Recharts
│   ├── src/
│   │   ├── components/         # AppLayout, Sidebar, TopBar, MiniPlayer, SongCard, Modals
│   │   ├── constants/          # Mood profiles & duration helpers
│   │   ├── context/            # AuthContext, ThemeContext, PlayerContext, ToastContext
│   │   ├── pages/              # 12+ pages (Landing, Auth, Dashboard, Detect, Player, etc.)
│   │   └── services/           # Axios client with JWT interceptors
│   ├── .env.example
│   ├── vercel.json
│   └── package.json
├── backend/                    # Node.js + Express + Mongoose REST API
│   ├── src/
│   │   ├── config/             # MongoDB connection & mood-to-genre/BPM mappings
│   │   ├── controllers/        # Auth, User, Emotion, Mood, Song, Recommendation, Playlist, Analytics
│   │   ├── middleware/         # JWT protect, express-validator, centralized error handler
│   │   ├── models/             # 8 Mongoose schemas
│   │   ├── routes/             # Modular REST routers
│   │   ├── seed/               # 42 curated Hindi, English, Regional & Instrumental tracks
│   │   ├── services/           # AI bridge, YouTube Data API, multi-factor recommendation engine
│   │   ├── app.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
├── emotion-ai/                 # Python FastAPI facial emotion estimation service
│   ├── app/
│   │   ├── detector.py         # OpenCV Haar Cascade face check + DeepFace/FER inference
│   │   ├── main.py             # FastAPI /health and /analyze-emotion endpoints
│   │   └── schemas.py          # Pydantic response models
│   ├── .env.example
│   └── requirements.txt
├── docker-compose.yml
├── .gitignore
└── README.md
```

---

## 3. MongoDB Database Schemas

1. **User** (`users`): `name`, `email` (unique), `password` (bcrypt hashed), `avatarUrl`, `bio`, `currentMood`, `resetPasswordToken`, `resetPasswordExpires`, timestamps.
2. **UserPreference** (`userpreferences`): `user` (1:1 ref), `preferredLanguages` (`Hindi`, `English`, `Regional`), `preferredGenres`, `theme` (`dark`/`light`), `saveWebcamSnapshots` (default `false`).
3. **Song** (`songs`): `title`, `artist`, `album`, `genre`, `moodTags`, `language`, `tempo`, `energy`, `valence`, `popularity`, `durationSeconds`, `coverUrl`, `youtubeId`, `likesCount`.
4. **Playlist** (`playlists`): `user` (ref), `name`, `description`, `moodTag`, `isAiGenerated`, `songs` (array of `Song` refs).
5. **FavouriteSong** (`favouritesongs`): `user` + `song` unique compound index.
6. **MoodHistory** (`moodhistories`): `user`, `mood`, `source` (`webcam` | `manual`), `confidence`, `emotionScores`, `note`, `snapshotStored`.
7. **ListeningHistory** (`listeninghistories`): `user`, `song`, `moodAtPlay`, `durationPlayedSeconds`, `completed`.
8. **RecommendationFeedback** (`recommendationfeedbacks`): `user`, `song`, `mood`, `feedback` (`like` | `dislike`), `rating`, `comment`.

---

## 4. REST API Endpoints

| Domain | Endpoints |
|---|---|
| **Auth** | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/forgot-password`, `POST /api/auth/reset-password/:token` |
| **Users & Privacy** | `GET /api/users/profile`, `PUT /api/users/profile`, `PUT /api/users/change-password`, `DELETE /api/users/data` |
| **Emotion AI** | `GET /api/emotion/status`, `POST /api/emotion/detect` |
| **Manual Mood** | `GET /api/moods/profiles`, `POST /api/moods/manual`, `GET /api/moods/history`, `DELETE /api/moods/history`, `DELETE /api/moods/history/:id` |
| **Songs & Search** | `GET /api/songs?q=&language=&genre=&mood=`, `GET /api/songs/:id` |
| **Recommendations** | `GET /api/recommendations?mood=&language=&genre=`, `POST /api/recommendations/feedback`, `POST /api/recommendations/ai-playlist` |
| **Playlists** | `GET /api/playlists`, `POST /api/playlists`, `GET/PUT/DELETE /api/playlists/:id`, `POST /api/playlists/:id/songs`, `DELETE /api/playlists/:id/songs/:songId` |
| **Favourites** | `GET /api/favourites`, `POST /api/favourites/:songId` |
| **History** | `GET /api/history`, `POST /api/history`, `DELETE /api/history` |
| **Analytics** | `GET /api/analytics/mood` |

---

## 5. Local Setup & Running Instructions

### Prerequisites
- **Node.js** 18+ and npm
- **Python** 3.10 or 3.11
- **MongoDB** (local Community Server or MongoDB Atlas URI)

### Step 1: Configure Environment Variables
```bash
cp emotion-ai/.env.example emotion-ai/.env
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```
Update `backend/.env` with your `MONGO_URI` and a strong `JWT_SECRET` (and optionally `YOUTUBE_API_KEY`).

### Step 2: Start Python Emotion AI Service (`:8000`)
```bash
cd emotion-ai
python3 -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### Step 3: Start Node.js Backend (`:5000`)
```bash
cd backend
npm install
npm run seed   # Optional: server also auto-seeds 42 songs if empty
npm run dev
```

### Step 4: Start React Frontend (`:5173`)
```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173** in your browser.

### Optional: Run with Docker Compose
```bash
docker compose up --build
```

---

## 6. Production Deployment Guide

1. **Database (MongoDB Atlas)**:
   - Create a free M0 cluster on MongoDB Atlas, whitelist backend IPs (or `0.0.0.0/0` for Render), and copy the connection string into `MONGO_URI`.
2. **Python AI Service (Render or Railway)**:
   - Deploy `emotion-ai/` as a Python/Docker Web Service.
   - Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`.
   - Set `ALLOWED_ORIGINS` to your backend URL.
3. **Node.js Backend (Render)**:
   - Root Directory: `backend` | Build: `npm install` | Start: `npm start`.
   - Set `MONGO_URI`, `JWT_SECRET`, `AI_SERVICE_URL` (your deployed `emotion-ai` URL), `CLIENT_URL` (your Vercel URL), and optional `YOUTUBE_API_KEY`.
4. **React Frontend (Vercel)**:
   - Root Directory: `frontend` | Framework: Vite | Build: `npm run build` | Output: `dist`.
   - Set `VITE_API_URL=https://<your-backend-render-url>/api`.
   - `frontend/vercel.json` handles SPA client-side routing rewrites automatically.
