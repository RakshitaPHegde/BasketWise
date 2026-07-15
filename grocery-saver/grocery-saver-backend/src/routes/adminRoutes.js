import { Router } from 'express'
import { listCronJobs, listTrackedProducts, triggerRefresh } from '../controllers/adminController.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

router.get('/cron-jobs', requireAuth, listCronJobs)
router.get('/products', requireAuth, listTrackedProducts)
router.post('/refresh', requireAuth, triggerRefresh)

export default router
