import Product from '../models/Product.js'
import Store from '../models/Store.js'
import PriceHistory from '../models/PriceHistory.js'
import CronLog from '../models/CronLog.js'

const JOB_NAME = 'price-scrape-daily'
const SCHEDULE = '0 3 * * *' // 3:00 AM daily

/**
 * In production this would call real store APIs / scrapers. Here it appends
 * one new price point per product/store, derived from the last known price
 * with small randomized daily movement (a bounded random walk), which is
 * what feeds the moving-average and inflation-detection jobs downstream.
 */
export async function runPriceScrape() {
  try {
    const products = await Product.find()
    const stores = await Store.find()

    for (const product of products) {
      for (const store of stores) {
        const last = await PriceHistory.findOne({ product: product._id, store: store._id }).sort({ date: -1 })
        const basePrice = last?.price ?? product.basePrice

        // Bounded random walk: +/- 3% day over day
        const drift = (Math.random() - 0.5) * 0.06
        const newPrice = Math.max(1, Math.round(basePrice * (1 + drift) * 100) / 100)

        await PriceHistory.create({ product: product._id, store: store._id, price: newPrice, date: new Date() })
      }
    }

    await CronLog.findOneAndUpdate(
      { name: JOB_NAME },
      { schedule: SCHEDULE, lastRun: new Date(), status: 'Success', message: `Scraped ${products.length * stores.length} price points` },
      { upsert: true }
    )
  } catch (err) {
    await CronLog.findOneAndUpdate(
      { name: JOB_NAME },
      { schedule: SCHEDULE, lastRun: new Date(), status: 'Failed', message: err.message },
      { upsert: true }
    )
    throw err
  }
}

export const priceScrapeSchedule = SCHEDULE
export const priceScrapeName = JOB_NAME
