# Basket — Grocery Savings Ledger
## Frontend Documentation (Interview Reference)

This document explains what was built, why it was built that way, and how to
talk about it in an interview. Read it top to bottom once, then use the
"How to explain this" boxes as your talking points.

---

## 1. What this project is, in one paragraph

Basket is a full-stack grocery price-optimization platform. The frontend is
a React single-page application with 12 pages that let a user build a
grocery basket under a budget, see which store (or combination of stores)
is cheapest, get "buy now vs. wait" timing advice per item, and monitor
inflation across categories. It's built to plug into a Node/Express +
MongoDB backend (documented separately), but works standalone against mock
data so it can be demoed without the backend running.

**How to explain this:** *"It's a MERN-stack grocery savings app. The core
value proposition is: given your shopping list and budget, tell me the
cheapest way to buy it — including whether to substitute a brand, or split
the trip across two stores instead of one."*

---

## 2. Tech stack and why each piece was chosen

| Technology | Why |
|---|---|
| **React 18 + Vite** | Vite gives near-instant dev server startup and HMR compared to Create React App (which is deprecated). React 18 is the current standard for component-based SPAs. |
| **React Router v6** | Client-side routing for 12 distinct pages without full page reloads. v6's nested `<Route>` + `<Outlet>` pattern keeps the sidebar/topbar shell rendered once instead of per-page. |
| **Tailwind CSS** | Utility-first CSS means no separate stylesheet per component, and a custom design system (colors, fonts) is defined once in `tailwind.config.js` and used everywhere consistently. |
| **Recharts** | A React-native charting library (built on D3 + SVG) — chosen over Chart.js because it integrates as actual React components (`<LineChart>`, `<Bar>`) rather than an imperative canvas API, which fits React's declarative model better. |
| **Axios** | Promise-based HTTP client with cleaner syntax than `fetch` for setting headers (like the JWT `Authorization` header) on every request. |
| **lucide-react** | Lightweight, tree-shakeable icon set — only the icons actually used get bundled. |
| **Context API (`AuthContext`)** | For an app this size, Context is enough to manage auth state globally; Redux/Zustand would be over-engineering for one piece of shared state. |

**How to explain this:** *"I picked each tool for a reason rather than
defaulting to the most popular option. Vite over CRA for build speed,
Recharts over Chart.js because it's idiomatic React, Context over Redux
because the only truly global state here is 'who's logged in' — pulling in
a state management library for that would be overkill."*

---

## 3. Project structure

```
src/
  components/
    layout/       Sidebar.jsx, Topbar.jsx, AppLayout.jsx  (the app shell)
    ui/           Panel.jsx, StatCard.jsx, Badge.jsx, Button.jsx (design system)
  context/
    AuthContext.jsx   (login/signup/demo-login/logout, JWT storage)
  data/
    mockData.js   (stand-in for API responses — see section 6)
  pages/
    12 page components, one per route
  App.jsx         (route definitions + ProtectedRoute wrapper)
  main.jsx        (React root, wraps App in BrowserRouter + AuthProvider)
  index.css       (Tailwind directives + a few custom classes)
```

**How to explain this:** *"I organized by responsibility, not by page —
`components/ui` holds anything reusable across pages (a card, a badge, a
button), `components/layout` holds the app shell, and `pages/` holds
route-level components that compose those pieces. That's a pattern that
scales: adding page 13 doesn't mean touching the layout code."*

---

## 4. Design system — the "grocery ledger" theme

Rather than using a generic admin-dashboard look, the UI is styled like a
grocery receipt / ledger:

- **Colors** (`tailwind.config.js`): `forest` (deep produce-green, primary),
  `marigold` (amber, accent — like a price-tag stamp), `tomato` (red, for
  rising prices/alerts), `basil` (green, for savings/good news), `paper` /
  `paperdim` (warm off-white backgrounds), `ledger` (the dashed-rule color).
- **Typography**: `Space Grotesk` for headings (a display face with
  character), `Inter` for body text (highly legible at small sizes),
  `IBM Plex Mono` for every number/price (monospace numerals align neatly
  in columns — like a real receipt or spreadsheet).
- **Signature elements**: a repeating dashed-line background
  (`bg-receipt-edge` / `.perforated`) used as section dividers, mimicking a
  perforated receipt edge; cards have a subtle "stamped" shadow
  (`shadow-stamp`).

This is implemented once as Tailwind config + a couple of CSS classes, then
reused everywhere — no page hand-rolls its own colors.

**How to explain this:** *"I didn't want this to look like every other
Bootstrap-y dashboard tutorial. I picked a visual metaphor — a grocery
receipt/ledger — and built a small design system around it: a real color
palette instead of default blues, monospace numerals so prices line up like
a real receipt, and dashed 'perforated' dividers. It's a small detail, but
it's the difference between 'I followed a tutorial' and 'I made a design
decision.'"*

---

## 5. Authentication flow

`src/context/AuthContext.jsx` wraps the whole app (`main.jsx`) and exposes:

