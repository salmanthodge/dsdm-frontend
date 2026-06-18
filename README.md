# DSDM — Frontend

React + Vite + TypeScript + Tailwind SPA for the **Digital Signature & Document Management Platform**.

> Backend repo (full documentation, architecture, DB design, API): https://github.com/salmanthodge/dsdm-backend

## 🔗 Live Demo

| Resource | URL |
|---|---|
| **Web app** | https://dsdm-frontend.vercel.app |
| **API** | https://dsdm-api.onrender.com/api |
| **Public verification** | https://dsdm-frontend.vercel.app/verify |

**Demo credentials** — Admin: `admin@dsdm.local` / `Admin@12345` · User: `user@dsdm.local` / `User@12345`

## Features

- Landing, auth (login / register / forgot / reset password), public verification page
- Dashboard: upload PDFs, filter by status, download / delete
- Document editor: PDF preview (pdf.js), draw / type / upload signatures, click-to-place + drag, save draft / finalize signing
- Reusable signatures manager, role-gated admin console
- Responsive / mobile-friendly, TanStack Query data layer, silent token refresh

## Tech stack

React 18 · Vite · TypeScript · Tailwind CSS · React Router · TanStack Query · React Hook Form + Zod · react-pdf · react-signature-canvas · Axios

## Local development

```bash
npm install
cp .env.example .env     # VITE_API_URL=/api uses the dev proxy to localhost:4000
npm run dev              # http://localhost:5173
```

The dev server proxies `/api` to `http://localhost:4000` (see `vite.config.ts`), so cookies stay same-origin in development.

## Environment variables

| Variable | Purpose |
|---|---|
| `VITE_API_URL` | API base URL. `/api` in dev (proxy); full API URL in production, e.g. `https://dsdm-api.onrender.com/api` |

## Build & deploy

```bash
npm run build            # type-checks then builds to dist/
```

Deployed on **Vercel** (framework preset: Vite). `vercel.json` configures the build and SPA routing. Set `VITE_API_URL` to the production API URL in the Vercel project's Environment Variables **before** building (Vite inlines it at build time).
