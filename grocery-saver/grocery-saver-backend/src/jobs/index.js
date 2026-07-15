import cron from 'node-cron'
import { runPriceScrape, priceScrapeSchedule, priceScrapeName } from './priceScrapeJob.js'
import { runMovingAverageRecompute, movingAverageSchedule, movingAverageName } from './movingAverageJob.js'
import { runInflationSpikeDetection, inflationSpikeSchedule, inflationSpikeName } from './inflationSpikeJob.js'
import { runAlertDispatch, alertDispatchSchedule, alertDispatchName } from './alertDispatchJob.js'

/**
 * Registers the full ETL pipeline as cron jobs:
 * 1. price-scrape-daily        - 03:00  ingest new price points
 * 2. moving-average-recompute  - 03:15  recompute 30-day moving averages
 * 3. inflation-spike-detect    - 03:30  flag inflation spikes, raise alerts
 * 4. alert-dispatch            - 07:00  raise price-drop alerts, dispatch notifications
 */
export function registerCronJobs() {
  const jobs = [
    [priceScrapeSchedule, runPriceScrape, priceScrapeName],
    [movingAverageSchedule, runMovingAverageRecompute, movingAverageName],
    [inflationSpikeSchedule, runInflationSpikeDetection, inflationSpikeName],
    [alertDispatchSchedule, runAlertDispatch, alertDispatchName],
  ]

  for (const [schedule, task, name] of jobs) {
    cron.schedule(schedule, async () => {
      console.log(`[cron] running ${name}`)
      try {
        await task()
        console.log(`[cron] ${name} finished`)
      } catch (err) {
        console.error(`[cron] ${name} failed:`, err.message)
      }
    })
  }

  console.log(`[cron] registered ${jobs.length} scheduled jobs`)
}
