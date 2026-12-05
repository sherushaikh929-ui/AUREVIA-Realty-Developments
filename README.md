# AUREVIA REALTY & DEVELOPMENTS

> **Building Tomorrow. Creating Legacies.**

Luxury architectural real estate development platform built with **React, TypeScript, Tailwind CSS v4, Framer Motion**, and **Supabase (PostgreSQL + Authentication + Storage)** with a built-in **Local Demo Sandbox** fallback when Supabase credentials are not yet connected.

---

## Demonstration Disclosure

- **AUREVIA Realty & Developments** is a fictional luxury real estate brand created for portfolio and architectural platform demonstration.
- All project names, RERA identifiers (`DEMO-RERA-*`), financial metrics, customer testimonials, awards, and pricing figures are **illustrative demonstration data** and editable via the Admin Dashboard (`/admin`).

---

## Implemented Architecture & Features

- **14+ Routes & Pages**: Home (`/`), About Us (`/about`), Our Projects (`/projects`), Completed (`/projects/completed`), Ongoing (`/projects/ongoing`), Upcoming (`/projects/upcoming`), Individual Project Details (`/projects/:slug`), Our Experience (`/experience`), Customer Stories (`/stories`), Insights (`/insights`), Advisory Calculators & Comparison (`/tools`), Contact Us (`/contact`), Multi-Step Enquire Now (`/enquire`), Careers (`/careers`), Privacy Policy (`/privacy-policy`), and Protected Admin CRM (`/admin/login`, `/admin`).
- **Motion System**: Session-aware SVG monogram loading curtain, hero parallax + slow cinematic zoom, scroll-triggered masked image/text reveals, `prefers-reduced-motion` compliance, and **requestAnimationFrame** quintic ease-out **count-up statistics** with Indian numbering (`Intl.NumberFormat('en-IN')`).
- **Interactive Tools**: Home Loan EMI Calculator, Location-configurable Stamp Duty & Property Cost Estimator, 3-project Side-by-Side Comparison, Interactive Proximity Map, Floor Plan Switcher, Gallery Lightbox, Brochure Download, Site Visit Booking, and WhatsApp Concierge.
- **Protected Admin CRM & CMS**:
  - KPI dashboard & animated lead pipeline analytics
  - Lead search, status filtering, advisor assignment, internal activity notes, CSV/Excel export
  - Create & edit projects, upload hero media & brochures, post construction progress updates, and edit homepage counter statistics.

---

## Connecting Supabase (PostgreSQL + Auth + Storage)

The application runs immediately in **Local Demo Sandbox** mode without external credentials. To connect a live Supabase backend:

1. Create a Supabase project at [supabase.com](https://supabase.com).
2. Run the relational schema & Row Level Security (RLS) policies in [`supabase/schema.sql`](./supabase/schema.sql) inside the Supabase SQL Editor.
3. Create your staff user in **Supabase Auth -> Users**, and insert a matching row into `public.users` with `role = 'admin'` or `'sales_rep'`.
4. Copy `.env.example` to `.env` and populate:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```
5. Optionally configure `VITE_GA4_MEASUREMENT_ID`, `VITE_GTM_CONTAINER_ID`, `VITE_META_PIXEL_ID`, and `VITE_WHATSAPP_NUMBER`.

---

## Local Development

```bash
npm install
npm run dev
npm run build
```
