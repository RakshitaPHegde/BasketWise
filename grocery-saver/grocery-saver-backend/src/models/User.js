import mongoose from 'mongoose'

const notificationSchema = new mongoose.Schema(
  {
    priceDrops: { type: Boolean, default: true },
    inflationAlerts: { type: Boolean, default: true },
    budgetExceeded: { type: Boolean, default: true },
    weeklyDigest: { type: Boolean, default: false },
  },
  { _id: false }
)

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    monthlyBudget: { type: Number, default: 12000 },
    preferredStores: { type: [String], default: ['Dmart', 'BigBasket'] },
    currency: { type: String, default: 'INR (\u20b9)' },
    notifications: { type: notificationSchema, default: () => ({}) },
  },
  { timestamps: true }
)

userSchema.methods.toSafeJSON = function toSafeJSON() {
  return {
    id: this._id,
    name: this.name,
    email: this.email,
    monthlyBudget: this.monthlyBudget,
    preferredStores: this.preferredStores,
    currency: this.currency,
    notifications: this.notifications,
  }
}

export default mongoose.model('User', userSchema)
