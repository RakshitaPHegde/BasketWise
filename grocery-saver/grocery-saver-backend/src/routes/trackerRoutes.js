import { Router } from 'express'
import { listTracked, addTracked, toggleAlert } from '../controllers/trackerController.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

router.get('/', requireAuth, listTracked)
router.post('/', requireAuth, addTracked)
router.patch('/:productId/alert', requireAuth, toggleAlert)

export default router
