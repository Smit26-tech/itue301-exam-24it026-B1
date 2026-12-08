# SwiftParcel — Courier Booking and Tracking System

Frontend React + Vite application for the ITUE301 Advanced Web Development Frameworks practical examination project.

## Setup (Frontend)

1. Configure `frontend/.env`:
   ```env
   VITE_API_URL=http://localhost:5000
   ```
2. Install dependencies and run the development server:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
3. Build for production:
   ```bash
   cd frontend
   npm run build
   ```

## Performance Evidence (Code Splitting with `React.lazy` and `Suspense`)

`AgentPanel` is lazy-loaded in `frontend/src/App.jsx` using `React.lazy(() => import('./pages/AgentPanel'))` and wrapped in `<Suspense fallback={<p className="loading-text">Loading agent tools...</p>}>`.

### Main JS Bundle Size Comparison (`npm run build`)

| Build Variant | Main JS Bundle Size | `AgentPanel` Chunk |
| --- | --- | --- |
| Before lazy loading (static import) | `268.57 kB` (`84.82 kB` gzip) — `dist/assets/index-BwmlKoWT.js` | Bundled in main JS (none) |
| After lazy loading (`React.lazy`) | `270.16 kB` (`85.43 kB` gzip) — `dist/assets/index-Bk2-fm2b.js` | `0.39 kB` (`0.27 kB` gzip) — `dist/assets/AgentPanel-DFpmzy15.js` |

*(Note: With a minimal placeholder `AgentPanel`, Vite adds its small dynamic import preload helper to the main bundle while isolating `AgentPanel` into its own on-demand chunk `AgentPanel-DFpmzy15.js`.)*

### How to Capture the Separate Chunk

1. **In Vite Build Output:**
   - Run `npm run build` inside `frontend/`.
   - Inspect the terminal output (and `frontend/dist/assets/`): verify that a separate `dist/assets/AgentPanel-<hash>.js` file is emitted alongside `dist/assets/index-<hash>.js`.

2. **In Chrome DevTools Network (Slow 3G):**
   - Run `npm run preview` (or `npm run dev`) in `frontend/` and open the app in Chrome.
   - Open Chrome DevTools (`F12`) → **Network** tab → filter by **JS** → enable **Disable cache** → change throttling from **No throttling** to **Slow 3G**.
   - Load `/` and log in as the agent (`agent@swiftparcel.com` / `password123`) or navigate to `/agent` from a customer/logged-in session.
   - Observe that `AgentPanel-<hash>.js` is **not** downloaded on initial load of `/`, `/book`, or `/my-parcels`, and is fetched as a separate network request only when `/agent` is visited—during which `"Loading agent tools..."` renders briefly under **Slow 3G**.
