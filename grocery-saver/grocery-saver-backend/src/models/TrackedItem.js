import mongoose from 'mongoose'

const trackedItemSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    alertActive: { type: Boolean, default: true },
  },
  { timestamps: true }
)

trackedItemSchema.index({ user: 1, product: 1 }, { unique: true })

export default mongoose.model('TrackedItem', trackedItemSchema)
