import 'dotenv/config'
import bcrypt from 'bcryptjs'
import mongoose from 'mongoose'
import { connectDB } from '../config/db.js'

import Store from '../models/Store.js'
import Product from '../models/Product.js'
import PriceHistory from '../models/PriceHistory.js'
import MovingAverage from '../models/MovingAverage.js'
import TrackedItem from '../models/TrackedItem.js'
import Alert from '../models/Alert.js'
import CronLog from '../models/CronLog.js'
import User from '../models/User.js'

import { runMovingAverageRecompute } from '../jobs/movingAverageJob.js'
import { runInflationSpikeDetection } from '../jobs/inflationSpikeJob.js'
import { runAlertDispatch } from '../jobs/alertDispatchJob.js'

const STORE_NAMES = ['Dmart', 'Reliance Smart', 'BigBasket', 'More Retail', 'JioMart', "Nature's Basket", 'Star Bazaar']

// Roughly how each store's prices skew relative to a product's base price
const STORE_FACTORS = {
  Dmart: 0.95,
  'Reliance Smart': 1.0,
  BigBasket: 1.03,
  'More Retail': 1.01,
  JioMart: 0.97,
  "Nature's Basket": 1.08,
  'Star Bazaar': 1.0,
}

const PRODUCTS = [
  { name: 'Milk (1L)', brand: 'Brand A', category: 'Dairy', basePrice: 58, substitutionGroup: 'milk', trend: 'flat' },
  { name: 'Milk (1L)', brand: 'Brand B', category: 'Dairy', basePrice: 48, substitutionGroup: 'milk', trend: 'flat' },
  { name: 'Rice (5kg)', brand: 'India Gate', category: 'Grains', basePrice: 520, substitutionGroup: 'rice', trend: 'flat' },
  { name: 'Rice (5kg)', brand: 'Store Value', category: 'Grains', basePrice: 495, substitutionGroup: 'rice', trend: 'flat' },
  { name: 'Eggs (12 pack)', brand: 'Farm Fresh', category: 'Dairy', basePrice: 84, substitutionGroup: 'eggs', trend: 'down' },
  { name: 'Sunflower Oil (1L)', brand: 'Fortune', category: 'Oils', basePrice: 168, substitutionGroup: 'sunflower-oil', trend: 'down' },
  { name: 'Sunflower Oil (1L)', brand: 'Freedom', category: 'Oils', basePrice: 154, substitutionGroup: 'sunflower-oil', trend: 'flat' },
  { name: 'Wheat Flour (5kg)', brand: 'Aashirvaad', category: 'Grains', basePrice: 245, substitutionGroup: 'wheat-flour', trend: 'flat' },
  { name: 'Tomatoes (1kg)', brand: 'Fresh Produce', category: 'Produce', basePrice: 42, substitutionGroup: 'tomatoes', trend: 'up' },
  { name: 'Onions (1kg)', brand: 'Fresh Produce', category: 'Produce', basePrice: 36, substitutionGroup: 'onions', trend: 'up' },
  { name: 'Toor Dal (1kg)', brand: 'Tata Sampann', category: 'Pulses', basePrice: 158, substitutionGroup: 'toor-dal', trend: 'flat' },
  { name: 'Banana Chips (150g)', brand: 'Snacky', category: 'Snacks', basePrice: 45, substitutionGroup: 'chips', trend: 'flat' },
]

const HISTORY_DAYS = 90

function dailyDrift(trend, dayIndex, totalDays) {
  // Bounded random noise every day
  const noise = (Math.random() - 0.5) * 0.03

  // Plus a deliberate slow trend over the window so moving averages / inflation
  // detection have something meaningful to catch, mirroring real seasonal moves.
  const progress = dayIndex / totalDays
  const trendComponent =
    trend === 'up' ? progress * 0.12 : trend === 'down' ? -progress * 0.12 : 0

  return noise + trendComponent
}

async function seed() {
  await connectDB()
  console.log('[seed] connected, clearing existing collections\u2026')

  await Promise.all([
    Store.deleteMany({}),
    Product.deleteMany({}),
    PriceHistory.deleteMany({}),
    MovingAverage.deleteMany({}),
    TrackedItem.deleteMany({}),
    Alert.deleteMany({}),
    CronLog.deleteMany({}),
    User.deleteMany({}),
  ])

  console.log('[seed] creating stores\u2026')
  const stores = await Store.insertMany(STORE_NAMES.map((name) => ({ name })))

  console.log('[seed] creating products\u2026')
  const products = await Product.insertMany(
    PRODUCTS.map(({ trend, ...p }) => p) // `trend` isn't part of the schema, strip it before insert
  )

  console.log(`[seed] generating ${HISTORY_DAYS} days of price history for ${products.length} products x ${stores.length} stores\u2026`)
  const now = Date.now()
  const day = 24 * 60 * 60 * 1000
  const historyDocs = []

  products.forEach((product, idx) => {
    const meta = PRODUCTS[idx]
    stores.forEach((store) => {
      const storeFactor = STORE_FACTORS[store.name] ?? 1
      let price = product.basePrice * storeFactor

      for (let d = HISTORY_DAYS; d >= 0; d--) {
        const dayIndex = HISTORY_DAYS - d
        price = Math.max(1, price * (1 + dailyDrift(meta.trend, dayIndex, HISTORY_DAYS)))
        historyDocs.push({
          product: product._id,
          store: store._id,
          price: Math.round(price * 100) / 100,
          date: new Date(now - d * day),
        })
      }
    })
  })

  // Insert in chunks to keep memory/network usage reasonable
  const CHUNK = 2000
  for (let i = 0; i < historyDocs.length; i += CHUNK) {
    await PriceHistory.insertMany(historyDocs.slice(i, i + CHUNK))
  }
  console.log(`[seed] inserted ${historyDocs.length} price history rows`)

  console.log('[seed] creating demo user\u2026')
  const passwordHash = await bcrypt.hash('demo1234', 10)
  const demoUser = await User.create({
    name: 'Demo Shopper',
    email: 'demo@basket.app',
    passwordHash,
    monthlyBudget: 12000,
    preferredStores: ['Dmart', 'BigBasket'],
  })

  console.log('[seed] tracking a starter set of products for the demo user\u2026')
  const trackedNames = ['Milk (1L)', 'Rice (5kg)', 'Eggs (12 pack)', 'Tomatoes (1kg)', 'Sunflower Oil (1L)']
  const trackedProducts = products.filter((p, idx) => trackedNames.includes(PRODUCTS[idx].name) && PRODUCTS[idx].brand !== 'Store Value' && PRODUCTS[idx].brand !== 'Freedom')
  await TrackedItem.insertMany(trackedProducts.map((p) => ({ user: demoUser._id, product: p._id, alertActive: true })))

  console.log('[seed] running the ETL pipeline once to populate moving averages + alerts\u2026')
  await runMovingAverageRecompute()
  await runInflationSpikeDetection()
  await runAlertDispatch()

  // A budget alert isn't produced by the price pipeline (it's raised when a
  // basket optimization exceeds budget) - seed one so the Alerts Center has
  // an example of every alert type out of the box.
  await Alert.create({
    user: demoUser._id,
    type: 'budget',
    severity: 'high',
    message: 'Basket exceeds budget by \u20b9300',
  })

  console.log('[seed] done.')
  console.log('')
  console.log('Demo login -> email: demo@basket.app | password: demo1234')

  await mongoose.disconnect()
  process.exit(0)
}

seed().catch(async (err) => {
  console.error('[seed] failed:', err)
  await mongoose.disconnect()
  process.exit(1)
})