- `login(email, password, rememberMe)` — POSTs to `/api/auth/login`. If the
  backend isn't running or the call fails, it **falls back to a mock login**
  so the UI is still fully demoable. This was a deliberate resilience
  choice, not a bug.
- `signup(name, email, password)` — same pattern, POSTs to `/api/auth/signup`.
- `loginAsDemo()` — instantly authenticates as a demo user, no network call.
- `logout()` — clears the token from storage and state.
- `isAuthenticated` — derived from whether a token exists.

The token and user object are persisted to `localStorage` so a page refresh
doesn't log the user out. `App.jsx` wraps every real page in a
`ProtectedRoute` component that checks `isAuthenticated` and redirects to
`/login` if false — this is how the 12 pages are gated behind login without
each page needing its own check.

**How to explain this:** *"Auth state lives in a React Context so any
component can ask 'is someone logged in' without prop-drilling. I made a
deliberate choice to have the login call gracefully fall back to a mock
session if the API call fails — that way the frontend is independently
demoable, which mattered a lot while the backend was still being built out
in parallel."*

**If asked "is this production-ready security?":** No — be upfront. The mock
fallback is a development/demo convenience. In production you'd remove the
fallback, enforce HTTPS, store the JWT in an httpOnly cookie instead of
`localStorage` (to reduce XSS token-theft risk), and add refresh-token
rotation.

---

## 6. Mock data layer — and how it maps to the real API

`src/data/mockData.js` is a single file exporting objects shaped **exactly**
like what the Express/MongoDB backend returns for each endpoint. Every page
imports from here today; wiring up the real backend is a matter of
replacing an import with an `axios.get('/api/...')` call — the shape
doesn't change, so components don't need to change.

Example: `kpis`, `monthlySpendTrend`, `buyNow`/`buyLater`, `basketCatalog`,
`substitutions`, `storesList`, `priceHistory`, `inflationTrend`,
`categoryInflation`, `storeConsolidation`, `trackedItems`, `alerts`,
`cronJobs`, `testimonials`.

**How to explain this:** *"I designed the mock data to be a contract — it's
shaped identically to the real API responses, so frontend development
didn't block on the backend being finished, and swapping mock data for a
real fetch call later is a one-line change per page, not a rewrite."*

---

## 7. Page-by-page walkthrough

### 7.1 Login / Signup (`Login.jsx`)
Split-screen layout: left panel is a hero (value prop, 3 stat callouts,
2 testimonials) shown only on large screens; right panel is the actual
form. Toggles between Login/Signup modes with local state, has a
"remember me" checkbox, a forgot-password sub-flow (`ResetPassword`
component, shown/hidden with `showReset` state), and a one-click demo
login button. All 12 downstream pages are unreachable without this.

*Talking point:* responsive design decision — the marketing/hero content
is hidden below `lg:` breakpoint rather than stacked, so mobile users see
a clean, focused form instead of a scrolled-through marketing page.

### 7.2 Dashboard (`Dashboard.jsx`)
The landing page after login. 4 `StatCard`s (Total Savings, Items Tracked,
Active Alerts, Stores Compared), an `AreaChart` (Recharts) showing
6-month spend vs. savings trend with gradient fills, a "cheapest store
combination" panel doing simple arithmetic (single-store cost − multi-store
cost = savings), and two side-by-side lists (Buy Now / Buy Later) pulled
from the recommendations data.

*Talking point:* this page is intentionally the "so what" summary — every
other page goes deep on one feature; the dashboard answers "what should I
actually do this week" in one glance.

### 7.3 Basket Optimizer (`BasketOptimizer.jsx`) — the core feature
Stateful: user adds items from a `<select>` (filtered to exclude items
already in the basket), sets quantity per item (bounded to ≥1), sets a
budget number input, and toggles preferred stores (multi-select via button
group). Clicking "Optimize basket" runs a **client-side simulated
optimization** (14% flat savings rate applied to the raw total) and renders
an optimized-total card, savings card, over/under-budget badge, and a list
of suggested substitutions.

*Talking point:* on the frontend this is intentionally a simplified
simulation — the **real** optimization logic (price normalization across
stores, substitution-group lookup, store-consolidation math) lives in the
backend (`basketOptimizer.js` there), because that's genuinely a
server-side/database concern: it needs live price data across every store,
which the frontend shouldn't be trusted to have cached correctly. This page
POSTs the same request shape to `/api/basket/optimize` once wired up.

### 7.4 Price Comparison (`PriceComparison.jsx`)
A search input (backed by an HTML `<datalist>` for autocomplete) drives two
panels: a sortable table of store prices for the selected item (cheapest
row gets a "Cheapest" badge), and a `LineChart` of that item's price over
time.

### 7.5 Recommendations (`Recommendations.jsx`)
Two-column Buy Now / Buy Later lists (same data as the Dashboard widget,
but full detail here) plus a plain-English "how this is calculated"
explainer — moving-average deviation crossing a threshold.

