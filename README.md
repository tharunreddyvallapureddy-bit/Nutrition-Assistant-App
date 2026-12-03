# NutriPulse — Nutrition Assistant App (MERN)

Personalized, data-backed nutrition tracking, meal planning, smart grocery lists, and nutritionist consultation platform.

> **Clinical Boundary:** Built to complement—not replace—professional medical or clinical nutrition care.

## Project Structure
- `backend/` — Node.js + Express + MongoDB (Mongoose) REST API with JWT auth, BMR/TDEE calculator, food database, meal logging, recipes, weekly meal planner, grocery list aggregation, and consultation requests.
- `frontend/` — React + Vite responsive web app with Dashboard, Macro Progress Ring, Food Explorer, Recipes & Weekly Planner, Smart Grocery List, Profile/Targets, and Nutritionist Connect + Educational Hub.

## Quick Start

### 1. Backend
```bash
cd nutrition-assistant-app/backend
npm install
# Copy .env.example to .env and set MONGO_URI + JWT_SECRET
# Or run with in-memory MongoDB for local testing:
#   USE_MEMORY_DB=true npm run dev
npm run dev
```

### 2. Frontend
```bash
cd nutrition-assistant-app/frontend
npm install
npm run dev
```

### 3. Run API Smoke Tests
```bash
cd nutrition-assistant-app/backend
node --test tests/api.test.js
```
