import Product from '../models/Product.js'
import PriceHistory from '../models/PriceHistory.js'
import MovingAverage from '../models/MovingAverage.js'

// GET /api/prices/compare?item=Milk (1L)
export async function compareByStore(req, res, next) {
  try {
    const { item } = req.query
    if (!item) return res.status(400).json({ message: 'Query param "item" is required' })

    const product = await Product.findOne({ name: item })
    if (!product) return res.status(404).json({ message: `No product found matching "${item}"` })

    const rows = await MovingAverage.find({ product: product._id }).populate('store', 'name')
    if (!rows.length) return res.json({ product: product.name, rows: [] })

    const avgAcrossStores = rows.reduce((s, r) => s + r.currentPrice, 0) / rows.length

    const result = rows
      .map((r) => ({
        store: r.store.name,
        price: r.currentPrice,
        delta: Math.round(((r.currentPrice - avgAcrossStores) / avgAcrossStores) * 1000) / 10,
      }))
      .sort((a, b) => a.price - b.price)

    res.json({ product: product.name, rows: result })
  } catch (err) {
    next(err)
  }
}

// GET /api/prices/history?item=Milk (1L)&days=180
export async function priceHistoryTrend(req, res, next) {
  try {
    const { item, days = 180 } = req.query
    if (!item) return res.status(400).json({ message: 'Query param "item" is required' })

    const product = await Product.findOne({ name: item })
    if (!product) return res.status(404).json({ message: `No product found matching "${item}"` })

    const cutoff = new Date(Date.now() - Number(days) * 24 * 60 * 60 * 1000)
    const points = await PriceHistory.find({ product: product._id, date: { $gte: cutoff } }).sort({ date: 1 })

    // Aggregate to monthly average points for a clean line chart
    const byMonth = new Map()
    for (const p of points) {
      const key = p.date.toLocaleString('en-US', { month: 'short' })
      const bucket = byMonth.get(key) || { sum: 0, count: 0 }
      bucket.sum += p.price
      bucket.count += 1
      byMonth.set(key, bucket)
    }

    const history = [...byMonth.entries()].map(([date, { sum, count }]) => ({
      date,
      price: Math.round((sum / count) * 100) / 100,
    }))

    res.json({ product: product.name, history })
  } catch (err) {
    next(err)
  }
}
