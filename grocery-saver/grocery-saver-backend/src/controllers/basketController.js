import { optimizeBasket } from '../utils/basketOptimizer.js'

// POST /api/basket/optimize
// body: { items: [{ productId, qty }], budget, preferredStores: [] }
export async function optimize(req, res, next) {
  try {
    const { items, budget, preferredStores } = req.body
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: '"items" must be a non-empty array of { productId, qty }' })
    }

    const result = await optimizeBasket(items, Number(budget) || Infinity, preferredStores || [])
    res.json(result)
  } catch (err) {
    next(err)
  }
}
