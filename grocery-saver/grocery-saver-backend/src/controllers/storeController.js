import Store from '../models/Store.js'
import { compareStoreConsolidation } from '../utils/basketOptimizer.js'

// GET /api/stores
export async function listStores(req, res, next) {
  try {
    const stores = await Store.find().sort({ name: 1 })
    res.json({ stores: stores.map((s) => s.name) })
  } catch (err) {
    next(err)
  }
}

// POST /api/stores/consolidation
// body: { items: [{ productId, qty }] }
export async function consolidation(req, res, next) {
  try {
    const { items } = req.body
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: '"items" must be a non-empty array of { productId, qty }' })
    }
    const result = await compareStoreConsolidation(items)
    res.json(result)
  } catch (err) {
    next(err)
  }
}
