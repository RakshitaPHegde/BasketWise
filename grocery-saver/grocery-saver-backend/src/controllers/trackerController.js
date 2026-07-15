import TrackedItem from '../models/TrackedItem.js'
import MovingAverage from '../models/MovingAverage.js'
import Product from '../models/Product.js'

// GET /api/tracker
export async function listTracked(req, res, next) {
  try {
    const tracked = await TrackedItem.find({ user: req.user._id }).populate('product', 'name')

    const result = []
    for (const t of tracked) {
      const avgRow = await MovingAverage.findOne({ product: t.product._id }).sort({ currentPrice: 1 })
      result.push({
        id: t.product._id,
        name: t.product.name,
        current: avgRow?.currentPrice ?? null,
        avg: avgRow?.avg30 ?? null,
        alert: t.alertActive ? 'Active' : 'Off',
      })
    }
    res.json({ items: result })
  } catch (err) {
    next(err)
  }
}

// POST /api/tracker  body: { productId }
export async function addTracked(req, res, next) {
  try {
    const { productId } = req.body
    const product = await Product.findById(productId)
    if (!product) return res.status(404).json({ message: 'Product not found' })

    const doc = await TrackedItem.findOneAndUpdate(
      { user: req.user._id, product: productId },
      { $setOnInsert: { alertActive: true } },
      { upsert: true, new: true }
    )
    res.status(201).json({ tracked: doc })
  } catch (err) {
    next(err)
  }
}

// PATCH /api/tracker/:productId/alert
export async function toggleAlert(req, res, next) {
  try {
    const { productId } = req.params
    const doc = await TrackedItem.findOne({ user: req.user._id, product: productId })
    if (!doc) return res.status(404).json({ message: 'This product is not being tracked' })

    doc.alertActive = !doc.alertActive
    await doc.save()
    res.json({ id: productId, alert: doc.alertActive ? 'Active' : 'Off' })
  } catch (err) {
    next(err)
  }
}
