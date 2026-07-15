import { Router } from 'express'
import { trend, categoryBreakdown, kpis } from '../controllers/inflationController.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

router.get('/trend', requireAuth, trend)
router.get('/category', requireAuth, categoryBreakdown)
router.get('/kpis', requireAuth, kpis)

export default router
