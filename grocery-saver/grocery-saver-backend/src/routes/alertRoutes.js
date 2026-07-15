import { Router } from 'express'
import { listAlerts, dismissAlert } from '../controllers/alertController.js'
import { requireAuth } from '../middleware/auth.js'

const router = Router()

router.get('/', requireAuth, listAlerts)
router.delete('/:id', requireAuth, dismissAlert)

export default router
