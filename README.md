# SwiftParcel — MERN Parcel Booking & Hub Management

A full-stack MERN application for booking, tracking, and managing parcel deliveries across hubs.

## Project Structure

- `backend/` — Express 5 + Mongoose REST API with JWT authentication, role-based authorization (`customer`, `agent`, `admin`), `node-cache` hub caching, and an `EventEmitter`-based notification listener.
- `frontend/` — React 19 + Vite + React Router DOM 7 + Axios SPA.

## Setup

### 1. Backend
```bash
cd backend
npm install
# Configure backend/.env (see backend/.env.example)
npm run dev
```

### 2. Frontend
```bash
cd frontend
npm install
# Configure frontend/.env with VITE_API_URL=http://localhost:5000/api
npm run dev
```

## API Endpoints

- `POST /api/auth/register` — Register customer or agent
- `POST /api/auth/login` — Login and receive JWT
- `GET /api/auth/me` — Get current user profile
- `GET /api/hubs` — List active hubs (cached)
- `POST /api/hubs` — Create hub (`agent`/`admin`)
- `PATCH /api/hubs/:id` — Update hub (`agent`/`admin`)
- `POST /api/parcels` — Book a parcel (authenticated)
- `GET /api/parcels/my` — List current user's parcels
- `GET /api/parcels/track/:trackingId` — Public tracking lookup
- `GET /api/parcels` — List all parcels (`agent`/`admin`)
- `PATCH /api/parcels/:id/status` — Update parcel status (`agent`/`admin`)
- `PATCH /api/parcels/:id/cancel` — Cancel a `booked` parcel
