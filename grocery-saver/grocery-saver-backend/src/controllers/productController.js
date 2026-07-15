import Product from '../models/Product.js'

export async function listProducts(req, res, next) {
  try {
    const { search } = req.query
    const filter = search ? { name: { $regex: search, $options: 'i' } } : {}
    const products = await Product.find(filter).sort({ name: 1 })
    res.json({ products })
  } catch (err) {
    next(err)
  }
}
