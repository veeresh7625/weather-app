# WeatherScope 🌤️

> A full-stack Weather Monitoring Dashboard with secure backend proxy, MongoDB persistence, and production-ready deployment configuration.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite + Tailwind CSS |
| Backend | Node.js + Express |
| Database | MongoDB + Mongoose |
| Charts | Recharts |
| External API | OpenWeatherMap |
| Containerization | Docker + Docker Compose |

---

## Architecture

```
Browser
  ↓
Frontend (React / Vite) :5173
  ↓  /api/*  (never directly touches OpenWeatherMap)
Backend (Express) :5000
  ├→ Node-Cache (in-memory, TTL-based)
  ├→ OpenWeatherMap API (API key secured in .env)
  └→ MongoDB :27017 (saved locations, preferences)
```

The frontend **never calls OpenWeatherMap directly**. API keys live only in the backend environment.

---

## Quick Start (Development)

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)
- OpenWeatherMap API key (free at https://openweathermap.org/api)

### 1. Clone & setup

```bash
cd weather-dashboard
```

### 2. Configure the backend

```bash
cd backend
cp .env.example .env
# Edit .env and add your OPENWEATHER_API_KEY
```

### 3. Install & run backend

```bash
cd backend
npm install
npm run dev
# → Server running on http://localhost:5000
```

### 4. Install & run frontend

```bash
cd frontend
npm install
npm run dev
# → App running on http://localhost:5173
```

---

## Docker Deployment

```bash
# Build and start all services
docker-compose up --build

# Services:
# MongoDB   → localhost:27017
# Backend   → localhost:5000
# Frontend  → localhost:5173
```

Make sure `backend/.env` has your `OPENWEATHER_API_KEY` before running Docker.

---

## Deploy to Render + Vercel (Production)

### Backend → Render

1. Push your code to GitHub
2. Create a new **Web Service** on [render.com](https://render.com)
3. Settings:
   - **Root directory**: `backend`
   - **Build command**: `npm install`
   - **Start command**: `npm start`
4. Add environment variables in Render dashboard:
   ```
   NODE_ENV=production
   OPENWEATHER_API_KEY=your_key
   MONGODB_URI=mongodb+srv://... (MongoDB Atlas URI)
   FRONTEND_URL=https://your-app.vercel.app
   ```
5. Copy your Render backend URL (e.g. `https://weather-backend.onrender.com`)

### Frontend → Vercel

1. Import your GitHub repo on [vercel.com](https://vercel.com)
2. Settings:
   - **Root directory**: `frontend`
   - **Framework preset**: Vite
   - **Build command**: `npm run build`
   - **Output directory**: `dist`
3. Add environment variable:
   ```
   VITE_API_URL=https://weather-backend.onrender.com
   ```
4. Deploy!

---

## Endpoints Summary

| Method | Path | Description |
|--------|------|-------------|
| GET | `/health` | Health check |
| GET | `/api/weather/current?city=` | Current weather |
| GET | `/api/weather/forecast?city=` | 5-day forecast |
| GET | `/api/locations` | List saved locations |
| POST | `/api/locations` | Save a location |
| DELETE | `/api/locations/:id` | Delete a location |
| GET | `/api/user/preferences` | Get preferences |
| PUT | `/api/user/preferences` | Update preferences |

See [API_DOCS.md](./API_DOCS.md) for full documentation.

---

## Scalability Notes

### Current Architecture
- **Single-instance**: Works well for ~1,000 daily users
- **In-memory cache**: Reduces OpenWeatherMap API calls by ~90% for repeated queries
- **Rate limiting**: Prevents abuse at API and weather route levels

### Scaling to 100K+ users

| Concern | Solution |
|---------|----------|
| Cache | Replace `node-cache` with **Redis** (shared across instances) |
| Sessions | Add **JWT authentication** + refresh tokens |
| DB load | Add MongoDB **indexes**, consider **read replicas** |
| Backend | **Horizontal scaling** via PM2 cluster or Kubernetes |
| Frontend | Served via CDN (Vercel handles this automatically) |
| API rate | Upgrade OpenWeatherMap plan or add **request queue** |

### Future Auth Enhancements
The codebase is auth-ready:
- `userId` field in all models (currently `"default"`)
- Preferences keyed by userId
- Frontend has a Settings panel ready for login UI

To add auth:
1. Add `passport.js` + JWT to backend
2. Replace `"default"` userId with `req.user.id`
3. Add login/register pages to frontend

---

## Project Structure

```
weather-dashboard/
├── backend/
│   ├── src/
│   │   ├── app.js              # Express app (CORS, security)
│   │   ├── server.js           # Entry point
│   │   ├── controllers/        # Request handlers
│   │   ├── routes/             # Route definitions
│   │   ├── models/             # Mongoose schemas
│   │   ├── middleware/         # Error handler
│   │   └── services/           # Weather service + cache
│   ├── .env.example
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── App.jsx             # Root component + layout
│   │   ├── components/         # UI components
│   │   ├── hooks/              # useWeather (retry logic)
│   │   └── services/           # api.js (axios client)
│   ├── index.html
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── nginx.conf              # Production nginx config
│   └── Dockerfile
├── docker-compose.yml
├── API_DOCS.md
└── README.md
```
