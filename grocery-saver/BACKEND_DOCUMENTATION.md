# Basket — Grocery Savings Ledger
## Backend Documentation (Interview Reference)

This document explains the backend's architecture, data model, and
algorithms in enough depth to defend every design decision in an interview.
Each section ends with a "How to explain this" line you can say almost
verbatim.

---

## 1. What this backend does, in one paragraph

It's a Node.js/Express API backed by MongoDB that powers the grocery
savings frontend. It stores users, stores, products, and daily price
history; runs a 4-stage automated pipeline (via `node-cron`) that recomputes
moving averages, detects inflation spikes, and dispatches alerts; and
exposes REST endpoints for basket optimization, price comparison,
recommendations, inflation analytics, store consolidation, price tracking,
alerts, admin monitoring, and user settings — all behind JWT authentication.

**How to explain this:** *"It's the data and logic layer for a grocery
price-optimization app. The interesting engineering isn't CRUD — it's the
basket optimizer, the moving-average recompute, and the inflation-spike
detector, all running as a scheduled pipeline against real time-series
price data in MongoDB."*

---

## 2. Tech stack and why each piece was chosen

| Technology | Why |
|---|---|
| **Express** | Minimal, unopinionated HTTP framework — enough structure (routers, middleware) without forcing a specific architecture, which fits a REST API of this size. |
| **MongoDB + Mongoose** | See section 3 for the full "why MongoDB over SQL" answer. Mongoose adds schema validation, typed models, and query helpers on top of the native driver. |
| **JWT (`jsonwebtoken`)** | Stateless auth — the server doesn't need a session store; any request just needs a valid signed token, which scales horizontally without sticky sessions. |
| **bcryptjs** | Password hashing with a work factor (salt rounds), chosen as the pure-JS variant of bcrypt to avoid native-binding build issues across environments (a very common real-world friction point). |
| **node-cron** | Lets the automated pipeline (price scrape → moving average → inflation detection → alert dispatch) run in-process on a schedule, matching how a small-to-mid-size app would implement this before graduating to a dedicated job queue (e.g. BullMQ) at higher scale. |
| **dotenv, cors, morgan** | Standard operational plumbing: environment config, cross-origin access for the frontend's separate origin, and request logging for debugging. |

---

## 3. Why MongoDB instead of a relational database

This is one of the most common interview questions for this project — have
a real answer, not just "the assignment said MERN":

- **Time-series price data** (`PriceHistory`) is naturally
  document-shaped and write-heavy (one row per product/store/day) — Mongo
  handles high-volume inserts well and doesn't require a rigid schema
  migration every time a new field is added.
- **Flexible, evolving schemas**: a grocery product could have wildly
  different attributes (a fresh vegetable vs. packaged snack vs. dairy) —
  Mongo doesn't force every product into the same rigid column set the way
  a normalized SQL table would.
- **Read patterns**: most queries here are "give me everything for this
  product across stores" or "give me this user's tracked items" — these
  map cleanly to single-collection queries with population (Mongoose's
  `.populate()`), rather than needing complex multi-table joins.

