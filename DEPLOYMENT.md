# Deploying Moodify to a Public Server

Because Moodify uses the browser **Webcam API (`navigator.mediaDevices.getUserMedia`)**, browsers require **HTTPS** on public domains (only `localhost` allows webcam access over HTTP). Deploying with **Vercel + Render + MongoDB Atlas** (or a reverse-proxied VPS with Let's Encrypt) automatically provides HTTPS.

---

## Option A: Recommended Free/Cloud Stack (Vercel + Render + MongoDB Atlas)

### 1. Database — MongoDB Atlas
1. Create a free M0 cluster at https://www.mongodb.com/atlas.
2. Create a database user and allow network access (`0.0.0.0/0` for cloud hosts).
3. Copy your connection string (`MONGO_URI`), e.g.:
   `mongodb+srv://<user>:<pass>@cluster0.xxxxx.mongodb.net/moodify?retryWrites=true&w=majority`

### 2. Backend & AI Service — Render
1. Push the `moodify` directory to a GitHub repository.
2. In Render (https://render.com), click **New → Blueprint** and select your repo (`render.yaml` is already included).
3. Set the required environment variables on `moodify-backend`:
   - `MONGO_URI` → your MongoDB Atlas URI
   - `CLIENT_URL` → your public Vercel URL (e.g., `https://moodify-app.vercel.app`)
   - `AI_SERVICE_URL` → the `https://...` URL of your deployed `moodify-ai-service`
   - `YOUTUBE_API_KEY` → optional YouTube Data API v3 key
4. Wait for both services to become healthy (`/health` and `/api/health`).

### 3. Frontend — Vercel
1. Import the same GitHub repo in Vercel (https://vercel.com) with **Root Directory** set to `frontend`.
2. Add Environment Variable:
   - `VITE_API_URL=https://<your-render-backend>.onrender.com/api`
3. Deploy — `frontend/vercel.json` is already configured for React Router SPA routes.
4. Copy your live `https://...vercel.app` URL and paste it into `CLIENT_URL` on Render so CORS allows requests from your public frontend.

---

## Option B: Single Public VPS (Docker + Nginx + HTTPS)

1. Provision an Ubuntu/Debian VPS and point your domain (e.g. `moodify.yourdomain.com`) to its public IP.
2. Clone the repo and configure `backend/.env` and `VITE_API_URL=https://moodify.yourdomain.com/api`.
3. Update `docker-compose.yml` frontend port mapping to `"8080:80"` (since `frontend/Dockerfile` now builds a production Nginx bundle) and run:
   ```bash
   docker compose up -d --build
   ```
4. Place **Caddy** or **Nginx + Certbot** in front to terminate TLS (HTTPS) and proxy `/api` → `localhost:5000` and `/` → `localhost:8080`.
