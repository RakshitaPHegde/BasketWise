import MovingAverage from '../models/MovingAverage.js'

const THRESHOLD_PCT = 5 // minimum deviation from 30-day moving average to trigger a signal

// GET /api/recommendations
export async function getRecommendations(req, res, next) {
  try {
    const rows = await MovingAverage.find().populate('product', 'name').populate('store', 'name')

    // Keep only the best (most negative / most positive) signal per product across stores
    const byProduct = new Map()
    for (const r of rows) {
      const key = String(r.product._id)
      const existing = byProduct.get(key)
      if (!existing || Math.abs(r.changePct) > Math.abs(existing.changePct)) {
        byProduct.set(key, r)
      }
    }

    const buyNow = []
    const buyLater = []

    for (const r of byProduct.values()) {
      if (r.changePct <= -THRESHOLD_PCT) {
        buyNow.push({
          item: r.product.name,
          change: r.changePct,
          store: r.store.name,
          reason: `Price is ${Math.abs(r.changePct)}% below its 30-day average`,
        })
      } else if (r.changePct >= THRESHOLD_PCT) {
        buyLater.push({
          item: r.product.name,
          change: r.changePct,
          store: r.store.name,
          reason: `Price is ${r.changePct}% above its 30-day average \u2014 likely to ease`,
        })
      }
    }

    buyNow.sort((a, b) => a.change - b.change)
    buyLater.sort((a, b) => b.change - a.change)

    res.json({ buyNow, buyLater })
  } catch (err) {
    next(err)
  }
}