**Honest tradeoff to mention if pushed:** a relational database would
actually enforce referential integrity (e.g. guarantee a `PriceHistory` row
can't reference a deleted product) more strongly than Mongoose references
do by default. This app accepts that tradeoff because the write patterns
and time-series shape favor Mongo, but a payments or inventory-integrity
heavy system might lean relational instead.

---

## 4. Project structure

```
src/
  config/db.js           MongoDB connection (Mongoose)
  models/                 8 schemas — see section 5
  middleware/
    auth.js                JWT verification (requireAuth)
    errorHandler.js         404 handler + centralized error handler
  utils/
    movingAverage.js        Moving-average + % deviation math
    basketOptimizer.js       Price normalization, substitution, consolidation
  jobs/                    4 cron jobs + a registration index — see section 8
  controllers/             One file per resource, contains the route logic
  routes/                  One file per resource, wires URLs to controllers
  seed/seed.js              Populates MongoDB with realistic demo data
  server.js                 App entry point — wires everything together
```

**How to explain this:** *"It follows a fairly standard layered structure:
routes define URLs and which controller handles them, controllers contain
the request/response logic, and anything that's real business logic —
the optimizer, the moving average math — is pulled out into `utils/` so
it's independently testable and isn't tangled up with Express's req/res
objects."*

---

## 5. Data model (MongoDB collections)

### `User`
`name`, `email` (unique), `passwordHash` (bcrypt), `monthlyBudget`,
`preferredStores` (array of store names), `currency`, `notifications`
(sub-document of 4 booleans). Has a `toSafeJSON()` instance method that
strips `passwordHash` before sending user data to the client — this is
the single place that guarantees the hash never leaks in a response.

### `Store`
Just `name` (unique) — kept intentionally minimal; could grow to include
location/geo data for a "stores near me" feature later.

### `Product`
`name`, `brand`, `category` (enum: Grains/Dairy/Produce/Oils/Pulses/Snacks),
`unit`, `basePrice` (a reference/MRP-ish price), and critically
**`substitutionGroup`** — a string like `"milk"` or `"sunflower-oil"`.
Products sharing a `substitutionGroup` are considered swappable by the
optimizer. A compound unique index on `(name, brand)` prevents duplicate
product/brand entries.

### `PriceHistory`
The time-series backbone: `product` (ref), `store` (ref), `price`, `date`.
One document per product/store/day. Indexed on `(product, store, date
descending)` since every read pattern is "give me this product's recent
prices at this store, newest first."

### `MovingAverage`
A **derived/materialized** collection — not raw data, but the *result* of
the moving-average-recompute cron job: `product`, `store`, `avg30` (30-day
average), `currentPrice` (most recent price), `changePct` (% deviation of
current price from the 30-day average). Unique on `(product, store)` — one
row per pair, updated in place (`upsert`) rather than accumulating history,
because this collection represents "the current state," not a log.

**Why materialize this instead of computing it on every request?**
Recomputing a 30-day average from scratch on every page load would mean
scanning up to 90 days of `PriceHistory` per product/store, every time any
user loads the Recommendations or Dashboard page. Precomputing it once a
day (or on-demand via the admin refresh) trades a small amount of staleness
for a large reduction in read-time cost — a classic read-heavy /
write-light optimization.

### `TrackedItem`
Join collection: `user` (ref), `product` (ref), `alertActive` (boolean).
Unique on `(user, product)` — a user can track a given product only once.
This is what scopes alerts to a specific user rather than blasting every
alert to everyone.

### `Alert`
`user` (ref), `type` (enum: inflation/price-drop/budget), `severity` (enum:
high/medium/good), `message`, optional `product`/`store` refs, `dismissed`
(boolean, used for a soft-delete pattern instead of actually deleting rows
— preserves history for later analysis).

### `CronLog`
`name` (unique), `schedule` (cron expression string), `lastRun`, `status`
(Success/Failed), `message`. Every pipeline job upserts its own row here on
every run — this is literally what the Admin page's "cron pipeline status"
table displays.

**How to explain the schema design as a whole:** *"I split this into 'raw
data' (PriceHistory — an append-only log) versus 'derived state'
(MovingAverage — a materialized, upserted snapshot). That distinction
matters: you never want your source-of-truth time series and your
computed cache to be the same collection, because then you can't
tell the difference between 'a new price came in' and 'we recomputed
the average' — and you'd lose the ability to recompute with a different
window size later without re-scraping data."*

---

## 6. Authentication flow, step by step

1. **Signup** (`POST /api/auth/signup`): validate `name`/`email`/`password`
   present → check for existing user with that email → hash the password
   with `bcrypt.hash(password, 10)` (10 salt rounds) → create the `User`
   document → sign a JWT (`jwt.sign({ sub: user._id }, JWT_SECRET, {
   expiresIn })`) → return `{ token, user: user.toSafeJSON() }`.
2. **Login** (`POST /api/auth/login`): find user by email → `bcrypt.compare`
   the provided password against the stored hash → sign and return a token
   the same way. Deliberately returns the same generic "Invalid email or
   password" message whether the email doesn't exist or the password is
   wrong — this prevents an attacker from using the error message to
   enumerate which emails have accounts (a real security consideration, not
   an accident).
3. **Every protected route** goes through `requireAuth` middleware: reads
   the `Authorization: Bearer <token>` header, verifies the JWT signature
   and expiry with `jwt.verify`, loads the corresponding `User` from the
   token's `sub` claim, and attaches it to `req.user` so controllers never
   have to re-fetch it.

**How to explain this:** *"Passwords are never stored in plaintext or
even reversibly encrypted — bcrypt is a one-way hash with a built-in salt,
so even if the database leaked, an attacker gets hashes, not passwords.
Auth is stateless via JWT, so scaling to multiple server instances doesn't
need a shared session store — any instance can verify any token as long as
they share the same `JWT_SECRET`."*

**Known gap, worth naming if asked:** there's no refresh-token rotation or
token revocation list here — a stolen token is valid until it expires. In a
production system I'd add short-lived access tokens plus a refresh token
stored server-side (or in an httpOnly cookie) so a compromised token has a
small blast radius.

---

## 7. The core algorithms (this is the heart of the project)

### 7.1 Moving average (`utils/movingAverage.js`)

```
movingAverage(points, windowDays = 30)
```
Filters price points to those within the last `windowDays`, averages them.
Falls back to averaging *all* history if the window is empty (e.g. brand
new product with less than 30 days of data) rather than returning `null`
and breaking downstream calculations.

```
pctChange(current, baseline)
```
`((current - baseline) / baseline) * 100`, rounded to 1 decimal. This
single number — "how far is today's price from the recent average" — is
the input to both the Buy Now/Later recommendation logic and the inflation
spike detector. Same formula, different thresholds, different meaning:
that reuse is deliberate.

### 7.2 Basket optimizer (`utils/basketOptimizer.js`)

**`optimizeBasket(items, budget, preferredStores)`** — for each `{productId,
qty}` line item:

1. Add `basePrice * qty` to `rawTotal` (the "naive" cost — what you'd pay
   without any optimization).
2. **Price normalization**: query `MovingAverage` for this product across
   all stores, filter to `preferredStores` if the user specified any, and
   find the cheapest (`cheapestPriceForProduct`).
3. **Substitution logic**: look up every other `Product` sharing the same
   `substitutionGroup`, find the cheapest current price among *those* too.
4. Compare the two: if a substitution is strictly cheaper than the original
   product's best price, use the substitution instead, and record it in a
   `substitutions` array (so the frontend can show "Milk — Brand A →
   Milk — Brand B, ₹10 cheaper").
5. Add the chosen (possibly substituted) price × qty to `optimizedTotal`,
   and tally which store it came from in a `storeBreakdown` map.
6. After all items: return `rawTotal`, `optimizedTotal`, `savings`
   (the difference), `overBudget` (boolean), the `substitutions` list, and
   the `storeBreakdown`.

**`compareStoreConsolidation(items)`** — answers a different question:
"is it worth splitting this basket across multiple stores, or should I just
buy everything in one place?"

- **Multi-store cost**: for each item, pick the single cheapest store
  (regardless of user preference) — sum those.
- **Single-store cost**: for *every* store, check if that one store has
  all the requested items in stock (has a `MovingAverage` row for each),
  sum the total if so, and keep the minimum such total across all stores
  that could fulfill the whole basket.
- Return both totals, the difference (`savings`), and a per-store
  breakdown of what you'd buy where in the multi-store scenario.

**How to explain the optimizer as a whole:** *"It's not a generic
knapsack/linear-programming solver — it's a greedy, per-item algorithm:
for each item, independently pick the cheapest valid option (own product or
a substitution), across allowed stores. That's a deliberate simplicity
choice: it's O(items × stores × substitution-group-size), fast enough to
run synchronously on every request, and in practice captures most of the
achievable savings, because grocery substitution decisions are mostly
independent per item — buying cheaper milk doesn't usually change whether
cheaper rice is available. A true joint optimization (minimizing total
cost *and* number of stores simultaneously) would need something like
integer programming, which is more complexity than the problem calls for
here."* — **this is a great answer to "why not use a more sophisticated
algorithm," because it shows you understand the tradeoff, not that you
didn't think of it.**

### 7.3 Buy Now / Buy Later recommendations (`recommendationController.js`)

For every `MovingAverage` row, keep only the single most extreme signal per
product (across stores) — this avoids showing the same item 7 times, once
per store. Then classify:

- `changePct <= -5%` → **Buy Now** (price is meaningfully below its own
  recent average — a good time to buy).
- `changePct >= +5%` → **Buy Later** (price is elevated; likely to revert).
- Anything in between → no signal (price is behaving normally).

**How to explain this:** *"It's threshold-based anomaly detection against
a rolling baseline, which is a common, explainable pattern — I chose it
over something like a full time-series forecasting model (ARIMA, Prophet)
because at this data volume, a 5% deviation from a 30-day moving average is
both statistically meaningful and something a user can understand and trust
immediately, versus a black-box forecast."*

### 7.4 Inflation spike detection (`jobs/inflationSpikeJob.js`)

Same `changePct` signal, different threshold (8%, deliberately higher than
the 5% recommendation threshold — "worth mentioning to the user as a
notable spike" is a higher bar than "worth a buy-now nudge"), and a
different consequence: instead of just displaying it, it **writes an
`Alert` document** for every user actively tracking that product — but only
if that user doesn't already have an undismissed inflation alert for that
same product (prevents duplicate/spammy alerts on every daily run).

### 7.5 Category-level inflation (`inflationController.categoryBreakdown`)

A different calculation from the item-level spike detector: for each
product, compares the average price over the last 30 days against the
average over the *prior* 30 days (a 30-vs-30 window comparison, not a
single-point deviation), then averages that percentage across all products
in each category. This is closer to how real-world CPI/inflation figures
are actually computed (period-over-period basket comparison) than the
single-point "today vs. moving average" signal used elsewhere — worth
noting as a intentional difference if asked "why two different inflation
calculations?"

---

## 8. The automated cron pipeline

Registered in `jobs/index.js` via `node-cron`, run in this order (staggered
15 minutes apart so each stage's output is ready before the next reads it):

| Order | Job | Schedule | What it does |
|---|---|---|---|
| 1 | `price-scrape-daily` | `0 3 * * *` (3:00 AM) | Simulates ingesting a new price point per product/store — in production this would call real retailer APIs/scrapers; here it's a bounded random walk (±3%/day) from the last known price, which is realistic enough to exercise the downstream logic. |
| 2 | `moving-average-recompute` | `15 3 * * *` | Reads the last 90 days of `PriceHistory` per product/store, computes `avg30` and `changePct`, upserts into `MovingAverage`. |
| 3 | `inflation-spike-detect` | `30 3 * * *` | Reads `MovingAverage`, flags anything ≥8% above its average, creates `Alert` documents for tracking users. |
| 4 | `alert-dispatch` | `0 7 * * *` (7:00 AM) | Reads `MovingAverage` again, flags anything ≤‑8% (price drops), creates price-drop `Alert` documents — separated from step 3 both by *type* of signal and by *time* (morning, when a user is more likely to see/act on a "go buy this" notification vs. a 3am inflation detection run). |

Every job writes its own row to `CronLog` (upserted, so the Admin page
always shows the latest run per job, not an ever-growing log) — this is
literally what the frontend's Admin & Data Management page renders.

**Manual trigger**: `POST /api/admin/refresh` runs all four stages
synchronously, in order, on demand — useful for demos (don't want to wait
until 3am to show the pipeline working) and would map to a real "force
refresh" admin action in production.

**How to explain the pipeline design:** *"This is a classic ETL pattern —
extract (scrape), transform (recompute averages), and two load/action
stages (detect + dispatch) — implemented as four separate, independently
schedulable jobs rather than one monolithic function. That separation
matters operationally: if inflation detection has a bug, I can see that
specific job's `CronLog` entry says 'Failed' without the price scrape or
moving-average steps being affected, and I can re-run just that stage."*

**Where this would evolve at real scale:** `node-cron` runs in-process,
meaning if you have multiple server instances behind a load balancer, each
instance would try to run the same cron job — you'd get duplicate runs. At
scale, this logic would move to a dedicated job queue (BullMQ + Redis) or a
platform-level scheduler (e.g. a cloud provider's scheduled function) with
a single designated runner. Good to say this proactively.

---

## 9. API reference (grouped by concern, not just alphabetically)

**Auth** — `POST /auth/signup`, `POST /auth/login`, `GET /auth/me` 🔒

**Catalog** — `GET /products?search=` 🔒 — simple regex search on product
name, used to populate the basket-item picker.

**Pricing** — `GET /prices/compare?item=` 🔒 (cross-store table for one
item, computed relative to the average across those stores), `GET
/prices/history?item=&days=` 🔒 (monthly-aggregated price trend for a
chart).

**Optimization** — `POST /basket/optimize` 🔒 (section 7.2), `POST
/stores/consolidation` 🔒 (section 7.2), `GET /stores` 🔒 (store name list
for the preferred-stores picker).

**Intelligence** — `GET /recommendations` 🔒 (section 7.3), `GET
/inflation/trend` 🔒 (basket-wide MoM inflation), `GET /inflation/category`
🔒 (section 7.5), `GET /inflation/kpis` 🔒 (highest-rising / most-stable
item, computed by finding the max/min `changePct` across all
`MovingAverage` rows).

**Personalization** — `GET`/`POST /tracker` 🔒, `PATCH
/tracker/:productId/alert` 🔒, `GET /alerts?type=` 🔒, `DELETE /alerts/:id`
🔒 (soft-delete via `dismissed: true`), `GET`/`PUT /settings` 🔒.

**Ops** — `GET /admin/cron-jobs` 🔒, `GET /admin/products` 🔒, `POST
/admin/refresh` 🔒 (section 8).

🔒 = requires `Authorization: Bearer <token>`, enforced by `requireAuth`.

---

## 10. Error handling

- `notFound` middleware catches any request to an undefined route and
  returns a consistent 404 JSON shape instead of Express's default HTML
  error page.
- `errorHandler` is the last-registered middleware (Express convention:
  4-argument middleware `(err, req, res, next)` is automatically treated as
  error-handling) — logs the error server-side, and returns
  `err.status || 500` with a clean `{ message }` body, so the API never
  leaks a stack trace to the client.
- Every controller uses `try/catch` and calls `next(err)` on failure rather
  than handling errors inline per-route, so all error formatting stays
  centralized in one place.

---

## 11. Seed script (`src/seed/seed.js`)

Run via `npm run seed`. In order:

1. Connects to MongoDB, wipes every collection (idempotent — safe to
   re-run).
2. Inserts 7 stores and 12 products (with a small per-store price
   multiplier, e.g. Dmart trends ~5% cheaper, so the "cheapest store"
   logic has something real to find).
3. Generates 90 days of `PriceHistory` per product/store using a **bounded
   random walk with an engineered drift** — some products are tagged
   `trend: 'up'`, `'down'`, or `'flat'` so the demo data actually produces
   meaningful Buy Now signals and an inflation spike, instead of flat,
   uninteresting lines.
4. Creates a demo `User` (`demo@basket.app` / `demo1234`), and a handful of
   `TrackedItem` rows for that user.
5. Runs the moving-average, inflation-detection, and alert-dispatch jobs
   once immediately — so the very first login already has real computed
   data and alerts, not an empty state.
6. Manually seeds one `budget`-type alert, since that alert type is
   normally raised by a basket-optimize call exceeding budget rather than
   by the pipeline — this guarantees the Alerts Center has an example of
   every alert type out of the box.

**How to explain this:** *"The seed script isn't just inserting rows — it
actually runs the same pipeline jobs the cron scheduler runs, so the demo
data is produced by the real logic, not hand-faked to look right. That
matters: if I change the inflation-detection threshold, the seeded alerts
change too, automatically, because they come from the same code path."*

---

## 12. Anticipated interview questions + how to answer them

**Q: "Walk me through what happens when a request hits `/api/basket/optimize`."**
A: Express matches the route → `requireAuth` middleware verifies the JWT and
loads `req.user` → the controller validates `items` is a non-empty array →
calls `optimizeBasket()` in `utils/` → which, per item, queries
`MovingAverage` for the cheapest price across preferred stores and checks
substitution-group alternatives → aggregates totals → the controller
returns JSON → if anything throws, `next(err)` routes to the centralized
error handler.

**Q: "How would you add pagination?"**
A: The list-returning endpoints (`/alerts`, `/products`) currently return
everything unpaginated — at real scale I'd add `?page=&limit=` query
params, use Mongoose's `.skip().limit()`, and return a `{ data, page,
totalPages }` envelope.

**Q: "How would you test this?"**
A: Unit tests for the pure functions in `utils/` (`movingAverage`,
`pctChange`, and `optimizeBasket`/`compareStoreConsolidation` with a mocked
Mongoose model) since those contain the actual business logic; integration
tests for the routes using `supertest` against an in-memory MongoDB
instance (`mongodb-memory-server`) so tests don't depend on a real running
database.

**Q: "What's the biggest architectural risk in this design?"**
A: The `node-cron` in-process scheduling — it doesn't survive a server
restart mid-job gracefully, and it would double-run if this were deployed
across multiple instances. That's the first thing I'd replace with a real
job queue if this went to production.

**Q: "Why materialize `MovingAverage` instead of just calculating it in the
query?"** — covered in section 5, but the short version: *"read/write
tradeoff — this data is read far more often (every dashboard load, every
recommendation check) than it changes (once a day), so precomputing it once
and reading the cheap materialized version everywhere else is the right
trade."*

---

## 13. One-paragraph summary you can say out loud

*"I built the Express/MongoDB backend for a grocery savings platform: JWT
auth with bcrypt-hashed passwords, a real basket-optimization algorithm
that does price normalization across stores and same-category substitution,
a store-consolidation cost comparison, and a moving-average-based
recommendation and inflation-spike-detection system. That last part runs as
an actual 4-stage automated cron pipeline — price scrape, moving-average
recompute, inflation detection, alert dispatch — each stage logging its own
status, which is what the Admin dashboard on the frontend displays. It's
backed by 8 MongoDB collections, seeded with realistic 90-day price history
so the algorithms have real signal to work with, not just static demo
numbers."*
