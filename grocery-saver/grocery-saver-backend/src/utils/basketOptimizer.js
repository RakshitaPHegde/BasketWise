import Product from '../models/Product.js'
import MovingAverage from '../models/MovingAverage.js'
import Store from '../models/Store.js'

/**
 * Returns the cheapest known current price for a product, optionally restricted
 * to a set of store names ("price normalization" across stores).
 */
async function cheapestPriceForProduct(productId, storeNameFilter) {
  const query = { product: productId }
  const rows = await MovingAverage.find(query).populate('store', 'name')

  const filtered = storeNameFilter?.length
    ? rows.filter((r) => storeNameFilter.includes(r.store?.name))
    : rows

  const pool = filtered.length ? filtered : rows // fall back to all stores if none match the filter
  if (!pool.length) return null

  return pool.reduce((best, row) => (row.currentPrice < best.currentPrice ? row : best), pool[0])
}

/**
 * Core basket optimizer.
 * @param {Array<{productId: string, qty: number}>} items
 * @param {number} budget
 * @param {string[]} preferredStores
 */
export async function optimizeBasket(items, budget, preferredStores = []) {
  const productIds = items.map((i) => i.productId)
  const products = await Product.find({ _id: { $in: productIds } })
  const productMap = new Map(products.map((p) => [String(p._id), p]))

  let rawTotal = 0
  let optimizedTotal = 0
  const substitutions = []
  const storeBreakdownMap = new Map() // storeName -> { items: 0, cost: 0 }

  for (const { productId, qty } of items) {
    const product = productMap.get(String(productId))
    if (!product) continue

    rawTotal += product.basePrice * qty

    // 1) Cheapest price for the exact product across preferred (or all) stores
    const ownBest = await cheapestPriceForProduct(product._id, preferredStores)

    // 2) Cheapest price among substitutable products in the same group (price normalization)
    const groupMates = await Product.find({
      substitutionGroup: product.substitutionGroup,
      _id: { $ne: product._id },
    })
    let subBest = null
    let subProduct = null
    for (const mate of groupMates) {
      const candidate = await cheapestPriceForProduct(mate._id, preferredStores)
      if (candidate && (!subBest || candidate.currentPrice < subBest.currentPrice)) {
        subBest = candidate
        subProduct = mate
      }
    }

    // Choose whichever is cheaper: the original product or a substitution
    let chosenPrice = ownBest?.currentPrice ?? product.basePrice
    let chosenStoreName = ownBest?.store?.name ?? preferredStores[0] ?? 'Unlisted store'
    let chosenLabel = `${product.name} \u2014 ${product.brand}`

    if (subBest && subBest.currentPrice < chosenPrice) {
      substitutions.push({
        from: `${product.name} \u2014 ${product.brand}`,
        to: `${subProduct.name} \u2014 ${subProduct.brand}`,
        delta: Math.round((subBest.currentPrice - chosenPrice) * 100) / 100,
        store: subBest.store?.name,
      })
      chosenPrice = subBest.currentPrice
      chosenStoreName = subBest.store?.name
      chosenLabel = `${subProduct.name} \u2014 ${subProduct.brand}`
    }

    optimizedTotal += chosenPrice * qty

    const bucket = storeBreakdownMap.get(chosenStoreName) || { store: chosenStoreName, items: 0, cost: 0 }
    bucket.items += 1
    bucket.cost += Math.round(chosenPrice * qty * 100) / 100
    storeBreakdownMap.set(chosenStoreName, bucket)
  }

  rawTotal = Math.round(rawTotal * 100) / 100
  optimizedTotal = Math.round(optimizedTotal * 100) / 100

  return {
    rawTotal,
    optimizedTotal,
    savings: Math.round((rawTotal - optimizedTotal) * 100) / 100,
    overBudget: optimizedTotal > budget,
    substitutions,
    storeBreakdown: [...storeBreakdownMap.values()],
  }
}

/**
 * Compares the cost of buying the whole basket at a single (best) store
 * versus splitting it across multiple stores ("store consolidation").
 */
export async function compareStoreConsolidation(items) {
  const productIds = items.map((i) => i.productId)
  const products = await Product.find({ _id: { $in: productIds } })
  const productMap = new Map(products.map((p) => [String(p._id), p]))
  const allStores = await Store.find()

  const rows = await MovingAverage.find({ product: { $in: productIds } }).populate('store', 'name')

  // Multi-store: cheapest store per item
  let multiStoreCost = 0
  const breakdownMap = new Map()
  for (const { productId, qty } of items) {
    const priceRows = rows.filter((r) => String(r.product) === String(productId))
    if (!priceRows.length) continue
    const best = priceRows.reduce((b, r) => (r.currentPrice < b.currentPrice ? r : b), priceRows[0])
    multiStoreCost += best.currentPrice * qty
    const bucket = breakdownMap.get(best.store.name) || { store: best.store.name, items: 0, cost: 0 }
    bucket.items += 1
    bucket.cost += Math.round(best.currentPrice * qty * 100) / 100
    breakdownMap.set(best.store.name, bucket)
  }

  // Single-store: whichever single store minimizes total basket cost
  let singleStoreCost = Infinity
  for (const store of allStores) {
    let total = 0
    let complete = true
    for (const { productId, qty } of items) {
      const row = rows.find((r) => String(r.product) === String(productId) && String(r.store._id) === String(store._id))
      if (!row) {
        complete = false
        break
      }
      total += row.currentPrice * qty
    }
    if (complete && total < singleStoreCost) singleStoreCost = total
  }
  if (!Number.isFinite(singleStoreCost)) singleStoreCost = multiStoreCost // fallback

  singleStoreCost = Math.round(singleStoreCost * 100) / 100
  multiStoreCost = Math.round(multiStoreCost * 100) / 100

  return {
    singleStoreCost,
    multiStoreCost,
    savings: Math.round((singleStoreCost - multiStoreCost) * 100) / 100,
    breakdown: [...breakdownMap.values()],
  }
}
