import MovingAverage from '../models/MovingAverage.js'
import TrackedItem from '../models/TrackedItem.js'
import Alert from '../models/Alert.js'
import CronLog from '../models/CronLog.js'

const JOB_NAME = 'inflation-spike-detect'
const SCHEDULE = '30 3 * * *' // 3:30 AM daily, after moving averages are recomputed
const SPIKE_THRESHOLD_PCT = 8 // deviation from 30-day average considered a "spike"

export async function runInflationSpikeDetection() {
  try {
    const rows = await MovingAverage.find().populate('product', 'name').populate('store', 'name')
    let spikesFound = 0

    for (const row of rows) {
      if (row.changePct < SPIKE_THRESHOLD_PCT) continue
      spikesFound += 1

      // Alert every user actively tracking this product
      const trackers = await TrackedItem.find({ product: row.product._id, alertActive: true })
      for (const tracker of trackers) {
        const alreadyAlerted = await Alert.findOne({
          user: tracker.user,
          type: 'inflation',
          product: row.product._id,
          dismissed: false,
        })
        if (alreadyAlerted) continue

        await Alert.create({
          user: tracker.user,
          type: 'inflation',
          severity: row.changePct >= 15 ? 'high' : 'medium',
          message: `${row.product.name} increased ${row.changePct}% at ${row.store.name}`,
          product: row.product._id,
          store: row.store._id,
        })
      }
    }

    await CronLog.findOneAndUpdate(
      { name: JOB_NAME },
      { schedule: SCHEDULE, lastRun: new Date(), status: 'Success', message: `${spikesFound} spikes detected` },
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

export const inflationSpikeSchedule = SCHEDULE
export const inflationSpikeName = JOB_NAME
