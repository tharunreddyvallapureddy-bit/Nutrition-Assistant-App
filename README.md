# NutriPulse — Nutrition Assistant App (MERN)

Personalized, data-backed nutrition tracking, meal planning, smart grocery lists, and nutritionist consultation platform.

> **Clinical Boundary:** Built to complement—not replace—professional medical or clinical nutrition care.

## Project Structure
- `backend/` — Node.js + Express + MongoDB (Mongoose) REST API with JWT auth, BMR/TDEE calculator, food database, meal logging, recipes, weekly meal planner, grocery list aggregation, and consultation requests.
- `frontend/` — React + Vite responsive web app with Dashboard, Macro Progress Ring, Food Explorer, Recipes & Weekly Planner, Smart Grocery List, Profile/Targets, and Nutritionist Connect + Educational Hub.

## Quick Start (Local)

### 1. Backend
```bash
cd backend
npm install
# Copy .env.example to .env and set MONGO_URI + JWT_SECRET
# Or run with in-memory MongoDB for local testing:
#   USE_MEMORY_DB=true npm run dev
npm run seed
npm run dev
```

### 2. Frontend
```bash
cd frontend
npm install
npm run dev
```

### 3. API Tests & Postman
- Automated end-to-end tests:
  ```bash
  cd backend
  node --test tests/api.test.js
  ```
- Postman collection: import `backend/postman/Nutrition-Assistant.postman_collection.json`.

## Deployment

### Backend (Render)
1. Create a **New Web Service** (or Blueprint using `render.yaml`) in Render connected to this GitHub repo.
2. Set **Root Directory** to `backend`, **Build Command** to `npm install`, **Start Command** to `npm start`.
3. Add Environment Variables:
   - `MONGO_URI` — your MongoDB Atlas connection string
   - `JWT_SECRET` — a strong random secret
   - `CLIENT_URL` — your deployed Vercel frontend URL (e.g. `https://nutrition-assistant-app.vercel.app`)

### Frontend (Vercel)
1. Import this GitHub repo in Vercel with **Root Directory** set to `frontend` (Framework Preset: **Vite**).
2. Add Environment Variable:
   - `VITE_API_URL` — your deployed Render backend URL + `/api` (e.g. `https://nutrition-assistant-api.onrender.com/api`)
3. `frontend/vercel.json` is included for SPA client-side routing.
