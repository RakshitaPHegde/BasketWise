import CronLog from '../models/CronLog.js'
import Product from '../models/Product.js'
import Store from '../models/Store.js'
import { runPriceScrape } from '../jobs/priceScrapeJob.js'
import { runMovingAverageRecompute } from '../jobs/movingAverageJob.js'
import { runInflationSpikeDetection } from '../jobs/inflationSpikeJob.js'
import { runAlertDispatch } from '../jobs/alertDispatchJob.js'

// GET /api/admin/cron-jobs
export async function listCronJobs(req, res, next) {
  try {
    const jobs = await CronLog.find().sort({ name: 1 })
    res.json({
      jobs: jobs.map((j) => ({
        id: j._id,
        name: j.name,
        schedule: j.schedule,
        lastRun: j.lastRun,
        status: j.status,
      })),
    })
  } catch (err) {
    next(err)
  }
}

// GET /api/admin/products
export async function listTrackedProducts(req, res, next) {
  try {
    const products = await Product.find().sort({ name: 1 })
    const storeCount = await Store.countDocuments()
    res.json({
      products: products.map((p) => ({
        id: p._id,
        name: p.name,
        stores: storeCount,
        lastUpdated: p.updatedAt,
      })),
    })
  } catch (err) {
    next(err)
  }
}

// POST /api/admin/refresh - runs the full ETL pipeline synchronously, on demand
export async function triggerRefresh(req, res, next) {
  try {
    await runPriceScrape()
    await runMovingAverageRecompute()
    await runInflationSpikeDetection()
    await runAlertDispatch()
    res.json({ message: 'Pipeline refresh complete', ranAt: new Date() })
  } catch (err) {
    next(err)
  }
}
