import Product from '../models/Product.js'
import Store from '../models/Store.js'
import PriceHistory from '../models/PriceHistory.js'
import MovingAverage from '../models/MovingAverage.js'
import CronLog from '../models/CronLog.js'
import { movingAverage, pctChange } from '../utils/movingAverage.js'

const JOB_NAME = 'moving-average-recompute'
const SCHEDULE = '15 3 * * *' // 3:15 AM daily, right after the price scrape

export async function runMovingAverageRecompute() {
  try {
    const products = await Product.find()
    const stores = await Store.find()
    let updated = 0

    for (const product of products) {
      for (const store of stores) {
        const history = await PriceHistory.find({ product: product._id, store: store._id }).sort({ date: -1 }).limit(90)
        if (!history.length) continue

        const avg30 = movingAverage(history, 30)
        const currentPrice = history[0].price
        const changePct = pctChange(currentPrice, avg30)

        await MovingAverage.findOneAndUpdate(
          { product: product._id, store: store._id },
          { avg30, currentPrice, changePct, updatedAt: new Date() },
          { upsert: true }
        )
        updated += 1
      }
    }

    await CronLog.findOneAndUpdate(
      { name: JOB_NAME },
      { schedule: SCHEDULE, lastRun: new Date(), status: 'Success', message: `Recomputed ${updated} product/store moving averages` },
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

export const movingAverageSchedule = SCHEDULE
export const movingAverageName = JOB_NAME
