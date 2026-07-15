# Basket — Grocery Savings Ledger (Frontend)

A React frontend for a grocery basket-optimization platform: budget-constrained
basket optimization, price normalization & substitution logic, store
consolidation, moving-average price tracking, buy-now/buy-later
recommendations, inflation spike detection, and a Power BI–style analytics
dashboard.

This package is **frontend only**, built to plug into a Node/Express +
PostgreSQL API (MERN stack). Every page currently reads from mock data shaped
like real API responses (`src/data/mockData.js`), so it runs and looks
complete on its own — swap in real `axios` calls once your backend is ready.

## Tech stack

- React 18 + Vite
- React Router v6
- Tailwind CSS (custom "grocery ledger" design system — see `tailwind.config.js`)
- Recharts (all charts: line, bar, pie, radar, area)
- Axios (wired up for JWT-based auth calls)
- lucide-react (icons)

## Pages included

1. Login / Signup (hero, savings stats, testimonials, demo login, password reset)
2. Dashboard (KPI cards, spend/savings trend, buy now/later widget, cheapest store combo)
3. Basket Optimizer (add items, set budget & preferred stores, optimized output + substitutions)
4. Price Comparison (search, store price table, historical trend chart)
5. Recommendations (buy now / buy later, methodology)
6. Analytics Dashboard (Power BI–style: line, bar, radar, pie, heatmap + filters)
7. Inflation Monitor (spike trend, category-wise inflation, KPIs)
8. Store Optimization (single vs multi-store cost, consolidation breakdown)
9. Price Tracker (tracked products table with alert toggles)
10. Alerts Center (price-drop / inflation / budget alerts, filterable, dismissible)
11. Admin & Data Management (cron job status, tracked products, manual refresh trigger)
12. Profile & Settings (budget, preferred stores, notifications, currency)

## Getting started

### 1. Prerequisites

- Node.js 18+ and npm

### 2. Install dependencies

```bash
cd grocery-saver
npm install
```

### 3. Configure the API base URL (optional for now)

```bash
cp .env.example .env
```

By default `VITE_API_BASE_URL=/api`, which works with the Vite dev-server
proxy already configured in `vite.config.js` to forward `/api/*` requests to
`http://localhost:5000` (adjust the target to match your Express server).

If you don't have a backend running yet, the app still works: auth falls back
to a mock login, and every page renders from the bundled mock dataset.

### 4. Run the dev server

```bash
npm run dev
```

Visit `http://localhost:5173`. Log in with any email/password, use "Continue
with demo account," or sign up — all paths work without a backend.

### 5. Build for production

```bash
npm run build
npm run preview   # serves the production build locally
```

The build output goes to `dist/`.

## Wiring up your real backend

- Auth: `src/context/AuthContext.jsx` already calls `POST /api/auth/login` and
  `POST /api/auth/signup` and expects `{ token, user }` back; it falls back to
  a mock session if those calls fail, so you can develop the backend
  incrementally.
- Data: every page imports from `src/data/mockData.js`. Replace those imports
  with `axios.get('/api/...')` calls (e.g. `/api/basket/optimize`,
  `/api/prices/compare`, `/api/inflation/trend`, `/api/stores/consolidation`,
  `/api/alerts`, `/api/admin/cron-jobs`) as your Express + PostgreSQL routes
  come online. The shape of the mock data mirrors what those endpoints should
  return, so the swap should be mostly drop-in.
- JWT: store the token from your API in `localStorage`/`sessionStorage` (already
  handled in `AuthContext`) and attach it as an `Authorization: Bearer <token>`
  header on axios requests once your API requires it.

## Project structure

```
src/
  components/
    layout/       Sidebar, Topbar, AppLayout (shell used by all protected pages)
    ui/           Panel, StatCard, Badge, Button (shared design system pieces)
  context/
    AuthContext.jsx
  data/
    mockData.js   Mock API responses used by every page
  pages/
    Login.jsx
    Dashboard.jsx
    BasketOptimizer.jsx
    PriceComparison.jsx
    Recommendations.jsx
    AnalyticsDashboard.jsx
    InflationMonitor.jsx
    StoreOptimization.jsx
    PriceTracker.jsx
    AlertsCenter.jsx
    AdminData.jsx
    Settings.jsx
  App.jsx
  main.jsx
  index.css
```

## Design notes

The visual language is a "grocery ledger / receipt" theme: warm paper
background, deep produce-green primary, marigold accent (price-tag amber),
monospace numerals for all prices (`IBM Plex Mono`), dashed "perforated"
rules between sections, and a stamped-shadow card style — meant to feel like
a well-kept paper ledger rather than a generic admin template.
