# Data-Driven Volunteer Coordination System

## Run locally

### Prerequisites
- Node.js LTS
- A MongoDB connection string (MongoDB Atlas recommended)

### Backend
1. `cd backend`
2. Create `.env` (copy from `.env.example`)
3. `npm install`
4. `npm start`

Backend runs on `http://localhost:5000`.

Notes:
- Realtime notifications use Socket.IO on the same backend port.
- If Socket.IO is blocked by CORS in your environment, set `CLIENT_ORIGIN=http://localhost:5173` in `backend/.env`.

### Frontend
1. `cd frontend`
2. (Optional) Create `frontend/.env` (copy from `frontend/.env.example`) if backend is not on port 5000
2. `npm install`
3. `npm run dev`

Frontend runs on `http://localhost:5173`.
