import Alert from '../models/Alert.js'
import TrackedItem from '../models/TrackedItem.js'
import MovingAverage from '../models/MovingAverage.js'
import PriceHistory from '../models/PriceHistory.js'
import Product from '../models/Product.js'
import Store from '../models/Store.js'
import { compareStoreConsolidation } from '../utils/basketOptimizer.js'

function groupBy(array, keyFn) {
  return array.reduce((acc, item) => {
    const key = keyFn(item)
    const bucket = acc.get(key) || []
    bucket.push(item)
    acc.set(key, bucket)
    return acc
  }, new Map())
}

function round(value, digits = 2) {
  const factor = 10 ** digits
  return Math.round(value * factor) / factor
}

function timeAgo(date) {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000)
  const units = [
    ['year', 31536000],
    ['month', 2592000],
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
  ]
  for (const [name, secs] of units) {
    const value = Math.floor(seconds / secs)
    if (value >= 1) return `${value}${name[0]}${value > 1 ? 's' : ''} ago`
  }
  return 'just now'
}

export async function getAnalyticsOverview(req, res, next) {
  try {
    const stores = await Store.find().sort({ name: 1 })
    const alerts = await Alert.find({ user: req.user._id, dismissed: false })
    const trackedItems = await TrackedItem.find({ user: req.user._id }).populate('product', 'name category basePrice')

    const trackedPayload = trackedItems.map((t) => ({ productId: t.product._id, qty: 1 }))
    const consolidation = trackedPayload.length
      ? await compareStoreConsolidation(trackedPayload)
      : { singleStoreCost: 0, multiStoreCost: 0, savings: 0, breakdown: [] }

    const totalSavings = consolidation.savings
    const savingsChangePct = consolidation.singleStoreCost
      ? round((totalSavings / consolidation.singleStoreCost) * 100, 1)
      : 0

    const historyPoints = await PriceHistory.find().sort({ date: 1 }).populate('product', 'category')
    const byMonth = new Map()
    historyPoints.forEach((point) => {
      const label = point.date.toLocaleString('en-US', { month: 'short' })
      const bucket = byMonth.get(label) || { sum: 0, count: 0 }
      bucket.sum += point.price
      bucket.count += 1
      byMonth.set(label, bucket)
    })

    const monthlyPoints = [...byMonth.entries()].map(([month, bucket]) => ({
      month,
      avg: round(bucket.sum / bucket.count),
    }))

    const monthlySpendTrend = monthlyPoints.map((point, index) => ({
      month: point.month,
      spend: point.avg,
      savings: index === 0 ? 0 : round(Math.max(0, monthlyPoints[index - 1].avg - point.avg)),
    }))

    const movingAverages = await MovingAverage.find().populate('store', 'name').populate('product', 'name category')
    const byStore = groupBy(movingAverages, (row) => row.store.name)
    const storePerformance = [...byStore.entries()].map(([store, rows]) => {
      const avgChange = rows.reduce((sum, row) => sum + row.changePct, 0) / rows.length
      return { store, avgSavingsPct: round(-avgChange, 1) }
    }).sort((a, b) => b.avgSavingsPct - a.avgSavingsPct)

    const byProduct = groupBy(movingAverages, (row) => row.product.name)
    const priceVolatility = [...byProduct.entries()]
      .map(([item, rows]) => ({ item, volatility: round(rows.reduce((sum, row) => sum + Math.abs(row.changePct), 0) / rows.length, 1) }))
      .sort((a, b) => b.volatility - a.volatility)
      .slice(0, 6)

    const byCategory = groupBy(movingAverages, (row) => row.product.category)
    const categorySpending = [...byCategory.entries()].map(([name, rows]) => ({
      name,
      value: round(rows.reduce((sum, row) => sum + row.currentPrice, 0) / rows.length),
    }))

    const allProducts = await Product.find()
    const now = Date.now()
    const day = 24 * 60 * 60 * 1000
    const recentStart = new Date(now - 30 * day)
    const priorStart = new Date(now - 60 * day)
    const categoryBuckets = {}

    for (const product of allProducts) {
      const recent = await PriceHistory.find({ product: product._id, date: { $gte: recentStart } })
      const prior = await PriceHistory.find({ product: product._id, date: { $gte: priorStart, $lt: recentStart } })
      if (!recent.length || !prior.length) continue

      const recentAvg = recent.reduce((sum, p) => sum + p.price, 0) / recent.length
      const priorAvg = prior.reduce((sum, p) => sum + p.price, 0) / prior.length
      const pct = priorAvg ? round(((recentAvg - priorAvg) / priorAvg) * 100, 1) : 0

      const bucket = categoryBuckets[product.category] || { sum: 0, count: 0 }
      bucket.sum += pct
      bucket.count += 1
      categoryBuckets[product.category] = bucket
    }

    const categoryInflation = Object.entries(categoryBuckets).map(([category, { sum, count }]) => ({
      category,
      inflation: round(sum / count, 1),
    }))

    const highestRisingRow = movingAverages.reduce((best, row) => (!best || row.changePct > best.changePct ? row : best), null)
    const mostStableRow = movingAverages.reduce((best, row) => (!best || Math.abs(row.changePct) < Math.abs(best.changePct) ? row : best), null)
    const inflationKpis = {
      highestRising: highestRisingRow ? { name: highestRisingRow.product.name, pct: round(highestRisingRow.changePct, 1) } : null,
      mostStable: mostStableRow ? { name: mostStableRow.product.name, pct: round(Math.abs(mostStableRow.changePct), 1) } : null,
    }

    res.json({
      dashboard: {
        totalSavings,
        savingsChangePct,
        itemsTracked: trackedItems.length,
        activeAlerts: alerts.length,
        storesCompared: stores.length,
        currentBasketCost: consolidation.multiStoreCost,
        singleStoreCost: consolidation.singleStoreCost,
        monthlySpendTrend,
      },
      analytics: {
        monthlySpendTrend,
        storePerformance,
        priceVolatility,
        categorySpending,
        categoryInflation,
        inflationKpis,
      },
    })
  } catch (err) {
    next(err)
  }
}
