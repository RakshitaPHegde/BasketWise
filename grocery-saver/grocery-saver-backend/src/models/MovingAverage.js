import mongoose from 'mongoose'

const movingAverageSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    store: { type: mongoose.Schema.Types.ObjectId, ref: 'Store', required: true },
    avg30: { type: Number, required: true },
    currentPrice: { type: Number, required: true },
    changePct: { type: Number, required: true }, // (currentPrice - avg30) / avg30 * 100
    updatedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
)

movingAverageSchema.index({ product: 1, store: 1 }, { unique: true })

export default mongoose.model('MovingAverage', movingAverageSchema)
