import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import morgan from 'morgan'

import { connectDB } from './config/db.js'
import { notFound, errorHandler } from './middleware/errorHandler.js'
import { registerCronJobs } from './jobs/index.js'

import authRoutes from './routes/authRoutes.js'
import productRoutes from './routes/productRoutes.js'
import priceRoutes from './routes/priceRoutes.js'
import basketRoutes from './routes/basketRoutes.js'
import recommendationRoutes from './routes/recommendationRoutes.js'
import inflationRoutes from './routes/inflationRoutes.js'
import storeRoutes from './routes/storeRoutes.js'
import trackerRoutes from './routes/trackerRoutes.js'
import alertRoutes from './routes/alertRoutes.js'
import adminRoutes from './routes/adminRoutes.js'
import settingsRoutes from './routes/settingsRoutes.js'
import analyticsRoutes from './routes/analyticsRoutes.js'

const app = express()

app.use(cors({ origin: process.env.CORS_ORIGIN?.split(',') || '*' }))
app.use(express.json())
app.use(morgan('dev'))

app.get('/api/health', (req, res) => res.json({ status: 'ok', time: new Date() }))

app.use('/api/auth', authRoutes)
app.use('/api/products', productRoutes)
app.use('/api/prices', priceRoutes)
app.use('/api/basket', basketRoutes)
app.use('/api/recommendations', recommendationRoutes)
app.use('/api/inflation', inflationRoutes)
app.use('/api/stores', storeRoutes)
app.use('/api/tracker', trackerRoutes)
app.use('/api/alerts', alertRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/settings', settingsRoutes)
app.use('/api/analytics', analyticsRoutes)

app.use(notFound)
app.use(errorHandler)

const PORT = process.env.PORT || 5000

async function start() {
  await connectDB()
  registerCronJobs()
  app.listen(PORT, () => {
    console.log(`[server] listening on http://localhost:${PORT}`)
  })
}

start().catch((err) => {
  console.error('[server] failed to start:', err)
  process.exit(1)
})
