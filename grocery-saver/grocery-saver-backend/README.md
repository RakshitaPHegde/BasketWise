# Basket — Grocery Savings Ledger (Backend)

Node.js/Express + MongoDB API for the grocery basket-optimization platform.
All data — users, stores, products, price history, moving averages, tracked
items, and alerts — lives in MongoDB via Mongoose. This is the backend half
of the MERN stack that the React frontend (`grocery-saver-frontend`) talks to.

## What's implemented

- **JWT auth**: signup/login with bcrypt-hashed passwords, `Authorization: Bearer <token>` on every protected route.
- **Basket optimizer**: price normalization across stores, substitution logic (cheaper same-category product), store consolidation math (`src/utils/basketOptimizer.js`).
- **Moving-average price tracking**: a `PriceHistory` collection (one row per product/store/day) feeds a recomputed `MovingAverage` collection (30-day average, current price, % deviation).
- **Buy-now / buy-later recommendations**: derived from each product's deviation from its own 30-day moving average.
- **Inflation spike detection**: flags products whose price has moved more than a threshold above their moving average and raises alerts for users tracking that product.
- **Automated cron pipeline** (`src/jobs/`), registered with `node-cron`:
  1. `price-scrape-daily` (03:00) — ingests a new daily price point per product/store
  2. `moving-average-recompute` (03:15) — recomputes 30-day moving averages
  3. `inflation-spike-detect` (03:30) — flags spikes, raises inflation alerts
  4. `alert-dispatch` (07:00) — raises price-drop alerts, simulates notification dispatch
  Every run is logged to a `CronLog` collection, which powers the Admin & Data Management page.
- **Alerts, price tracker, settings, admin** endpoints matching every page in the frontend.

## Tech stack

- Node.js + Express
- MongoDB + Mongoose
- JWT (`jsonwebtoken`) + `bcryptjs`
- `node-cron` for the scheduled ETL pipeline
- `cors`, `morgan`, `dotenv`

## Prerequisites

- Node.js 18+
- A MongoDB instance — either:
  - **Local**: install MongoDB Community Server ([mongodb.com/try/download/community](https://www.mongodb.com/try/download/community)), or
  - **Atlas**: a free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas) (get the connection string)

## Getting started

### 1. Install dependencies

```bash
cd grocery-saver-backend
npm install
```

### 2. Configure environment variables

```bash
cp .env.example .env
```

Edit `.env`:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/grocery_saver
PORT=5000
JWT_SECRET=replace_this_with_a_long_random_secret
JWT_EXPIRES_IN=7d
CORS_ORIGIN=http://localhost:5173
```

For MongoDB Atlas, replace `MONGODB_URI` with your Atlas connection string
(`mongodb+srv://...`).

### 3. Start MongoDB (if running locally)

```bash
# macOS (Homebrew)
brew services start mongodb-community

# Linux (systemd)
sudo systemctl start mongod

# Or run it in the foreground
mongod --dbpath /path/to/your/data/dir
```

Skip this step if you're using Atlas.

### 4. Seed the database

This populates stores, products, 90 days of realistic price history per
product/store, a demo user, tracked items, and runs the pipeline once to
generate initial moving averages and alerts.

```bash
npm run seed
```

You should see output ending with:

```
Demo login -> email: demo@basket.app | password: demo1234
```

### 5. Run the server

```bash
npm run dev     # with nodemon, auto-restarts on file changes
# or
npm start       # plain node
```

The API is now live at `http://localhost:5000`, and the cron pipeline is
registered (it'll run on its schedule; use the endpoint below to run it
on demand instead of waiting).

### 6. Connect the frontend

In the frontend project, make sure `.env` has:

```env
VITE_API_BASE_URL=/api
```

and that `vite.config.js`'s proxy target matches this backend's port (`5000`
by default — already configured). Start the frontend (`npm run dev`) and log
in with the demo account, or the account you created via `npm run seed`.

## API reference

All routes are prefixed with `/api`. Routes marked 🔒 require
`Authorization: Bearer <token>`.

| Method | Route | Description |
|---|---|---|
| POST | `/auth/signup` | Create an account, returns `{ token, user }` |
| POST | `/auth/login` | Log in, returns `{ token, user }` |
| GET  | `/auth/me` 🔒 | Current user |
| GET  | `/products?search=` 🔒 | List/search products |
| GET  | `/prices/compare?item=` 🔒 | Store-by-store price comparison for an item |
| GET  | `/prices/history?item=&days=` 🔒 | Historical price trend for an item |
| POST | `/basket/optimize` 🔒 | Body: `{ items: [{productId, qty}], budget, preferredStores }` |
| GET  | `/recommendations` 🔒 | Buy-now / buy-later signals |
| GET  | `/inflation/trend` 🔒 | Basket-wide monthly inflation % |
| GET  | `/inflation/category` 🔒 | Inflation % by category |
| GET  | `/inflation/kpis` 🔒 | Highest-rising / most-stable item |
| GET  | `/stores` 🔒 | List of store names |
| POST | `/stores/consolidation` 🔒 | Body: `{ items: [{productId, qty}] }` — single vs multi-store cost |
| GET  | `/tracker` 🔒 | Your tracked products |
| POST | `/tracker` 🔒 | Body: `{ productId }` — start tracking a product |
| PATCH | `/tracker/:productId/alert` 🔒 | Toggle alert on/off for a tracked product |
| GET  | `/alerts?type=` 🔒 | Your alerts, optionally filtered by type |
| DELETE | `/alerts/:id` 🔒 | Dismiss an alert |
| GET  | `/admin/cron-jobs` 🔒 | Pipeline job status/history |
| GET  | `/admin/products` 🔒 | Tracked products overview |
| POST | `/admin/refresh` 🔒 | Manually run the full ETL pipeline once |
| GET  | `/settings` 🔒 | Current user's preferences |
| PUT  | `/settings` 🔒 | Update budget/stores/notifications/currency |

## Project structure

```
src/
  config/db.js              MongoDB connection
  models/                   Mongoose schemas (User, Store, Product,
                             PriceHistory, MovingAverage, TrackedItem,
                             Alert, CronLog)
  middleware/
    auth.js                 JWT verification middleware
    errorHandler.js         404 + centralized error handler
  utils/
    movingAverage.js        Moving-average / % deviation math
    basketOptimizer.js      Price normalization, substitution, consolidation
  jobs/
    priceScrapeJob.js        \u2510
    movingAverageJob.js       \u251c cron pipeline steps 1\u20134
    inflationSpikeJob.js      \u2502  (each also runnable on demand via
    alertDispatchJob.js       \u2518   POST /api/admin/refresh)
    index.js                Registers all 4 with node-cron
  controllers/               Route handlers, one file per resource
  routes/                    Express routers, one file per resource
  seed/seed.js                Populates MongoDB with realistic demo data
  server.js                  App entry point
```

## Notes on the data model

- **Price normalization**: every product/store pair gets its own daily
  `PriceHistory` row; the basket optimizer and price-comparison endpoints
  read across stores for the same product to normalize and compare.
- **Substitution logic**: products share a `substitutionGroup` (e.g. both
  Milk brands share `"milk"`). The optimizer checks cheaper group-mates
  before finalizing a basket line item.
  when they cross a threshold.
- **Store consolidation**: `compareStoreConsolidation` computes the cheapest
  achievable cost if the whole basket were bought at one store, versus the
  sum of per-item cheapest stores, and returns the per-store breakdown.
