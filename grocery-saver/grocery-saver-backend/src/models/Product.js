import mongoose from 'mongoose'

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },       // e.g. "Milk (1L)"
    brand: { type: String, required: true, trim: true },      // e.g. "Brand A"
    category: {
      type: String,
      required: true,
      enum: ['Grains', 'Dairy', 'Produce', 'Oils', 'Pulses', 'Snacks'],
    },
    unit: { type: String, default: 'each' },
    basePrice: { type: Number, required: true },              // baseline / MRP-ish reference price
    substitutionGroup: { type: String, required: true },      // items in the same group are swappable
  },
  { timestamps: true }
)

productSchema.index({ name: 1, brand: 1 }, { unique: true })

export default mongoose.model('Product', productSchema)
