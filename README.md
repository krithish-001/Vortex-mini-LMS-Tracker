# 🎓 Mini-LMS Video Tracker

A production-quality **MERN Stack** Learning Management System for watching course videos, tracking completion, and resuming where you left off.

![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=flat&logo=mongodb&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=flat&logo=express&logoColor=white)
![React](https://img.shields.io/badge/React-61DAFB?style=flat&logo=react&logoColor=black)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat&logo=nodedotjs&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-06B6D4?style=flat&logo=tailwindcss&logoColor=white)
![Zustand](https://img.shields.io/badge/Zustand-FF6B35?style=flat)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat&logo=vite&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=flat&logo=docker&logoColor=white)

---

## ✨ Features

| Feature | Description |
|---|---|
| 📚 Course Sidebar | Scrollable module list with **Completed** ✓ / **Pending** status labels |
| 🎬 HTML5 Video Player | Native video controls, no external dependencies |
| ✅ Mark as Complete | Optimistic UI update — sidebar and progress bar react instantly |
| ⚡ Optimistic UI | State updates before API responds; rolls back automatically on failure |
| 📊 Progress Bar | Animated "X of Y videos completed — Z%" with shimmer effect |
| 🔄 Reset Progress | One-click session reset with confirmation modal |
| 🔁 Video Resume *(Bonus)* | Auto-saves timestamp every 5s; seeks to saved position on revisit |
| 🏁 Auto-Complete *(Bonus)* | Video reaching the end automatically marks the module complete |
| 🌙 Dark Glassmorphism UI | Premium dark theme with branded indigo palette |
| 🐳 Docker Support *(Bonus)* | Full stack spins up with `docker-compose up --build` |
| 🛡️ Rate Limiting | 200 req/15min per IP on all API routes |
| 📝 Request Logging | Morgan HTTP logger (dev format in development) |
| 🔍 Input Validation | All API routes validate params and body before reaching controllers |
| 🚨 Error Boundary | React Error Boundary prevents blank screens on JS exceptions |

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite 5, TailwindCSS 3 |
| State Management | Zustand 4 |
| HTTP Client | Axios |
| Backend | Node.js 20, Express 4 |
| Database | MongoDB 7, Mongoose 8 |
| Security | express-rate-limit |
| Logging | morgan |
| Container | Docker, Docker Compose |

---

## 📁 Project Structure

```
mini-lms/
├── backend/
│   ├── config/
│   │   └── db.js                   # MongoDB connection (IPv4-safe, 5s timeout)
│   ├── controllers/
│   │   ├── courseController.js     # GET /api/courses/:id
│   │   └── progressController.js  # GET/PUT/DELETE progress endpoints
│   ├── middleware/
│   │   ├── errorHandler.js         # Centralised error normaliser
│   │   └── validate.js             # Per-route request validation
│   ├── models/
│   │   ├── Course.js               # Course schema (ref → Module[])
│   │   ├── Module.js               # Module/video schema
│   │   └── UserProgress.js         # Progress schema (compound index)
│   ├── routes/
│   │   ├── courseRoutes.js
│   │   └── progressRoutes.js
│   ├── seed/
│   │   └── seed.js                 # Idempotent seeder with 5 modules
│   ├── .env.example
│   ├── Dockerfile
│   ├── package.json
│   └── server.js                   # Entry point: Morgan + Rate-limit + CORS
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── CourseSidebar.jsx   # Left pane — module list + Reset button
│   │   │   ├── ErrorBoundary.jsx   # React Error Boundary
│   │   │   ├── ErrorMessage.jsx    # API/config error fallback UI
│   │   │   ├── Loader.jsx          # Full-screen loading spinner
│   │   │   ├── ModuleItem.jsx      # Sidebar row (Completed/Pending labels)
│   │   │   ├── ProgressBar.jsx     # Animated progress with reset pulse
│   │   │   ├── ResetConfirmModal.jsx # Glassmorphism confirmation dialog
│   │   │   └── VideoPlayer.jsx     # Video + Mark Complete + Auto-complete
│   │   ├── hooks/
│   │   │   └── useProgress.js      # Bootstrap hook (fresh-session: no restore)
│   │   ├── pages/
│   │   │   └── CoursePage.jsx      # Two-pane layout + toast system
│   │   ├── services/
│   │   │   └── api.js              # Axios instance + all API functions
│   │   ├── store/
│   │   │   └── useLmsStore.js      # Zustand store with optimistic updates
│   │   ├── utils/
│   │   │   ├── constants.js        # Centralised timing/config constants
│   │   │   └── formatters.js       # formatDuration, formatDate, calcProgress
│   │   ├── App.jsx
│   │   ├── index.css               # Glassmorphism + animation CSS
│   │   └── main.jsx
│   ├── .env.example
│   ├── Dockerfile
│   ├── index.html
│   ├── nginx.conf
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── vite.config.js
│
├── docker-compose.yml
└── README.md
```

---

## ⚙️ Environment Variables

### Backend (`backend/.env`)

```env
# Local MongoDB — use 127.0.0.1 NOT localhost (avoids IPv6/ECONNREFUSED on Windows)
MONGO_URI=mongodb://127.0.0.1:27017/mini-lms
PORT=5000
NODE_ENV=development
# Optional: restrict CORS to your frontend origin
# CLIENT_ORIGIN=http://localhost:3000
```

### Frontend (`frontend/.env`)

```env
VITE_API_BASE_URL=http://localhost:5000/api
# Paste the Course ID printed by the seed script:
VITE_COURSE_ID=<paste here after running npm run seed>
VITE_USER_ID=demo-user-001
```

---

## 🚀 Quick Start (Local)

### Prerequisites
- Node.js ≥ 18
- MongoDB Community Server running locally
- npm

### 1. Install dependencies

```bash
cd backend && npm install
cd ../frontend && npm install
```

### 2. Configure environment

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Edit `backend/.env` — the default `MONGO_URI=mongodb://127.0.0.1:27017/mini-lms` works for most local setups.

### 3. Start MongoDB (Windows)

```bash
# As Administrator:
net start MongoDB
```

### 4. Seed the database

```bash
cd backend
npm run seed
```

The seeder will:
- Clear any existing data
- Insert `"Advanced JavaScript"` with 5 ordered modules
- **Print the Course ID** — copy it into `frontend/.env` as `VITE_COURSE_ID`

### 5. Run backend + frontend

```bash
# Terminal 1
cd backend && npm run dev     # http://localhost:5000

# Terminal 2
cd frontend && npm run dev    # http://localhost:3000
```

---

## 📡 API Reference

### `GET /api/courses/:id`
Returns the course with its modules populated and sorted by `order`.

```json
{
  "success": true,
  "data": {
    "_id": "...",
    "title": "Advanced JavaScript",
    "modules": [
      { "_id": "...", "title": "Closures", "order": 1, "duration": 420, "videoUrl": "..." }
    ]
  }
}
```

---

### `GET /api/progress/:userId/:courseId`
Returns the user's progress (or an empty shell on first visit — never 404).

```json
{
  "success": true,
  "data": {
    "userId": "demo-user-001",
    "courseId": "...",
    "completedModules": [
      { "moduleId": "...", "completedAt": "2026-05-22T...", "watchedSeconds": 120 }
    ]
  }
}
```

---

### `PUT /api/progress/:userId/:moduleId`
Mark a module as completed. `completed: false` removes the entry.

**Body:**
```json
{ "completed": true, "courseId": "...", "watchedSeconds": 420 }
```

---

### `PUT /api/progress/:userId/:moduleId/watch` *(Bonus)*
Save video resume position without marking as complete.

**Body:**
```json
{ "courseId": "...", "watchedSeconds": 185 }
```

---

### `DELETE /api/progress/:userId/:courseId`
Wipe all progress for a user+course. Used by the Reset Progress button.

---

### `GET /api/health`
```json
{ "success": true, "message": "Mini LMS API is running", "timestamp": "..." }
```

---

## 🐳 Docker Setup

### Run the full stack

```bash
# First, get the Course ID from a local seed run
cd backend && npm run seed   # copy the printed VITE_COURSE_ID

# Then start Docker
VITE_COURSE_ID=<your-id> docker-compose up --build
```

| Service | Port | URL |
|---|---|---|
| Frontend (Nginx) | 80 | http://localhost |
| Backend (Express) | 5000 | http://localhost:5000 |
| MongoDB | 27017 | mongodb://localhost:27017 |

```bash
# Seed inside Docker
docker-compose exec backend node seed/seed.js

# Stop everything
docker-compose down

# Stop + wipe database
docker-compose down -v
```

---

## 🧠 Architecture Decisions

### Fresh-Session Design
The app intentionally does **not** restore saved progress on page load. `fetchProgress()` is not called on startup — the app always opens with 0% progress. This gives a clean demo feel. Progress is still persisted to MongoDB so the Reset button has something to wipe.

### Optimistic UI
`markAsComplete()` in Zustand:
1. Snapshots current state
2. Updates UI immediately (sidebar icon + progress bar)
3. Fires `PUT /api/progress` in the background
4. On success: syncs with server's canonical data
5. On failure: reverts to snapshot + shows error toast

### Completion Semantics
A module is **completed** only if `completedAt` is a real `Date`. Watch-only entries (from the video resume feature) store `completedAt: null` and are never counted as complete. This contract is consistent between frontend and backend.

### Video Resume
Saves the current playback position every 5 seconds while the video plays. On re-opening a module, seeks to the saved position once `loadedmetadata` fires.

### Auto-Complete
When the video's `ended` event fires, a 1.2s delay timer starts. If the user hasn't already marked the module complete, it auto-completes. The delay prevents false triggers from seek scrubbing to the end.

---

## 🔒 Security Notes

- **Rate limiting**: 200 requests per 15-minute window per IP (express-rate-limit)
- **Body size limit**: Request bodies capped at 10kb
- **Input validation**: All route params and body fields validated before reaching controllers
- **CORS**: Scoped to `CLIENT_ORIGIN` env var in production

---

## 🏗 Potential Future Improvements

- [ ] JWT authentication + user accounts
- [ ] Multiple courses
- [ ] Quiz/assessment module
- [ ] Admin panel for course management
- [ ] Video upload with cloud storage (S3/Cloudinary)
- [ ] Email notifications on course completion
- [ ] Sentry error tracking integration

---

*Built as a Mini-LMS assignment demonstrating MERN Stack best practices, optimistic UI, and production architecture patterns.*
