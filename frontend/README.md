# PeopleDesk frontend — 101570138

React 19 + React Router + Axios, with Vite and custom responsive CSS.

```bash
npm ci
cp .env.example .env
npm run dev
```

Requires Node.js 22.12+. Run the backend at http://localhost:3000, with `CORS_ORIGIN=http://localhost:5173`, then open http://localhost:5173. `VITE_API_URL` controls the shared Axios base URL. `npm run build` creates production files in `dist/`.

Screens: `/signup`, `/login`, `/employees`, `/employees/add`, `/employees/:id`, `/employees/:id/edit`, plus a Not Found page. Employee routes require a token. Axios adds Bearer authentication, and protected-request 401 responses clear the session. JWTs are stored in localStorage/Context; see the root README for the security trade-off.

The frontend never connects to MongoDB. For Docker, use the combined repository root: nginx serves the built React files and proxies `/api`, `/uploads`, and `/health` to the backend. Do not include `node_modules`, `.env`, or `dist` in the source ZIP.
