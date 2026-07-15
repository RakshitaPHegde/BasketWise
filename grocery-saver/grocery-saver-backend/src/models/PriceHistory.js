import mongoose from 'mongoose'

const priceHistorySchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    store: { type: mongoose.Schema.Types.ObjectId, ref: 'Store', required: true },
    price: { type: Number, required: true },
    date: { type: Date, required: true, default: Date.now },
  },
  { timestamps: true }
)

priceHistorySchema.index({ product: 1, store: 1, date: -1 })

export default mongoose.model('PriceHistory', priceHistorySchema)
