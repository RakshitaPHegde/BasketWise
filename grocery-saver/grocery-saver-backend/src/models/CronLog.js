import mongoose from 'mongoose'

const cronLogSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },       // e.g. "price-scrape-daily"
    schedule: { type: String, required: true },    // cron expression, e.g. "0 3 * * *"
    lastRun: { type: Date, default: Date.now },
    status: { type: String, enum: ['Success', 'Failed'], default: 'Success' },
    message: { type: String, default: '' },
  },
  { timestamps: true }
)

cronLogSchema.index({ name: 1 }, { unique: true })

export default mongoose.model('CronLog', cronLogSchema)
