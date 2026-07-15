import { Router } from 'express'
import { getAnalyticsOverview } from '../controllers/analyticsController.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

router.get('/overview', requireAuth, getAnalyticsOverview)

export default router
