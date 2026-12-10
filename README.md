# AUREVIA REALTY & DEVELOPMENTS

> **Building Tomorrow. Creating Legacies.**

Full-stack luxury real estate development platform built with **React, TypeScript, Tailwind CSS v4, Framer Motion**, and a custom **Express + TypeScript REST API** backed by **PostgreSQL** (with zero-config embedded SQLite fallback and optional **Supabase** support).

---

## Demonstration Disclosure

- **AUREVIA Realty & Developments** is a fictional luxury real estate brand created for architectural and product demonstration.
- All project names, RERA identifiers (`DEMO-RERA-*`), financial metrics, customer testimonials, awards, and pricing figures are **illustrative demonstration data** and editable via the Admin Dashboard (`/admin`).

---

## Where to Manage Everything

| Component | Location / URL |
| :--- | :--- |
| **Frontend React App** | `src/` — runs at `http://127.0.0.1:5173` in dev |
| **Backend REST API** | `server/src/` — runs at `http://127.0.0.1:4000/api` |
| **API Explorer & Live Docs** | `http://127.0.0.1:4000/api/docs` (and `/api/health`) |
| **Admin CRM & CMS** | `/admin/login` → `/admin` (JWT authenticated against `users` table) |
| **Database Engine** | PostgreSQL (`DATABASE_URL` in `server/.env`) or automatic embedded SQLite (`server/data/aurevia.sqlite`) |
| **Uploaded Media** | `server/uploads/` served at `/uploads/*` |

---

## Running Full-Stack Locally

### 1. Start the Backend API + Database (`:4000`)
```powershell
cd C:\Users\Windows\.gemini\antigravity\scratch\aurevia\server
copy .env.example .env   # Optional: add DATABASE_URL for PostgreSQL 18
npm.cmd install
npm.cmd run dev
```

### 2. Start the Frontend (`:5173`)
```powershell
cd C:\Users\Windows\.gemini\antigravity\scratch\aurevia
npm.cmd install
npm.cmd run dev
```

Vite automatically proxies `/api/*` and `/uploads/*` to `http://127.0.0.1:4000`.

---

## Cloud Deployment (GitHub → Render / Railway)

### Option A: Render.com Blueprint (Recommended — includes Managed PostgreSQL)
1. Push your code to GitHub (`sherushaikh929-ui/AUREVIA-Realty-Developments`).
2. In Render Dashboard, click **New + → Blueprint** and select this repository.
3. Render reads [`render.yaml`](./render.yaml), provisions a managed PostgreSQL database (`aurevia-postgres`), builds both frontend and backend, and serves the entire platform from a single HTTPS URL.

### Option B: Railway / Fly.io (Docker)
- Deploy straight from GitHub using the included multi-stage [`Dockerfile`](./Dockerfile) and attach a PostgreSQL plugin (`DATABASE_URL`).
