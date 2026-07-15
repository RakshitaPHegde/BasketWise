import MovingAverage from '../models/MovingAverage.js'
import TrackedItem from '../models/TrackedItem.js'
import Alert from '../models/Alert.js'
import CronLog from '../models/CronLog.js'

const JOB_NAME = 'alert-dispatch'
const SCHEDULE = '0 7 * * *' // 7:00 AM daily
const DROP_THRESHOLD_PCT = -8

export async function runAlertDispatch() {
  try {
    const rows = await MovingAverage.find().populate('product', 'name').populate('store', 'name')
    let dispatched = 0

    for (const row of rows) {
      if (row.changePct > DROP_THRESHOLD_PCT) continue

      const trackers = await TrackedItem.find({ product: row.product._id, alertActive: true })
      for (const tracker of trackers) {
        const alreadyAlerted = await Alert.findOne({
          user: tracker.user,
          type: 'price-drop',
          product: row.product._id,
          dismissed: false,
        })
        if (alreadyAlerted) continue

        await Alert.create({
          user: tracker.user,
          type: 'price-drop',
          severity: 'good',
          message: `${row.product.name} dropped ${Math.abs(row.changePct)}% at ${row.store.name}`,
          product: row.product._id,
          store: row.store._id,
        })
        dispatched += 1
      }
    }

    // In production this is where you'd push to email/SMS/webhook providers.
    await CronLog.findOneAndUpdate(
      { name: JOB_NAME },
      { schedule: SCHEDULE, lastRun: new Date(), status: 'Success', message: `${dispatched} notifications dispatched` },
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

export const alertDispatchSchedule = SCHEDULE
export const alertDispatchName = JOB_NAME
