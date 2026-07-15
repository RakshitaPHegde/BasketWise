import { Router } from 'express'
import { listStores, consolidation } from '../controllers/storeController.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

router.get('/', requireAuth, listStores)
router.post('/consolidation', requireAuth, consolidation)

export default router
