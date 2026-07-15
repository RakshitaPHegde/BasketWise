import PriceHistory from '../models/PriceHistory.js'
import Product from '../models/Product.js'
import MovingAverage from '../models/MovingAverage.js'

// GET /api/inflation/trend -> basket-wide month-over-month inflation %
export async function trend(req, res, next) {
  try {
    const points = await PriceHistory.find().sort({ date: 1 })

    const byMonth = new Map()
    for (const p of points) {
      const key = p.date.toLocaleString('en-US', { month: 'short', year: '2-digit' })
      const bucket = byMonth.get(key) || { sum: 0, count: 0, label: p.date.toLocaleString('en-US', { month: 'short' }) }
      bucket.sum += p.price
      bucket.count += 1
      byMonth.set(key, bucket)
    }

    const months = [...byMonth.values()].map((b) => ({ label: b.label, avg: b.sum / b.count }))
    const result = []
    for (let i = 1; i < months.length; i++) {
      const prev = months[i - 1].avg
      const curr = months[i].avg
      const inflation = prev ? Math.round(((curr - prev) / prev) * 1000) / 10 : 0
      result.push({ month: months[i].label, inflation })
    }

    res.json({ trend: result })
  } catch (err) {
    next(err)
  }
}

// GET /api/inflation/category -> last 30 days vs prior 30 days, grouped by category
export async function categoryBreakdown(req, res, next) {
  try {
    const products = await Product.find()
    const now = Date.now()
    const day = 24 * 60 * 60 * 1000
    const recentStart = new Date(now - 30 * day)
    const priorStart = new Date(now - 60 * day)

    const categories = {}
    for (const product of products) {
      const recent = await PriceHistory.find({ product: product._id, date: { $gte: recentStart } })
      const prior = await PriceHistory.find({ product: product._id, date: { $gte: priorStart, $lt: recentStart } })
      if (!recent.length || !prior.length) continue

      const recentAvg = recent.reduce((s, p) => s + p.price, 0) / recent.length
      const priorAvg = prior.reduce((s, p) => s + p.price, 0) / prior.length
      const pct = ((recentAvg - priorAvg) / priorAvg) * 100

      const bucket = categories[product.category] || { sum: 0, count: 0 }
      bucket.sum += pct
      bucket.count += 1
      categories[product.category] = bucket
    }

    const result = Object.entries(categories).map(([category, { sum, count }]) => ({
      category,
      inflation: Math.round((sum / count) * 10) / 10,
    }))

    res.json({ categories: result })
  } catch (err) {
    next(err)
  }
}

// GET /api/inflation/kpis -> highest rising item + most stable item
export async function kpis(req, res, next) {
  try {
    const rows = await MovingAverage.find().populate('product', 'name')
    if (!rows.length) return res.json({ highestRising: null, mostStable: null })

    const highestRising = rows.reduce((a, b) => (b.changePct > a.changePct ? b : a), rows[0])
    const mostStable = rows.reduce((a, b) => (Math.abs(b.changePct) < Math.abs(a.changePct) ? b : a), rows[0])

    res.json({
      highestRising: { name: highestRising.product.name, pct: highestRising.changePct },
      mostStable: { name: mostStable.product.name, pct: Math.abs(mostStable.changePct) },
    })
  } catch (err) {
    next(err)
  }
}