### 7.6 Analytics Dashboard (`AnalyticsDashboard.jsx`) — "Power BI style"
The most chart-dense page: a line chart (monthly savings), a bar chart
(store performance), a radar chart (price volatility by item), a pie chart
(category spending), and a manually-built "heatmap" (a CSS grid of colored
cells where background opacity scales with inflation %, since Recharts has
no built-in heatmap primitive). Three filter dropdowns (range/store/category)
are wired to local state and ready to trigger a real refetch once connected
to the backend.

*Talking point:* deliberately used four different chart types
(line/bar/radar/pie) rather than repeating one, to demonstrate range with
the charting library, and each was picked because it's the right shape for
that data — radar for a multi-item comparison across one axis (volatility),
pie for "share of a whole" (category spend), not because "more charts =
more impressive."

### 7.7 Inflation Monitor (`InflationMonitor.jsx`)
Two `StatCard`s (highest-rising item, most-stable item) plus a line chart
(basket-wide inflation trend) and a bar chart (category-wise inflation),
color-coded per category.

### 7.8 Store Optimization (`StoreOptimization.jsx`)
Three summary cards (single-store cost / multi-store cost / savings), a
horizontal bar chart of cost-by-store, and a list breakdown. This is the
UI for the store-consolidation algorithm.

### 7.9 Price Tracker (`PriceTracker.jsx`)
A table of tracked products (current price, 30-day average, alert badge),
with a bell icon that toggles the alert on/off per row (local state today;
`PATCH /api/tracker/:id/alert` once wired up). Price cells are colored red
if above average, green if below — a quick visual cue.

### 7.10 Alerts Center (`AlertsCenter.jsx`)
Filterable (All / Price drops / Inflation / Budget) list of alerts, each
dismissible with an X button (removes from local state; `DELETE
/api/alerts/:id` once wired up). Empty state handled explicitly ("you're
all caught up").

### 7.11 Admin & Data Management (`AdminData.jsx`)
A cron-job status table (job name, schedule, last run, Success/Failed
badge) and a tracked-products table, plus a "Trigger data refresh" button
that simulates a 1.2-second pipeline run with a spinning-icon loading
state — visually represents what `POST /api/admin/refresh` does for real
on the backend.

### 7.12 Profile & Settings (`Settings.jsx`)
Budget input, preferred-store multi-select, four notification toggles, and
a currency dropdown, with a "Save changes" button that shows a transient
"Saved." confirmation.

---

## 8. Key React patterns used (for "walk me through your code" questions)

- **Controlled inputs everywhere** — every form field's value comes from
  state and updates via `onChange`, never uncontrolled/ref-based inputs.
  This is the standard, testable React pattern.
- **Derived state via `useMemo`** — e.g. `BasketOptimizer.jsx` computes
  `rawTotal` with `useMemo` so it only recalculates when `items` changes,
  not on every render.
- **Lifting state up** — `AppLayout.jsx` owns the mobile sidebar's
  open/closed state and passes it down, rather than each page managing its
  own copy.
- **Composition over duplication** — `Panel`, `StatCard`, and `Badge` are
  generic enough to be reused on every page instead of each page writing
  its own card markup.
- **Route-based code organization** — `App.jsx` is the single source of
  truth for what routes exist; adding a page means adding one `<Route>`
  line and one sidebar nav entry, nothing else.

---

## 9. Anticipated interview questions + how to answer them

**Q: "Why Context API instead of Redux/Zustand?"**
A: The only cross-cutting state in this app is authentication. Redux earns
its complexity when you have many interacting slices of state updated from
many places; here, one Context with a handful of functions covers it
without extra boilerplate or a dependency.

**Q: "How would you scale this to real users?"**
A: Move the basket-optimization math server-side entirely (already true on
the backend), add pagination to the alerts/tracker tables once lists get
long, add React Query or SWR for server-state caching/refetching instead of
manual `useEffect` fetches, and code-split routes with `React.lazy` since
right now everything ships in one bundle (noted in the Vite build output —
712KB — as a known optimization opportunity).

**Q: "What would you do differently if you rebuilt this?"**
A: Introduce a typed API layer (TypeScript + generated types from the
backend, or at least Zod schemas) so the frontend/backend contract is
enforced at compile time instead of just "the mock data happens to match."

**Q: "How do you handle loading and error states?"**
A: Honestly — right now, since it renders from local mock/state, there
isn't real network loading/error UI. That's the next thing to add when
wiring up live `axios` calls: skeleton loaders per panel and toast/inline
error states on failed requests. Good to say this proactively rather than
be caught by it.

---

## 10. One-paragraph summary you can say out loud

*"I built a 12-page React SPA for a grocery savings platform — login,
dashboard, a budget-constrained basket optimizer with substitution logic,
cross-store price comparison, buy-now/buy-later timing recommendations, an
inflation monitor, store consolidation math, a price tracker, an alerts
center, an admin panel for the data pipeline, and settings. It's built with
Vite, Tailwind with a custom design system, React Router, and Recharts, and
every page is driven by data shaped exactly like the real API so it's a
drop-in swap once the Express/MongoDB backend — which I also built — is
connected."*
