import { Router } from 'express'
import { compareByStore, priceHistoryTrend } from '../controllers/priceController.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

router.get('/compare', requireAuth, compareByStore)
router.get('/history', requireAuth, priceHistoryTrend)

export default router
