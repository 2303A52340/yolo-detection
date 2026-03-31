# 🚀 Deployment Guide

This app has TWO parts — they deploy separately:

```
Frontend (React)  → Netlify  ✅ free
Backend (FastAPI) → Render   ✅ free
```

---

## STEP 1 — Deploy Backend to Render

1. Go to https://render.com and create a free account
2. Click **New → Web Service**
3. Connect your GitHub repo (push the project there first)
4. Set these settings:
   - **Root Directory:** `backend`
   - **Runtime:** Python 3
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `uvicorn main:app --host 0.0.0.0 --port $PORT`
5. Click **Deploy**
6. Copy your backend URL, e.g. `https://yolo-api-xxxx.onrender.com`

> ⚠️ First deploy takes ~5 mins (downloads YOLOv8 weights)

---

## STEP 2 — Deploy Frontend to Netlify

### Option A: Drag & Drop (easiest)

1. Run this on your computer:
   ```bash
   cd frontend
   npm install
   npm run build
   ```
2. A `dist/` folder appears inside `frontend/`
3. Go to https://netlify.com → drag the `dist/` folder onto the deploy zone
4. Done! Your site is live.

### Option B: Git deploy (auto-redeploy on push)

1. Push the whole project to GitHub
2. Go to Netlify → **New site from Git**
3. Connect your repo
4. Netlify auto-reads `netlify.toml` — no settings needed
5. Click **Deploy**

---

## STEP 3 — Connect Frontend to Backend

In Netlify dashboard:
1. Go to **Site settings → Environment variables**
2. Add:
   ```
   Key:   VITE_API_URL
   Value: https://yolo-api-xxxx.onrender.com   ← your Render URL
   ```
3. Trigger a redeploy (Deploys → Retry deploy)

---

## ✅ Final check

Open your Netlify URL. Click **Start**. If the backend is running you'll see detections live.

> ⚠️ Render free tier spins down after 15 mins of inactivity.
> First request after sleep takes ~30 seconds to wake up.
