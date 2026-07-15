import mongoose from 'mongoose'

const alertSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    type: { type: String, enum: ['inflation', 'price-drop', 'budget'], required: true },
    severity: { type: String, enum: ['high', 'medium', 'good'], required: true },
    message: { type: String, required: true },
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    store: { type: mongoose.Schema.Types.ObjectId, ref: 'Store' },
    dismissed: { type: Boolean, default: false },
  },
  { timestamps: true }
)

export default mongoose.model('Alert', alertSchema)
